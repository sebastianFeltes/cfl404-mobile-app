/**
 * Escala tipográfica según el ancho y el alto de la pantalla.
 * La base es un teléfono de 390×844. El factor se modera para que
 * un equipo chico no achique de más ni una tablet agrande de más.
 */

const BASE_WIDTH = 390;
const BASE_HEIGHT = 844;
const MIN_SCALE = 0.86;
const MAX_SCALE = 1.12;
const DAMPING = 0.55;

export function viewportScale(width: number, height: number) {
  const safeWidth = width > 0 ? width : BASE_WIDTH;
  const safeHeight = height > 0 ? height : BASE_HEIGHT;
  const widthFactor = safeWidth / BASE_WIDTH;
  const heightFactor = safeHeight / BASE_HEIGHT;
  const factor = Math.min(widthFactor, heightFactor);
  const moderated = 1 + (factor - 1) * DAMPING;
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, moderated));
}

export function scaleFont(size: number, width: number, height: number) {
  return Math.round(size * viewportScale(width, height));
}

/** Ancho aproximado de una línea en Roboto, para decidir si un placeholder entra. */
export function estimatedTextWidth(text: string, fontSize: number) {
  return text.length * fontSize * 0.52;
}

export function fitSingleLine(
  options: { full: string; short: string; tiny: string },
  fontSize: number,
  maxWidth: number,
) {
  if (maxWidth <= 0) return options.short;
  if (estimatedTextWidth(options.full, fontSize) <= maxWidth) return options.full;
  if (estimatedTextWidth(options.short, fontSize) <= maxWidth) return options.short;
  return options.tiny;
}
