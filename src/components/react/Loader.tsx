import { useEffect, useState } from 'react';
import { onSceneReady } from '../../lib/sceneEvents';

/** Pantalla de carga: se va al primer fotograma de la escena (o a los 5 s como máximo). */
export default function Loader() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const finish = () => setDone(true);
    const off = onSceneReady(finish);
    const timer = setTimeout(finish, 5000);
    return () => {
      off();
      clearTimeout(timer);
    };
  }, []);

  return (
    <div id="loader" className={done ? 'done' : undefined} role="status" aria-live="polite">
      <div>
        Preparando la perforación
        <i />
      </div>
    </div>
  );
}
