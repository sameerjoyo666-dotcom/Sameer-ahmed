import { randomUUID } from "node:crypto"
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import type { GalleryPhoto } from "@/lib/gallery-types"

/**
 * The gallery lives in the project itself: text in content/gallery.json, images in
 * public/gallery. Edit it on your computer with /admin, then publish the site as usual.
 */
const DATA_FILE = path.join(process.cwd(), "content", "gallery.json")
const IMAGE_DIR = path.join(process.cwd(), "public", "gallery")
const ID = /^[0-9a-f-]{36}$/

export async function readGallery(): Promise<GalleryPhoto[]> {
  try {
    return JSON.parse(await readFile(DATA_FILE, "utf8")) as GalleryPhoto[]
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return []
    throw error
  }
}

// One change at a time, so two quick edits cannot overwrite each other.
const shared = globalThis as { galleryQueue?: Promise<unknown> }

function change<T>(edit: (photos: GalleryPhoto[]) => { photos: GalleryPhoto[]; result: T }) {
  const run = (shared.galleryQueue ?? Promise.resolve()).then(async () => {
    const { photos, result } = edit(await readGallery())
    await mkdir(path.dirname(DATA_FILE), { recursive: true })
    await writeFile(`${DATA_FILE}.tmp`, JSON.stringify(photos, null, 2) + "\n")
    await rename(`${DATA_FILE}.tmp`, DATA_FILE)
    return result
  })
  shared.galleryQueue = run.catch(() => {})
  return run
}

/** Straightens, shrinks and compresses an upload, whatever size it arrives in. */
export async function addPhoto(input: Buffer): Promise<GalleryPhoto> {
  const { default: sharp } = await import("sharp")
  const id = randomUUID()
  const resized = (size: number, quality: number) =>
    sharp(input)
      .rotate()
      .resize(size, size, { fit: "inside", withoutEnlargement: true })
      .webp({ quality })
      .toBuffer({ resolveWithObject: true })
  const [large, small] = await Promise.all([resized(1800, 84), resized(420, 78)])
  await mkdir(IMAGE_DIR, { recursive: true })
  await Promise.all([
    writeFile(path.join(IMAGE_DIR, `${id}.webp`), large.data),
    writeFile(path.join(IMAGE_DIR, `${id}-small.webp`), small.data),
  ])
  const photo = { id, title: "", text: "", width: large.info.width, height: large.info.height }
  return change((photos) => ({ photos: [...photos, photo], result: photo }))
}

export function editPhoto(id: string, text: Pick<GalleryPhoto, "title" | "text">) {
  return change((photos) => ({
    photos: photos.map((photo) => (photo.id === id ? { ...photo, ...text } : photo)),
    result: photos.some((photo) => photo.id === id),
  }))
}

export async function removePhoto(id: string) {
  if (!ID.test(id)) return false
  const found = await change((photos) => ({
    photos: photos.filter((photo) => photo.id !== id),
    result: photos.some((photo) => photo.id === id),
  }))
  if (found) {
    await Promise.all(
      [`${id}.webp`, `${id}-small.webp`].map((name) =>
        rm(path.join(IMAGE_DIR, name), { force: true })
      )
    )
  }
  return found
}

/** Only the site's own /admin page, opened on this computer while developing, may change things. */
export function refuseOutsiders(request: Request): Response | null {
  const host = request.headers.get("host") ?? ""
  const origin = request.headers.get("origin")
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)
  if (process.env.NODE_ENV === "development" && local && origin === `http://${host}`) return null
  return Response.json({ error: "Not available here." }, { status: 404 })
}
