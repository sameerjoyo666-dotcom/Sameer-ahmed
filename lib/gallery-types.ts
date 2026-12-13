export interface GalleryPhoto {
  id: string
  title: string
  text: string
  /** Pixel size of the large version. */
  width: number
  height: number
}

export const MAX_UPLOAD_MB = 40
export const largeSrc = (id: string) => `/gallery/${id}.webp`
export const smallSrc = (id: string) => `/gallery/${id}-small.webp`

/** Pale frame around each photo, as a share of the framed height. */
export const FRAME = 0.09

/** Shape of a framed photo: its own shape plus an even frame. */
export function frameAspect(width: number, height: number) {
  return (width / height) * (1 - FRAME * 2) + FRAME * 2
}
