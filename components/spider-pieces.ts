/** Works out which small piece of the page is under the pointer, and how to copy it. */

export type Piece = HTMLElement | SVGElement

const INHERITED = [
  "color",
  "fontFamily",
  "fontSize",
  "fontStyle",
  "fontWeight",
  "fontKerning",
  "letterSpacing",
  "lineHeight",
  "textAlign",
  "textTransform",
  "whiteSpace",
  "wordSpacing",
] as const

const hasOwnText = (el: Element) =>
  Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.nodeValue?.trim())

/** A bare run of text: no box of its own, so only the words themselves count. */
function isBareText(el: Element) {
  if (!hasOwnText(el)) return false
  const style = getComputedStyle(el)
  return (
    style.backgroundColor === "rgba(0, 0, 0, 0)" &&
    style.borderTopWidth === "0px" &&
    style.paddingLeft === "0px" &&
    style.paddingTop === "0px"
  )
}

/** What is visibly there: a swapped headline letter shows its icon instead. */
const visiblePart = (el: Piece) => el.querySelector<HTMLElement>(":scope > [data-spider-box]") ?? el

export function pieceRect(el: Piece): DOMRect {
  const part = visiblePart(el)
  if (!isBareText(part)) return part.getBoundingClientRect()
  const range = document.createRange()
  range.selectNodeContents(part)
  const r = range.getBoundingClientRect()
  // One spare pixel keeps the copy from wrapping differently.
  return new DOMRect(r.left, r.top, r.width + 1, r.height)
}

export const inside = (r: DOMRect, x: number, y: number) =>
  x >= r.left && x <= r.right && y >= r.top && y <= r.bottom

/**
 * The smallest piece at a point. Markers on the page:
 * - `data-spider`: always taken as one item.
 * - `data-spider="letters"`: one letter at a time (the headline flags the hovered one).
 * - `data-spider="off"`: never taken, nor anything in it.
 * - `data-spider="group"`: taken whole, but only from its empty space.
 * Links, buttons, icons and pieces of text are found without any marker.
 */
export function findPiece(target: Element, x: number, y: number): Piece | null {
  const unit = target.closest<HTMLElement>("a, button, [data-spider]:not([data-spider='group'])")
  if (target.closest("[data-spider='off']")) return null
  if (unit) {
    return unit.dataset.spider === "letters"
      ? unit.querySelector<HTMLElement>("[data-spider-hover]")
      : unit
  }
  if (target instanceof SVGElement) {
    let svg = target
    while (svg.ownerSVGElement) svg = svg.ownerSVGElement
    return svg
  }
  if (hasOwnText(target) && inside(pieceRect(target as HTMLElement), x, y)) {
    return target as HTMLElement
  }
  return target.closest<HTMLElement>("[data-spider='group']")
}

/** A static, interaction-free copy that looks like the piece does right now. */
export function copyPiece(el: Piece, rect: DOMRect): HTMLElement {
  const part = visiblePart(el)
  const computed = getComputedStyle(part)
  const copy = part.cloneNode(true) as HTMLElement
  for (const name of ["data-spider", "data-spider-hover", "data-stolen"]) copy.removeAttribute(name)
  copy.querySelectorAll("[data-spider-skip]").forEach((node) => node.remove())

  // The copy lives elsewhere in the page, so carry over what it inherited.
  for (const name of INHERITED) copy.style[name] = computed[name]

  // Magnified items (the menu) are copied at their natural size, then scaled up.
  let { width, height } = rect
  let scale = 1
  if (part instanceof HTMLElement && !isBareText(part) && part.offsetWidth && part.offsetHeight) {
    const ratio = width / part.offsetWidth
    if (Math.abs(ratio - 1) > 0.01 && Math.abs(ratio - height / part.offsetHeight) < 0.04) {
      scale = ratio
      width = part.offsetWidth
      height = part.offsetHeight
    }
  }
  Object.assign(copy.style, {
    position: "relative",
    inset: "auto",
    display: computed.display === "inline" ? "block" : computed.display,
    width: `${width}px`,
    height: `${height}px`,
    minWidth: "0",
    maxWidth: "none",
    margin: "0",
    boxSizing: "border-box",
    transform: scale === 1 ? "none" : `scale(${scale})`,
    transformOrigin: "0 0",
  })
  return copy
}

export function isFixed(el: Element | null): boolean {
  for (let node = el; node; node = node.parentElement) {
    if (getComputedStyle(node).position === "fixed") return true
  }
  return false
}
