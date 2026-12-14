"use client"

import * as React from "react"
import { largeSrc, type GalleryPhoto } from "@/lib/gallery-types"

interface DesignViewerProps {
  photos: GalleryPhoto[]
  open: number | null
  setOpen: React.Dispatch<React.SetStateAction<number | null>>
}

const SOFT = "min-h-11 rounded-full bg-[#eef1f6] px-5 text-[14px] font-semibold hover:bg-[#dfe5ee]"

/** One design at full size, with steps through all of them. */
export function DesignViewer({ photos, open, setOpen }: DesignViewerProps) {
  const dialogRef = React.useRef<HTMLDialogElement | null>(null)
  const photo = open === null ? null : photos[open]
  const move = (by: number) => setOpen((now) => (now === null ? null : (now + by + photos.length) % photos.length))

  React.useEffect(() => {
    if (open !== null && !dialogRef.current?.open) dialogRef.current?.showModal()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-label="Design"
      onClose={() => setOpen(null)}
      onClick={(event) => event.target === event.currentTarget && dialogRef.current?.close()}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") move(1)
        if (event.key === "ArrowLeft") move(-1)
      }}
      className="m-auto max-h-[94svh] w-[min(94vw,900px)] rounded-3xl bg-white p-4 text-[#111216] backdrop:bg-[#2b2724]/80 sm:p-5"
    >
      {photo && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={photo.id}
            src={largeSrc(photo.id)}
            alt={photo.title || "One of Sameer's designs"}
            width={photo.width}
            height={photo.height}
            className="mx-auto h-auto max-h-[72svh] w-auto max-w-full rounded-xl bg-[#eef1f6] object-contain"
          />
          <div className="mt-4 flex items-center justify-between gap-2">
            <button type="button" onClick={() => move(-1)} className={SOFT}>
              Back
            </button>
            <span className="text-[14px] font-medium tabular-nums">
              {open! + 1} of {photos.length}
            </span>
            <div className="flex gap-2">
              <button type="button" onClick={() => move(1)} className="min-h-11 rounded-full bg-[#0038FF] px-5 text-[14px] font-semibold text-white hover:bg-[#002bc4]">
                Next
              </button>
              <button type="button" onClick={() => dialogRef.current?.close()} className={SOFT}>
                Close
              </button>
            </div>
          </div>
        </>
      )}
    </dialog>
  )
}
