import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Mask, useMask } from '@react-three/drei/core/Mask';
import * as THREE from 'three';

/* Geometry is taken from brand/mark.svg: 128 unit viewBox, iris r=22.
   Scene units: 1 = iris radius, origin at the iris center, y up. */
const U = 1 / 22;
const MOON = new THREE.Color('#9DB8FF');
const INDIGO = new THREE.Color('#5B5BF0');
const INK = new THREE.Color('#0B0B1A');

function almond(sx: number, sy: number): THREE.Shape {
  const p = (x: number, y: number) => [x * U * sx, y * U * sy] as const;
  const s = new THREE.Shape();
  s.moveTo(...p(-54, 0));
  s.bezierCurveTo(...p(-30, 36), ...p(30, 36), ...p(54, 0));
  s.bezierCurveTo(...p(30, -36), ...p(-30, -36), ...p(-54, 0));
  return s;
}

function almondPath(sx: number, sy: number): THREE.Path {
  const p = (x: number, y: number) => [x * U * sx, y * U * sy] as const;
  const h = new THREE.Path();
  h.moveTo(...p(-54, 0));
  h.bezierCurveTo(...p(-30, -36), ...p(30, -36), ...p(54, 0));
  h.bezierCurveTo(...p(30, 36), ...p(-30, 36), ...p(-54, 0));
  return h;
}

/* Crescent pupil from the mark: outer arc r13 around (65,64), inner arc r12 around (70,64). */
function crescent(): THREE.Shape {
  const pts: THREE.Vector2[] = [];
  const toScene = (x: number, y: number) => new THREE.Vector2((x - 64) * U, -(y - 64) * U);
  const a0 = Math.atan2(-12, 5);
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const a = a0 - (i / steps) * (2 * Math.PI - 2 * Math.abs(a0));
    pts.push(toScene(65 + 13 * Math.cos(a), 64 + 13 * Math.sin(a)));
  }
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI / 2 + (i / steps) * Math.PI;
    pts.push(toScene(70 + 12 * Math.cos(a), 64 + 12 * Math.sin(a)));
  }
  return new THREE.Shape(pts);
}

const irisVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const irisFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uMoon;
  uniform vec3 uIndigo;
  varying vec2 vUv;
  float hash(float n) { return fract(sin(n) * 43758.5453); }
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;
    float a = atan(p.y, p.x);
    float t = clamp((vUv.x + (1.0 - vUv.y)) * 0.5, 0.0, 1.0);
    vec3 col = mix(uMoon, uIndigo, t);
    float fib = 0.5 + 0.5 * sin(a * 72.0 + sin(a * 9.0 + uTime * 0.2) * 2.0);
    float fib2 = 0.5 + 0.5 * sin(a * 31.0 - r * 6.0);
    col *= 0.82 + 0.22 * mix(fib, fib2, 0.4) * smoothstep(0.25, 0.9, r);
    col += vec3(0.08, 0.1, 0.2) * smoothstep(0.55, 0.0, abs(r - 0.55));
    col *= mix(1.0, 0.45, smoothstep(0.84, 1.0, r));
    float edge = smoothstep(1.0, 0.97, r);
    gl_FragColor = vec4(col, edge);
    #include <colorspace_fragment>
  }
`;

const starVertex = /* glsl */ `
  attribute float aSeed;
  attribute float aSize;
  uniform float uPixelRatio;
  varying float vSeed;
  void main() {
    vSeed = aSeed;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio;
  }
`;
const starFragment = /* glsl */ `
  uniform float uTime;
  uniform float uOpen;
  uniform vec3 uColor;
  varying float vSeed;
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    p.y = -p.y;
    float open = clamp((uOpen - vSeed * 0.85) * 5.0, 0.0, 1.0);
    float blink = smoothstep(0.975, 1.0, fract(uTime * 0.06 + vSeed * 17.0));
    open *= 1.0 - blink * 0.92;
    float twinkle = 0.65 + 0.35 * sin(uTime * (0.8 + vSeed * 1.7) + vSeed * 40.0);

    // closed: a soft star point
    float d = length(p);
    float star = smoothstep(0.32, 0.0, d) * twinkle;

    // open: almond outline + crescent-less round iris
    float lid = (1.0 - p.x * p.x) * 0.5 * open;
    float inside = step(abs(p.x), 0.98) * step(abs(p.y), lid);
    float outline = step(abs(p.x), 0.98) * (1.0 - smoothstep(0.0, 0.11, abs(abs(p.y) - lid)));
    float iris = inside * smoothstep(0.34, 0.26, length(p));
    float eye = max(outline * open, iris);

    float a = max(star * (1.0 - open), eye);
    if (a < 0.01) discard;
    gl_FragColor = vec4(uColor, a * (0.55 + 0.45 * twinkle));
    #include <colorspace_fragment>
  }
