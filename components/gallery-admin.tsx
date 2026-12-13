"use client"

import * as React from "react"
import { MAX_UPLOAD_MB, largeSrc, smallSrc, type GalleryPhoto } from "@/lib/gallery-types"

async function send<T>(url: string, init: RequestInit): Promise<T> {
  const response = await fetch(url, init)
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.error ?? "Something went wrong. Try again.")
  return body as T
}

const field =
  "mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-[16px] font-normal outline-none focus:border-[#0038FF] focus:ring-2 focus:ring-[#0038FF]/20"

interface EditorProps {
  photo: GalleryPhoto
  onSaved: (photo: GalleryPhoto) => void
  onRemoved: (id: string) => void
  onClose: () => void
}

function Editor({ photo, onSaved, onRemoved, onClose }: EditorProps) {
  const dialogRef = React.useRef<HTMLDialogElement | null>(null)
  const [title, setTitle] = React.useState(photo.title)
  const [text, setText] = React.useState(photo.text)
  const [confirming, setConfirming] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState("")

  React.useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const attempt = async (work: () => Promise<void>) => {
    setBusy(true)
    setError("")
    try {
      await work()
    } catch (problem) {
      setError((problem as Error).message)
      setBusy(false)
    }
  }

  const save = (event: React.FormEvent) => {
    event.preventDefault()
    void attempt(async () => {
      const saved = await send<Pick<GalleryPhoto, "title" | "text">>(`/api/gallery/${photo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, text }),
      })
      onSaved({ ...photo, ...saved })
    })
  }

  const remove = () =>
    void attempt(async () => {
      await send(`/api/gallery/${photo.id}`, { method: "DELETE" })
      onRemoved(photo.id)
    })

  return (
    <dialog
      ref={dialogRef}
      aria-label="Edit image"
      onClose={onClose}
      className="m-auto w-[min(920px,calc(100vw-24px))] rounded-3xl bg-white p-0 text-[#111216] shadow-2xl backdrop:bg-black/50"
    >
      <form onSubmit={save} className="grid md:grid-cols-[1.3fr_1fr]">
        <div className="flex items-center justify-center bg-[#f0f0f1] p-5">
          {/* eslint-disable-next-line @next/next/no-img-element -- already resized on upload */}
          <img
            src={largeSrc(photo.id)}
            alt=""
            width={photo.width}
            height={photo.height}
            className="h-auto max-h-[38svh] w-auto max-w-full rounded-lg md:max-h-[70svh]"
          />
        </div>
        <div className="flex flex-col gap-4 p-5 sm:p-6">
          <label className="text-[13px] font-semibold">
            Title
            <input
              name="title"
              value={title}
              maxLength={120}
              onChange={(event) => setTitle(event.target.value)}
              className={field}
            />
          </label>
          <label className="text-[13px] font-semibold">
            Text
            <textarea
              name="text"
              value={text}
              maxLength={600}
              rows={5}
              onChange={(event) => setText(event.target.value)}
              className={`${field} resize-y`}
            />
          </label>
          {error && (
            <p role="alert" className="text-[13px] text-[#c22]">
              {error}
            </p>
          )}
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
            <button
              type="submit"
              disabled={busy}
              className="min-h-11 rounded-full bg-[#0038FF] px-6 text-[14px] font-semibold text-white disabled:opacity-50"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="min-h-11 rounded-full px-4 text-[14px] font-medium text-[#475569]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => (confirming ? remove() : setConfirming(true))}
              onBlur={() => setConfirming(false)}
              className={`ml-auto min-h-11 rounded-full px-4 text-[14px] font-semibold disabled:opacity-50 ${
                confirming ? "bg-[#c22] text-white" : "text-[#c22]"
              }`}
            >
              {confirming ? "Delete for good?" : "Remove"}
            </button>
          </div>
        </div>
      </form>
    </dialog>
  )
}

export function GalleryAdmin({ initial }: { initial: GalleryPhoto[] }) {
  const [photos, setPhotos] = React.useState(initial)
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [left, setLeft] = React.useState(0)
  const [problems, setProblems] = React.useState<string[]>([])
  const [dragging, setDragging] = React.useState(false)
  const open = photos.find((photo) => photo.id === openId)

  const upload = async (files: File[]) => {
    if (!files.length) return
    setProblems([])
    setLeft((n) => n + files.length)
    for (const file of files) {
      try {
        if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
          throw new Error(`Larger than ${MAX_UPLOAD_MB} MB.`)
        }
        const body = new FormData()
        body.append("file", file)
        const photo = await send<GalleryPhoto>("/api/gallery", { method: "POST", body })
        setPhotos((prev) => [...prev, photo])
      } catch (problem) {
        setProblems((prev) => [...prev, `${file.name}: ${(problem as Error).message}`])
      }
      setLeft((n) => n - 1)
    }
  }

  return (
    <main className="min-h-screen bg-[#F5F6FA] px-5 py-10 text-[#111216] sm:px-10">
      <div className="mx-auto max-w-[1100px]">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="text-[28px] font-bold tracking-[-0.03em]">Gallery</h1>
          {/* A full load, so the page picks up the latest images. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/#gallery" className="text-[14px] font-semibold text-[#0038FF] hover:underline">
            View on site
          </a>
        </div>

        <label
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            void upload(Array.from(event.dataTransfer.files))
          }}
          className={`mt-6 flex min-h-[150px] cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 text-center focus-within:border-[#0038FF] ${
            dragging ? "border-[#0038FF] bg-[#0038FF]/5" : "border-black/15 bg-white"
          }`}
        >
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            className="sr-only"
            onChange={(event) => {
              const files = Array.from(event.target.files ?? [])
              event.target.value = ""
              void upload(files)
            }}
          />
          <span className="text-[16px] font-semibold">Add images</span>
          <span role="status" className="mt-1 text-[13.5px] text-[#475569]">
            {left > 0
              ? `Uploading, ${left} left…`
              : "Click or drop them here. Any size or shape is resized for you."}
          </span>
        </label>

        {problems.length > 0 && (
          <ul role="alert" className="mt-3 text-[13.5px] text-[#c22]">
            {problems.map((problem, i) => (
              <li key={i}>{problem}</li>
            ))}
          </ul>
        )}

        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {photos.map((photo) => (
            <li key={photo.id}>
              <button
                type="button"
                onClick={() => setOpenId(photo.id)}
                className="w-full rounded-2xl border border-black/[0.08] bg-white p-2 text-left transition-shadow outline-none hover:shadow-lg focus-visible:ring-2 focus-visible:ring-[#0038FF]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- already resized on upload */}
                <img
                  src={smallSrc(photo.id)}
                  alt=""
                  className="aspect-square w-full rounded-xl bg-[#f0f0f1] object-contain"
                />
                <span className="block truncate px-1 pt-2 pb-0.5 text-[13px] font-medium">
                  {photo.title || <span className="text-[#566377]">Add text</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {open && (
        <Editor
          key={open.id}
          photo={open}
          onClose={() => setOpenId(null)}
          onSaved={(saved) => {
            setPhotos((prev) => prev.map((photo) => (photo.id === saved.id ? saved : photo)))
            setOpenId(null)
          }}
          onRemoved={(id) => {
            setPhotos((prev) => prev.filter((photo) => photo.id !== id))
            setOpenId(null)
          }}
        />
      )}
    </main>
  )
}
