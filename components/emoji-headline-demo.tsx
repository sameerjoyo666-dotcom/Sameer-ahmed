"use client"

import * as React from "react"
import { EmojiHeadline, getWords } from "@/components/emoji-headline"
import { EMOJI_SETS, type EmojiSetName } from "@/components/headline-emoji"

const LINES = ["Hello! I'm", "Sameer Ahmed."]
const WORDS = getWords(LINES)

export function EmojiHeadlineDemo() {
  const [size, setSize] = React.useState(0.84)
  const [emojiSet, setEmojiSet] = React.useState<EmojiSetName>("all")
  const [words, setWords] = React.useState(() => WORDS.map((w) => w.key))

  return (
    <main className="flex min-h-svh flex-col bg-white text-[#111216] lg:flex-row">
      <div className="flex min-h-[55svh] flex-1 items-center justify-center overflow-hidden px-4">
        <EmojiHeadline
          lines={LINES}
          size={size}
          emojiSet={emojiSet}
          words={words}
          className="headline-serif text-[11vw] lg:text-[min(7.4vw,132px)]"
        />
      </div>

      <aside
        aria-label="Headline settings"
        className="m-3 space-y-6 rounded-2xl border border-black/[0.08] bg-[#F7F7F8] p-5 text-[13px] lg:w-72"
      >
        <h2 className="text-[14px] font-semibold">Controls</h2>

        <label className="block">
          <span className="flex justify-between">
            Size <span className="tabular-nums text-[#566377]">{size.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0.6}
            max={1.1}
            step={0.02}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="mt-2 w-full accent-[#0038FF]"
          />
        </label>

        <label className="flex items-center justify-between">
          Emoji set
          <select
            value={emojiSet}
            onChange={(e) => setEmojiSet(e.target.value as EmojiSetName)}
            className="min-h-10 rounded-lg border border-black/10 bg-white px-3 capitalize"
          >
            {Object.keys(EMOJI_SETS).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>

        <fieldset>
          <legend>Words</legend>
          <div className="mt-1">
            {WORDS.map((word) => (
              <label key={word.key} className="flex min-h-9 items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={words.includes(word.key)}
                  onChange={(e) =>
                    setWords((prev) =>
                      e.target.checked ? [...prev, word.key] : prev.filter((k) => k !== word.key)
                    )
                  }
                  className="h-4 w-4 accent-[#0038FF]"
                />
                {word.label}
              </label>
            ))}
          </div>
        </fieldset>
      </aside>
    </main>
  )
}