`;

type Pointer = { x: number; y: number; last: number };

function useWindowPointer() {
  const ref = useRef<Pointer>({ x: 0, y: 0, last: -1e9 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      ref.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      ref.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
      ref.current.last = performance.now();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
  return ref;
}

function scrollOpenTarget(): number {
  const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.85)));
  return 0.2 + p * 0.95;
}

function StarEyes({ color, pointer }: { color: THREE.Color; pointer: React.RefObject<Pointer> }) {
  const group = useRef<THREE.Group>(null);
  const dpr = useThree((s) => s.viewport.dpr);
  const { geometry, material } = useMemo(() => {
    const count = 260;
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const size = new Float32Array(count);
    let s = 4;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (r() - 0.5) * 30;
      pos[i * 3 + 1] = (r() - 0.5) * 17;
      pos[i * 3 + 2] = -3 - r() * 9;
      seed[i] = r();
      size[i] = 10 + r() * 20;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: starVertex,
      fragmentShader: starFragment,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uOpen: { value: scrollOpenTarget() },
        uColor: { value: color },
        uPixelRatio: { value: 1 },
      },
    });
    return { geometry: g, material: m };
  }, [color]);

  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  useFrame((state, delta) => {
    const u = material.uniforms;
    u.uTime!.value = state.clock.elapsedTime;
    u.uPixelRatio!.value = dpr;
    u.uOpen!.value = THREE.MathUtils.damp(u.uOpen!.value as number, scrollOpenTarget(), 3, delta);
    const g = group.current;
    if (g && pointer.current) {
      g.position.x = THREE.MathUtils.damp(g.position.x, pointer.current.x * -0.35, 2, delta);
      g.position.y = THREE.MathUtils.damp(g.position.y, pointer.current.y * -0.2, 2, delta);
    }
  });

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} />
    </group>
  );
}

function Eye({ pointer }: { pointer: React.RefObject<Pointer> }) {
  const root = useRef<THREE.Group>(null);
  const lids = useRef<THREE.Group>(null);
  const ball = useRef<THREE.Group>(null);
  const pupil = useRef<THREE.Mesh>(null);
  const crown = useRef<THREE.Group>(null);
  const blink = useRef({ next: 2.2, start: -1, double: false });
  const viewport = useThree((s) => s.viewport);
  const maskProps = useMask(1);
  // useMask returns a fresh object each render; pin it so the shader material is built once.
  const [stencil] = useState(maskProps);

  const R = 2.7;
  const geo = useMemo(() => {
    const ring = almond(1.04, 1.08);
    ring.holes.push(almondPath(0.965, 0.93));
    return {
      ring: new THREE.ShapeGeometry(ring, 64),
      opening: new THREE.ShapeGeometry(almond(0.965, 0.93), 64),
      pupil: new THREE.ShapeGeometry(crescent()),
      iris: new THREE.CircleGeometry(1, 96),
    };
  }, []);
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);

  const irisMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: irisVertex,
        fragmentShader: irisFragment,
        transparent: true,
        uniforms: { uTime: { value: 0 }, uMoon: { value: MOON }, uIndigo: { value: INDIGO } },
        ...stencil,
      }),
    [stencil],
  );
  useEffect(() => () => irisMat.dispose(), [irisMat]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    irisMat.uniforms.uTime!.value = t;

    // Iris follows the pointer with damping; drifts on its own when idle (touch screens).
    const p = pointer.current;
    const idle = !p || performance.now() - p.last > 3500;
    const tx = idle ? Math.sin(t * 0.37) * 0.5 : p.x;
    const ty = idle ? Math.sin(t * 0.23 + 1.3) * 0.35 : p.y;
    const b = ball.current;
    if (b) {
      b.rotation.y = THREE.MathUtils.damp(b.rotation.y, tx * 0.42, 4.5, delta);
      b.rotation.x = THREE.MathUtils.damp(b.rotation.x, -ty * 0.3, 4.5, delta);
    }
    const r = root.current;
    if (r) {
      r.rotation.y = THREE.MathUtils.damp(r.rotation.y, tx * 0.08, 2, delta);
      r.rotation.x = THREE.MathUtils.damp(r.rotation.x, -ty * 0.06, 2, delta);
    }
    if (pupil.current) {
      const s = 1 + Math.sin(t * 0.9) * 0.035;
      pupil.current.scale.set(s, s, 1);
    }

    // Occasional blink, sometimes a double blink.
    const bl = blink.current;
    if (bl.start < 0 && t > bl.next) bl.start = t;
    let open = 1;
    if (bl.start >= 0) {
      const k = (t - bl.start) / 0.2;
      if (k >= 1) {
        bl.start = -1;
        if (!bl.double && Math.random() < 0.25) {
          bl.double = true;
          bl.next = t + 0.14;
        } else {
          bl.double = false;
          bl.next = t + 2.8 + Math.random() * 4.2;
        }
      } else {
        open = 1 - Math.sin(k * Math.PI);
      }
    }
    if (lids.current) lids.current.scale.y = Math.max(0.035, open);
    if (crown.current) {
      crown.current.children.forEach((c, i) => {
        const m = (c as THREE.Mesh).material as THREE.MeshBasicMaterial;
        m.opacity = 0.6 + 0.4 * Math.sin(t * 1.3 + i * 2.1);
      });
    }
  });

  const portrait = viewport.aspect < 1;
  const scale = Math.min(1.05, (viewport.width * (portrait ? 0.78 : 0.4)) / 5);
  const y = portrait ? viewport.height * 0.2 : viewport.height * 0.16;

  return (
    <group ref={root} position={[0, y, 0]} scale={scale}>
      <group ref={lids}>
        <Mask id={1} geometry={geo.opening} position={[0, 0, 1.2]} />
        <mesh geometry={geo.ring} position={[0, 0, 1.25]}>
          <meshBasicMaterial color={MOON} toneMapped={false} />
        </mesh>
      </group>

      {/* eyeball: sphere behind the opening, iris and pupil ride on its surface */}
      <group position={[0, 0, 1.0 - R]}>
        <mesh>
          <sphereGeometry args={[R, 64, 48]} />
          <meshStandardMaterial color="#15153a" roughness={0.32} metalness={0.05} {...stencil} />
        </mesh>
        <group ref={ball}>
          <mesh geometry={geo.iris} material={irisMat} position={[0, 0, R + 0.02]} />
          <mesh ref={pupil} geometry={geo.pupil} position={[0, 0, R + 0.04]}>
            <meshBasicMaterial color={INK} {...stencil} />
          </mesh>
        </group>
      </group>

      {/* fixed corneal highlight, does not follow the iris */}
      <mesh position={[-0.42, 0.42, 1.15]} scale={[0.2, 0.13, 1]}>
        <circleGeometry args={[1, 32]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.8} toneMapped={false} {...stencil} />
      </mesh>

      <group ref={crown}>
        {(
          [
            [-24, 42, 3.5],
            [0, 50, 4.5],
            [24, 42, 3.5],
          ] as const
        ).map(([x, yy, r], i) => (
          <mesh key={i} position={[x * U, yy * U, 1.2]}>
            <circleGeometry args={[r * U * 0.75, 24]} />
            <meshBasicMaterial color={MOON} transparent toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function EyeScene() {
  const pointer = useWindowPointer();
  const wrap = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const starColor = useMemo(() => {
    const v = getComputedStyle(document.documentElement).getPropertyValue('--star').trim();
    return new THREE.Color(v || '#c9d6ff');
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { rootMargin: '80px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        frameloop={inView ? 'always' : 'never'}
        camera={{ position: [0, 0, 10], fov: 35 }}
        gl={{ antialias: true, alpha: true, stencil: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          requestAnimationFrame(() => {
            gl.domElement.closest('[data-hero-stage]')?.setAttribute('data-live', '');
          });
        }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[-4, 5, 6]} intensity={2.2} color={MOON} />
        <pointLight position={[3, -2, 5]} intensity={18} color={INDIGO} />
        <StarEyes color={starColor} pointer={pointer} />
        <Eye pointer={pointer} />
      </Canvas>
    </div>
  );
}
