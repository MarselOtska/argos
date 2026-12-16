import { Suspense, lazy, useEffect, useState } from 'react';

// The 3D scene (three + R3F + drei) lives in its own chunk and is only
// requested when WebGL works and the visitor has not asked for less motion.
const EyeScene = lazy(() => import('./EyeScene'));

function canUseWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') ?? c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function HeroEye() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const decide = () => setEnabled(!reduced.matches && canUseWebGL());
    decide();
    reduced.addEventListener('change', decide);
    return () => reduced.removeEventListener('change', decide);
  }, []);

  if (!enabled) return null;
  return (
    <Suspense fallback={null}>
      <EyeScene />
    </Suspense>
  );
}
