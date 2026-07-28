/**
 * Font-name handling for imported design files.
 *
 * Design files store fonts by PostScript name ("TimesNewRomanPSMT",
 * "Roboto-BoldItalic", "Helvetica-Oblique"). These need turning into a real
 * CSS family plus weight/style so imported text renders in the font the
 * document actually specifies, rather than a single generic substitute.
 */

export interface ParsedFont {
  /** Human/CSS family name, e.g. "Times New Roman". */
  family: string;
  weight: number;
  style: "normal" | "italic";
}

const WEIGHT_WORDS: Array<[RegExp, number]> = [
  [/extrablack|ultrablack/i, 950],
  [/black|heavy/i, 900],
  [/extrabold|ultrabold/i, 800],
  [/semibold|demibold|demi/i, 600],
  [/bold/i, 700],
  [/medium/i, 500],
  [/regular|book|roman|normal/i, 400],
  [/extralight|ultralight/i, 200],
  [/light/i, 300],
  [/thin|hairline/i, 100],
];

/** Foundry/technology suffixes that are not part of the display family name. */
const NAME_SUFFIXES = /(PSMT|PSMT|MT|PS|LT|Com|SC)$/;

function splitCamelCase(s: string): string {
  return s
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
}

export function parsePostScriptFont(raw?: string): ParsedFont {
  const name = (raw ?? "").trim();
  if (!name) return { family: "", weight: 400, style: "normal" };

  // PostScript names put the style after a hyphen: Family-BoldItalic
  const [rawFamily, ...styleParts] = name.split("-");
  const styleToken = styleParts.join("");

  let weight = 400;
  let style: "normal" | "italic" = "normal";

  const styleSource = styleToken || name;
  if (/italic|oblique/i.test(styleSource)) style = "italic";
  for (const [test, value] of WEIGHT_WORDS) {
    if (test.test(styleSource)) {
      weight = value;
      break;
    }
  }

  // Strip style words that got embedded in the family half, then suffixes.
  let family = rawFamily
    .replace(/(Bold|Italic|Oblique|Light|Medium|Regular|Black|Heavy|Thin|Semibold|Demi)+$/i, "")
    .replace(NAME_SUFFIXES, "");

  family = splitCamelCase(family);
  // Collapse the common "New Roman"-style joins that camel splitting handles,
  // and tidy stray separators.
  family = family.replace(/\s*_\s*/g, " ").replace(/\s{2,}/g, " ").trim();

  return { family, weight, style };
}

/** Pick a generic fallback chain that best matches a family name. */
export function fallbackChainFor(family: string): string {
  if (/mono|courier|consol|menlo|monaco|code/i.test(family)) {
    return "'Liberation Mono', 'Courier New', monospace";
  }
  if (
    /times|georgia|garamond|baskerville|caslon|serif|minion|didot|bodoni|playfair|merriweather|roman/i.test(
      family,
    )
  ) {
    return "'Liberation Serif', Georgia, 'Times New Roman', serif";
  }
  return "'Liberation Sans', Arial, Helvetica, sans-serif";
}

/** Build a CSS font stack that prefers the document's own family. */
export function buildFontStack(family: string): string {
  if (!family) return "var(--font-sans)";
  const quoted = /\s/.test(family) ? `'${family}'` : family;
  return `${quoted}, ${fallbackChainFor(family)}`;
}

/**
 * Best-effort check for whether a family can actually be rendered. Compares
 * the measured width of a probe string against two generic baselines; a font
 * that is unavailable falls back and matches the baseline exactly.
 * Client-side only — returns true when there is no DOM to test with.
 */
export function isFontAvailable(family: string): boolean {
  if (typeof document === "undefined" || !family) return true;

  const probe = "MMMWWWiiillm0123456789";
  const size = 72;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return true;

  const widthWith = (stack: string) => {
    ctx.font = `${size}px ${stack}`;
    return ctx.measureText(probe).width;
  };

  const quoted = /\s/.test(family) ? `'${family}'` : family;
  for (const generic of ["monospace", "serif", "sans-serif"]) {
    const base = widthWith(generic);
    const test = widthWith(`${quoted}, ${generic}`);
    // Differs from the generic baseline => the family resolved.
    if (Math.abs(test - base) > 0.5) return true;
  }
  return false;
}
