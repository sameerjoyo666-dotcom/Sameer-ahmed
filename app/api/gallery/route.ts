import { addPhoto, refuseOutsiders } from "@/lib/gallery-store"
import { MAX_UPLOAD_MB } from "@/lib/gallery-types"

export async function POST(request: Request) {
  const refused = refuseOutsiders(request)
  if (refused) return refused

  const file = (await request.formData()).get("file")
  if (!(file instanceof File) || !/^image\/(jpeg|png|webp|avif|gif)$/.test(file.type)) {
    return Response.json({ error: "Use a JPG, PNG, WebP, AVIF or GIF image." }, { status: 400 })
  }
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
    return Response.json({ error: `Larger than ${MAX_UPLOAD_MB} MB.` }, { status: 400 })
  }
  try {
    return Response.json(await addPhoto(Buffer.from(await file.arrayBuffer())))
  } catch (error) {
    console.error("Gallery upload failed", error)
    return Response.json({ error: "This image could not be read." }, { status: 400 })
  }
}
