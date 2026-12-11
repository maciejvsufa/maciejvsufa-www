/**
 * Funkcje wspólne dla generatorów CV (build-cv.mjs, build-cv-ats.mjs).
 */

export function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
