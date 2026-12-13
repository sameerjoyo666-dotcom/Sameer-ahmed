import { editPhoto, refuseOutsiders, removePhoto } from "@/lib/gallery-store"

interface Context {
  params: Promise<{ id: string }>
}

const clean = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : ""

const missing = () => Response.json({ error: "This image no longer exists." }, { status: 404 })

export async function PATCH(request: Request, { params }: Context) {
  const refused = refuseOutsiders(request)
  if (refused) return refused
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  if (!body) return Response.json({ error: "Nothing to save." }, { status: 400 })
  const text = { title: clean(body.title, 120), text: clean(body.text, 600) }
  return (await editPhoto((await params).id, text)) ? Response.json(text) : missing()
}

export async function DELETE(request: Request, { params }: Context) {
  const refused = refuseOutsiders(request)
  if (refused) return refused
  return (await removePhoto((await params).id)) ? Response.json({ ok: true }) : missing()
}
