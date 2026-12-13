import { polyfillCountryFlagEmojis } from 'country-flag-emoji-polyfill';

const FLAG_FONT_FAMILY = 'Twemoji Country Flags';
const FLAG_FONT_URL = '/fonts/TwemojiCountryFlags.woff2';

let readyPromise: Promise<boolean> | null = null;

/**
 * Detects whether the current browser/OS natively renders color country-flag emojis.
 * - macOS / iOS / Android / Linux with color flag support: no-op (0 KB downloaded, uses native flags).
 * - Windows / environments lacking flag glyphs: injects self-hosted TwemojiCountryFlags.woff2
 *   scoped strictly via unicode-range to flag codepoints and resolves once ready for DOM & Canvas.
 */
export function ensureFlagFontReady(): Promise<boolean> {
  if (typeof window === 'undefined') {
    return Promise.resolve(false);
  }
  if (!readyPromise) {
    readyPromise = (async () => {
      const activated = polyfillCountryFlagEmojis(FLAG_FONT_FAMILY, FLAG_FONT_URL);
      if (!activated) {
        return false;
      }
      if ('fonts' in document) {
        try {
          await document.fonts.load(`14px "${FLAG_FONT_FAMILY}"`, '🇺🇸');
        } catch {
          // Ignore font load errors; fallback remains functional
        }
      }
      return true;
    })();
  }
  return readyPromise;
}
