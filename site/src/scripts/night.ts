// Shared timeline for the night-shift story. Times follow sleepytoken's example night (docs/demo-night).
export const NIGHT_START = 23 * 60; // 11:00 pm, in minutes after midnight
export const NIGHT_SPAN = 510; // until 7:30 am

export const toPct = (minutesAfterStart: number): number =>
  Math.round((minutesAfterStart / NIGHT_SPAN) * 10000) / 100;

export function formatClock(minutesAfterStart: number): string {
  const abs = Math.round(NIGHT_START + minutesAfterStart) % (24 * 60);
  const h24 = Math.floor(abs / 60);
  const m = abs % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${h24 < 12 ? 'am' : 'pm'}`;
}

// [minutes after 11pm, caption]; the caption shown is the last one whose time has passed.
const CAPTIONS: ReadonlyArray<readonly [number, string]> = [
  [0, 'Your usage window resets overnight, with part of it unused.'],
  [41, '11:41. Argos reads five sources and finds 60 ideas.'],
  [43, 'Three agents grill an idea each into a spec, then build.'],
  [132, '1:12. Gemini finishes the flaky test fix on a local branch.'],
  [158, '1:38. Codex hits its limit. Its work is saved and Gemini takes over.'],
  [194, '2:14. Claude hits its limit. Codex, back after its reset, takes over.'],
  [244, '3:04. Gemini picks more work from your ideas.'],
  [331, '4:31. Codex finishes the task Claude started.'],
  [360, '5:00. Claude’s window resets and it comes back.'],
  [406, '5:46. Gemini hits its limit. Claude takes the last task.'],
  [508, '7:30. Three done, one in progress. The report is waiting.'],
];

export function captionAt(minutesAfterStart: number): string {
  let text = CAPTIONS[0]![1];
  for (const [t, c] of CAPTIONS) if (minutesAfterStart >= t) text = c;
  return text;
}

export function handAngles(minutesAfterStart: number): { hour: number; minute: number } {
  const abs = NIGHT_START + minutesAfterStart;
  return { hour: ((abs / 60) % 12) * 30, minute: (abs % 60) * 6 };
}
