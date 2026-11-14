import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

const MAX_DIMENSION = 1600;

// Resizes to fit MAX_DIMENSION and re-encodes as JPEG before upload.
// Returns the original uri if compression fails.
export async function compressImage(uri: string): Promise<string> {
  try {
    const context = ImageManipulator.manipulate(uri);
    const original = await context.renderAsync();

    if (Math.max(original.width, original.height) > MAX_DIMENSION) {
      context.resize(original.width >= original.height ? { width: MAX_DIMENSION } : { height: MAX_DIMENSION });
    }

    const image = await context.renderAsync();
    const result = await image.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });
    return result.uri;
  } catch {
    return uri;
  }
}
