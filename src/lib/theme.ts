/**
 * Tema de la página. El oscuro es el predeterminado y viene en el HTML; el
 * claro solo se usa si la persona lo elige, y se recuerda entre páginas y
 * visitas (se aplica antes del primer cuadro, con el script de Layout.astro).
 */
export type Theme = 'light' | 'dark';

export const THEME_KEY = 'theme';

/** Mientras dura la animación del cambio, las escenas se dibujan una vez y se detienen. */
export const switching = { active: false };

export const getTheme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

/** Cambia el tema en el DOM y avisa a las islas que dibujan con sus propios colores. */
export function applyTheme(theme: Theme) {
  if (theme === 'dark') document.documentElement.dataset.theme = 'dark';
  else delete document.documentElement.dataset.theme;
  document.querySelector<HTMLMetaElement>('meta[name=theme-color]')!.content = theme === 'dark' ? '#1b1612' : '#e8e0d0';
  window.dispatchEvent(new Event('theme:change'));
}

export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Navegación privada sin almacenamiento: el tema dura lo que dure la página
  }
}

export const savedTheme = (): Theme => {
  try {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return getTheme();
  }
};
