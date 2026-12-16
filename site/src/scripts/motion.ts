// Scroll choreography. Loaded only when the visitor has not asked for reduced motion;
// without it (or without JS) every section renders in its finished state.
import { NIGHT_SPAN, captionAt, formatClock, handAngles } from './night';

export async function startMotion(): Promise<void> {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
    import('lenis'),
  ]);
  gsap.registerPlugin(ScrollTrigger);

  // Smooth scroll, driven by the GSAP ticker so scrubbed timelines stay in step.
  const lenis = new Lenis({ autoRaf: false, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  heroIntro(gsap);
  nightShift(gsap);
  morningReport(gsap);

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

type G = typeof import('gsap').gsap;

function heroIntro(gsap: G) {
  const lines = gsap.utils.toArray<HTMLElement>('.hero .h-line');
  const side = document.querySelector('.hero-side');
  gsap.from(lines, { yPercent: 60, opacity: 0, filter: 'blur(10px)', duration: 1.3, ease: 'expo.out', stagger: 0.12, delay: 0.1 });
  if (side) gsap.from(side, { y: 24, opacity: 0, duration: 1.2, ease: 'expo.out', delay: 0.45 });
}

function nightShift(gsap: G) {
  const pin = document.querySelector<HTMLElement>('[data-night-pin]');
  if (!pin) return;
  const timeEl = pin.querySelector<HTMLElement>('[data-clock-time]');
  const capEl = pin.querySelector<HTMLElement>('[data-clock-caption]');
  const hourHand = pin.querySelector<SVGLineElement>('[data-hand-hour]');
  const minHand = pin.querySelector<SVGLineElement>('[data-hand-min]');
  const arc = pin.querySelector<SVGCircleElement>('[data-night-arc]');
  const lanes = pin.querySelector<HTMLElement>('[data-lanes]');
  const steps = gsap.utils.toArray<HTMLElement>('[data-step]', pin);
  const arcLen = Number(arc?.dataset.arc ?? 0);
  const circ = Number(arc?.dataset.circ ?? 0);

  let lastCaption = '';
  const render = (minutes: number) => {
    const { hour, minute } = handAngles(minutes);
    hourHand?.setAttribute('transform', `rotate(${hour} 100 100)`);
    minHand?.setAttribute('transform', `rotate(${minute} 100 100)`);
    arc?.setAttribute('stroke-dashoffset', String(circ - arcLen * (minutes / NIGHT_SPAN)));
    lanes?.style.setProperty('--p', String(minutes / NIGHT_SPAN));
    if (timeEl) timeEl.textContent = formatClock(minutes);
    const cap = captionAt(minutes);
    if (capEl && cap !== lastCaption) {
      lastCaption = cap;
      capEl.textContent = cap;
    }
  };

  const build = (pinned: boolean) => {
    const clock = { m: 0 };
    const D = 10; // timeline length; 1 unit = 51 minutes of night
    const at = (minutes: number) => (minutes / NIGHT_SPAN) * D;
    const tl = gsap.timeline({
      defaults: { ease: 'expo.out' },
      scrollTrigger: pinned
        ? { trigger: pin, start: 'top top', end: '+=2800', pin: true, scrub: 0.6, anticipatePin: 1 }
        : { trigger: pin, start: 'top 75%', end: 'bottom 70%', scrub: 0.6 },
    });
    tl.fromTo(clock, { m: 0 }, { m: NIGHT_SPAN, duration: D, ease: 'none', onUpdate: () => render(clock.m) }, 0);
    const reveal = { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9 };
    gsap.set(steps, { opacity: 0.12, y: 40, filter: 'blur(6px)' });
    tl.to(steps[0]!, reveal, at(10));
    tl.to(steps[1]!, reveal, at(41));
    tl.to(steps[2]!, reveal, at(60));
    tl.to(steps[3]!, reveal, at(470));
    render(0);
    return () => {
      gsap.set(steps, { clearProps: 'all' });
      render(NIGHT_SPAN);
    };
  };

  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px) and (min-height: 700px)', () => build(true));
  mm.add('(max-width: 899px), (max-height: 699px)', () => build(false));
}

function morningReport(gsap: G) {
  const sheet = document.querySelector<HTMLElement>('[data-report]');
  if (!sheet) return;
  const parts = gsap.utils.toArray<HTMLElement>('[data-r]', sheet);
  const agents = gsap.utils.toArray<HTMLElement>('.agent, .handoff-arrow, .handoff-note', sheet);
  const tl = gsap.timeline({
    scrollTrigger: { trigger: sheet, start: 'top 72%', once: true },
    defaults: { ease: 'expo.out' },
  });
  tl.from(sheet, { clipPath: 'inset(0% 0% 100% 0% round 22px)', duration: 1.1 })
    .from(parts, { y: 28, opacity: 0, filter: 'blur(8px)', duration: 0.9, stagger: 0.11 }, 0.2)
    .from(agents, { x: -10, opacity: 0, duration: 0.6, stagger: 0.05 }, 0.6);
}
