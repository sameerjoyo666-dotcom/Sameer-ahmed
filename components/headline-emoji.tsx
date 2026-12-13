"use client"

import * as React from "react"

/** Glossy 3D-style emoji drawn as SVG, so they look the same on every device. */
export type EmojiId =
  | "sleeping"
  | "sunglasses"
  | "rocket"
  | "fire"
  | "sparkles"
  | "hand"
  | "cone"

export type EmojiSetName = "all" | "faces" | "objects"

export const EMOJI_SETS: Record<EmojiSetName, EmojiId[]> = {
  all: ["sleeping", "sunglasses", "rocket", "fire", "sparkles", "hand", "cone"],
  faces: ["sleeping", "sunglasses", "hand"],
  objects: ["rocket", "fire", "sparkles", "cone"],
}

const STAR = "M0 -30C3 -9 9 -3 30 0C9 3 3 9 0 30C-3 9 -9 3 -30 0C-9 -3 -3 -9 0 -30Z"

function FaceBase({ id }: { id: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}f`} cx="38%" cy="28%" r="78%">
          <stop offset="0" stopColor="#FFF27A" />
          <stop offset=".5" stopColor="#FFCB2E" />
          <stop offset="1" stopColor="#EE7F0E" />
        </radialGradient>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="52" r="43" fill={`url(#${id}f)`} />
      <ellipse cx="44" cy="25" rx="25" ry="13" fill={`url(#${id}h)`} />
    </>
  )
}

