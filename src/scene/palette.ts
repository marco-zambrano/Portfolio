import * as THREE from 'three';
import type { Theme } from '../lib/theme';

export const C = (c: string) => new THREE.Color(c);

/** Colores de la escena, alineados con los tokens CSS. */
export const ACC = C('#ff5a1f');
export const EMB = C('#ffb070');
export const BONE = C('#efe7da');
export const SAND = C('#e8e0d0');
export const INK = C('#1b1612');

/**
 * Colores que dependen del tema, compartidos por todos los materiales:
 * `paint(theme)` los cambia de una vez antes de dibujar. `uDark` (0 o 1) deja
 * que cada shader baje la fuerza de sus líneas: un trazo claro sobre oscuro
 * pesa más que uno oscuro sobre claro.
 */
export const themed = {
  uDark: { value: 0 },
  uInk: { value: INK.clone() },
  uSand: { value: SAND.clone() },
};

export function paint(theme: Theme) {
  const dark = theme === 'dark';
  themed.uDark.value = dark ? 1 : 0;
  themed.uInk.value.copy(dark ? BONE : INK);
  themed.uSand.value.copy(dark ? INK : SAND);
}
