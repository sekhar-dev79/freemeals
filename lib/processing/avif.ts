import createEncoder from '@jsquash/avif/codec/enc/avif_enc';
import { defaultOptions } from '@jsquash/avif/meta';

/**
 * Uses the package's single-threaded encoder directly. Its usual entry point also pulls in a
 * multi-threaded build, which needs special page headers this site doesn't send, and whose
 * worker imports itself in a way that makes the production build hang.
 */
export async function encodeAvif(pixels: ImageData, quality: number): Promise<BufferSource> {
  const encoder = await createEncoder({ noInitialRun: true });
  const output = encoder.encode(new Uint8Array(pixels.data.buffer), pixels.width, pixels.height, { ...defaultOptions, quality, speed: 8 });
  if (!output) throw new Error('The AVIF encoder failed');
  return output as Uint8Array<ArrayBuffer>;
}