export function HeadlineEmoji({ emoji }: { emoji: EmojiId }) {
  const id = "e" + React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const u = (name: string) => `url(#${id}${name})`

  let art: React.ReactNode
  switch (emoji) {
    case "sleeping":
      art = (
        <>
          <FaceBase id={id} />
          <g fill="none" stroke="#5B2A06" strokeWidth="5" strokeLinecap="round">
            <path d="M21 52q9 8 18 0" />
            <path d="M54 52q9 8 18 0" />
          </g>
          <ellipse cx="47" cy="73" rx="8" ry="9" fill="#5B2A06" />
          <ellipse cx="47" cy="77" rx="5" ry="4" fill="#E2574C" />
          <g fill="none" stroke="#2F7BFF" strokeLinecap="round" strokeLinejoin="round">
            <path d="M66 27h13L66 41h13" strokeWidth="6" />
            <path d="M84 6h10L84 17h10" strokeWidth="5" />
          </g>
        </>
      )
      break
    case "sunglasses":
      art = (
        <>
          <FaceBase id={id} />
          <defs>
            <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#4A5162" />
              <stop offset=".5" stopColor="#14161D" />
              <stop offset="1" stopColor="#050609" />
            </linearGradient>
          </defs>
          <path
            d="M8 37q42-7 84 0l-2 9q-3 18-18 18-14 0-18-15-4-4-8 0-4 15-18 15-15 0-18-18Z"
            fill={u("g")}
          />
          <path d="M17 42l14-1-9 13q-4-4-5-12ZM60 41l13 0-9 13q-3-5-4-13Z" fill="#fff" opacity=".32" />
          <path d="M33 75q17 12 34-2" fill="none" stroke="#5B2A06" strokeWidth="5" strokeLinecap="round" />
        </>
      )
      break
    case "rocket":
      art = (
        <g transform="rotate(42 50 50)">
          <defs>
            <linearGradient id={`${id}b`}>
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset=".5" stopColor="#E6EAF2" />
              <stop offset="1" stopColor="#8F9BB3" />
            </linearGradient>
            <linearGradient id={`${id}r`}>
              <stop offset="0" stopColor="#FF7A6B" />
              <stop offset="1" stopColor="#C4161F" />
            </linearGradient>
            <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFE45C" />
              <stop offset="1" stopColor="#FF5A1F" />
            </linearGradient>
            <radialGradient id={`${id}w`} cx="35%" cy="30%">
              <stop offset="0" stopColor="#B5EBFF" />
              <stop offset="1" stopColor="#1769D2" />
            </radialGradient>
          </defs>
          <path d="M40 76q10-4 20 0 2 12-10 24-12-12-10-24Z" fill={u("l")} />
          <path d="M34 48Q17 58 19 80l18-9ZM66 48q17 10 15 32l-18-9Z" fill={u("r")} />
          <path d="M50 0q22 20 20 48-1 18-8 30H38q-7-12-8-30Q28 20 50 0Z" fill={u("b")} />
          <path d="M50 0q12 11 17 26-17-6-34 0Q38 11 50 0Z" fill={u("r")} />
          <circle cx="50" cy="43" r="11" fill="#6F7C96" />
          <circle cx="50" cy="43" r="8" fill={u("w")} />
          <path d="M38 30q-4 18 1 38" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".9" />
        </g>
      )
      break
    case "fire":
      art = (
        <>
          <defs>
            <radialGradient id={`${id}o`} cx="45%" cy="75%" r="75%">
              <stop offset="0" stopColor="#FFB01F" />
              <stop offset=".55" stopColor="#FF6A13" />
              <stop offset="1" stopColor="#E3260F" />
            </radialGradient>
            <radialGradient id={`${id}i`} cx="50%" cy="80%" r="75%">
              <stop offset="0" stopColor="#FFFBD0" />
              <stop offset="1" stopColor="#FFC51F" />
            </radialGradient>
          </defs>
          <path
            d="M47 2c5 17 27 25 33 46 8 28-8 49-31 49S13 79 18 54c2-10 8-15 10-25 7 4 9 10 10 16C47 33 50 18 47 2Z"
            fill={u("o")}
          />
          <path d="M53 45c3 11 15 17 14 32-1 11-9 17-18 17s-18-7-17-18c1-8 6-11 8-18 4 2 6 5 7 9 4-6 6-13 6-22Z" fill={u("i")} />
          <path d="M26 52q-5 13 0 25" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".45" />
        </>
      )
      break
    case "sparkles":
      art = (
        <>
          <defs>
            <radialGradient id={`${id}s`} cx="40%" cy="35%" r="70%">
              <stop offset="0" stopColor="#FFF9B8" />
              <stop offset=".5" stopColor="#FFCF26" />
              <stop offset="1" stopColor="#F59A0B" />
            </radialGradient>
          </defs>
          <g fill={u("s")}>
            <path d={STAR} transform="translate(42 55) scale(1.35)" />
            <path d={STAR} transform="translate(81 22) scale(.6)" />
            <path d={STAR} transform="translate(82 83) scale(.5)" />
          </g>
        </>
      )
      break
    case "hand":
      art = (
        <g transform="rotate(-14 50 50)">
          <defs>
            <linearGradient id={`${id}p`} gradientUnits="userSpaceOnUse" x1="25" y1="5" x2="72" y2="98">
              <stop offset="0" stopColor="#FFE96B" />
              <stop offset=".55" stopColor="#FFC629" />
              <stop offset="1" stopColor="#EE8A12" />
            </linearGradient>
          </defs>
          <g stroke={u("p")} strokeWidth="14" strokeLinecap="round" fill="none">
            <path d="M31 55L25.9 22" />
            <path d="M44 50L42.9 11" />
            <path d="M57 50L59.9 13" />
            <path d="M69 56L75.9 26" />
            <path d="M34 78Q20 70 13 56" />
          </g>
          <path d="M24 52q26-9 52 0 3 22-5 34-8 12-22 12-13 0-19-11-7-13-6-35Z" fill={u("p")} />
          <g stroke="#D87A0C" strokeWidth="2.2" strokeLinecap="round" opacity=".55">
            <path d="M37.5 49l-1.5-15M50.5 46l.4-17M63 48l2-14" />
            <path d="M39 80q4-16 20-17" fill="none" />
          </g>
          <g stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity=".6">
            <path d="M24 23l1.500 10M41 12l.4 12M58.500 13l-1 12" />
          </g>
        </g>
      )
      break
    case "cone":
      art = (
        <g transform="rotate(-8 50 50)">
          <defs>
            <linearGradient id={`${id}c`}>
              <stop offset="0" stopColor="#FF9A5C" />
              <stop offset=".45" stopColor="#FF5E1F" />
              <stop offset="1" stopColor="#B93208" />
            </linearGradient>
            <linearGradient id={`${id}t`}>
              <stop offset="0" stopColor="#fff" />
              <stop offset="1" stopColor="#B9BECB" />
            </linearGradient>
          </defs>
          <path d="M10 80q40-11 80 0 5 2 3 7-2 4-8 5-35 7-70 0-6-1-8-5-2-5 3-7Z" fill={u("c")} />
          <path d="M43 7q7-5 14 0l20 73q-27 12-54 0Z" fill={u("c")} />
          <path d="M37.500 28q12.500 6 25 0l5.500 20q-18 8-36 0Z" fill={u("t")} />
          <path d="M29 58.500q21 9 42 0l2.800 10q-24 10-47.600 0Z" fill={u("t")} />
        </g>
      )
      break
  }

  return (
    <svg viewBox="0 0 100 100" className="relative block h-full w-full overflow-visible" aria-hidden="true">
      {art}
    </svg>
  )
}
