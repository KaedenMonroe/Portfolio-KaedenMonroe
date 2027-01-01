// Every carousel photo has the same height, so its width follows from the
// cover image's own aspect ratio.
export const PHOTO_HEIGHT_PHONE = 235;
export const PHOTO_HEIGHT = 380;

// Allowed photo width at PHOTO_HEIGHT, checked at build time.
const PHOTO_WIDTH_MIN = 275;
const PHOTO_WIDTH_MAX = 595;

export function assertCardWidthInRange(
  entryId: string,
  aspectRatio: number,
): void {
  const width = Math.round(aspectRatio * PHOTO_HEIGHT);
  if (width < PHOTO_WIDTH_MIN || width > PHOTO_WIDTH_MAX) {
    throw new Error(
      `Project "${entryId}": cover image's aspect ratio (${aspectRatio.toFixed(3)}) produces a photo width of ${width}px, outside the allowed [${PHOTO_WIDTH_MIN}, ${PHOTO_WIDTH_MAX}]px range (src/lib/cardSize.ts). Crop or resize the cover image so it fits, or adjust the range.`,
    );
  }
}
