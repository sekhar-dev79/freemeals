'use client';

import { useEffect, useState } from 'react';

export interface LoadedImage {
  file: Blob;
  url: string;
  width: number;
  height: number;
}

/** Shows a picture that is only on this device, and reads its size. */
export function useImage(file?: Blob): { image?: LoadedImage; failed: boolean } {
  const [state, setState] = useState<{ file: Blob; image?: LoadedImage }>();
  useEffect(() => {
    if (!file) return;
    let current = true;
    const url = URL.createObjectURL(file);
    const element = new Image();
    element.onload = () => current && setState({ file, image: { file, url, width: element.naturalWidth, height: element.naturalHeight } });
    element.onerror = () => current && setState({ file });
    element.src = url;
    return () => {
      current = false;
      URL.revokeObjectURL(url);
    };
  }, [file]);
  const loaded = state?.file === file ? state : undefined;
  return { image: loaded?.image, failed: Boolean(loaded && !loaded.image) };
}

export const CANT_OPEN = 'This browser can’t open that picture. It may be damaged, or in a format like HEIC that browsers don’t support.';

/** The same format where the browser can write it, otherwise JPG. */
export const sameFormat = (file: Blob) => (({ 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' }) as const)[file.type] ?? 'jpeg';
