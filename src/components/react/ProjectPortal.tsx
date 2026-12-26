import { useEffect, useRef, useState } from 'react';
import { emitPortal } from '../../lib/sceneEvents';
import { tr, type Lang } from '../../lib/i18n';
import { getLenis } from '../../lib/motion';

const portalVideo = () => document.querySelector<HTMLVideoElement>('#portal video');

type Open = { index: number; name: string; html: string } | null;

/**
 * Vista ampliada de un proyecto. Al hacer clic en una tarjeta [data-portal]
 * se avisa a la escena (que anima su transición: túnel, geoda, muestra…) y,
 * pasado `window.__portalDelay`, aparece el panel con el contenido. Al
 * cerrar, la escena deshace su animación y el scroll vuelve a funcionar.
 */
export default function ProjectPortal({ lang }: { lang: Lang }) {
  const t = tr(lang);
  const [open, setOpen] = useState<Open>(null);
  const [visible, setVisible] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastCard = useRef<HTMLElement | null>(null);
  const timer = useRef(0);
  const busy = useRef(false);

  useEffect(() => {
    const openCard = (card: HTMLElement) => {
      if (busy.current) return;
      busy.current = true;
      lastCard.current = card;
      const r = card.getBoundingClientRect();
      const index = Number(card.dataset.portal) || 0;
      const name = card.querySelector('h3')?.textContent ?? '';
      const clone = card.cloneNode(true) as HTMLElement;
      clone.removeAttribute('id');
      // Fuera los estilos que dejan las animaciones de la tarjeta; se quedan los
      // que llevan el color de una marca (--brand), que son parte del contenido.
      clone.querySelectorAll<SVGElement | HTMLElement>('[style]').forEach((n) => {
        if (!n.style.getPropertyValue('--brand')) n.removeAttribute('style');
      });
      clone.querySelectorAll('[data-portal-hint]').forEach((n) => n.remove());
      // El premio pasa a la línea de contexto para no tapar el video.
      const award = clone.querySelector('.pj-award');
      if (award) clone.querySelector('.pj-top')?.prepend(award);
      // La portada de la tarjeta se cambia por el video completo; sin video
      // sería un recuadro negro y se quita.
      const figure = clone.querySelector('.pj-img');
      const slug = card.dataset.video;
      if (figure && slug) {
        const video = document.createElement('video');
        const attrs = { src: `/videos/${slug}.mp4`, poster: `/videos/${slug}.webp`, width: '1600', height: '1000', preload: 'metadata', 'aria-label': t(`Video de ${name}`, `${name} video`) };
        Object.entries(attrs).forEach(([k, v]) => video.setAttribute(k, v));
        ['controls', 'muted', 'loop', 'playsinline'].forEach((k) => video.setAttribute(k, ''));
        figure.replaceChildren(video);
      } else figure?.remove();
      document.documentElement.classList.add('portal-open');
      getLenis()?.stop();
      emitPortal({
        phase: 'open',
        index,
        name,
        x: ((r.left + r.width / 2) / innerWidth) * 2 - 1,
        y: -((r.top + r.height / 2) / innerHeight) * 2 + 1,
      });
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      setOpen({ index, name, html: clone.innerHTML });
      timer.current = window.setTimeout(() => setVisible(true), reduced ? 0 : (window.__portalDelay ?? 600));
    };

    const onClick = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (t?.closest('a,button')) return;
      const card = t?.closest<HTMLElement>('[data-portal]');
      if (card) openCard(card);
    };
    const onKey = (e: KeyboardEvent) => {
      const card = (e.target as Element | null)?.closest?.<HTMLElement>('[data-portal]');
      if (card && (e.key === 'Enter' || e.key === ' ') && e.target === card) {
        e.preventDefault();
        openCard(card);
      }
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
      clearTimeout(timer.current);
    };
  }, [lang]);

  useEffect(() => {
    if (!visible) return;
    closeRef.current?.focus();
    // Arranca sin sonido; los controles del navegador dejan activarlo o pausar.
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) portalVideo()?.play().catch(() => {});
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [visible]);

  const close = () => {
    if (!open) return;
    clearTimeout(timer.current);
    portalVideo()?.pause();
    setVisible(false);
    emitPortal({ phase: 'close', index: open.index, name: open.name, x: 0, y: 0 });
    const back = Math.round((window.__portalDelay ?? 600) * 0.8);
    timer.current = window.setTimeout(() => {
      setOpen(null);
      document.documentElement.classList.remove('portal-open');
      getLenis()?.start();
      lastCard.current?.focus({ preventScroll: true });
      busy.current = false;
    }, back);
  };

  if (!open) return null;
  return (
    <div id="portal" className={visible ? 'show' : undefined} role="dialog" aria-modal="true" aria-label={open.name} onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="portal-panel" data-lenis-prevent>
        <button ref={closeRef} className="portal-close" type="button" onClick={close} aria-label={t('Cerrar y volver', 'Close and go back')}>
          ← {t('Volver', 'Back')}
        </button>
        <div className="portal-body" dangerouslySetInnerHTML={{ __html: open.html }} />
      </div>
    </div>
  );
}
