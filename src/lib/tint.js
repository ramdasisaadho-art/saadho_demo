import sharp from 'sharp';

/** The page's paper, as --paper in styles/theme.css. */
const PAPER = [0xf7, 0xf1, 0xe7];
/** So much of it is in a tint. */
const SHARE = 0.3;

/**
 * The one calm colour that stands in a picture's place until it is there: its average, drawn a little towards the paper so that it
 * never glares. "#a89a88". For the build and the scripts, never the browser. picture: its file, or its bytes. A picture that lets
 * what is under it shine through has none.
 * short: "#a98", near enough, and a third of the weight in a list of hundreds
 */
export async function tintOf(picture, { short = false } = {}) {
  const image = sharp(picture);
  const { hasAlpha } = await image.metadata();
  if (hasAlpha) return undefined;
  const { channels } = await sharp(await image.resize(64, 64, { fit: 'fill' }).toColourspace('srgb').png().toBuffer()).stats();
  const values = PAPER.map((paper, i) => (channels[i] ?? channels[0]).mean * (1 - SHARE) + paper * SHARE);
  return `#${values.map((v) => (short ? Math.round(v / 17).toString(16) : Math.round(v).toString(16).padStart(2, '0'))).join('')}`;
}
