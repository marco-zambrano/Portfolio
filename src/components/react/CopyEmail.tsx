import { useEffect, useRef, useState } from 'react';

/** Copia el correo al portapapeles; si el navegador lo bloquea, lo muestra. */
export default function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState('Copiar correo');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setLabel('Correo copiado');
    } catch {
      setLabel(email);
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLabel('Copiar correo'), 2200);
  };

  return (
    <button className="btn primary" id="copyMail" type="button" onClick={copy}>
      {label}
    </button>
  );
}
