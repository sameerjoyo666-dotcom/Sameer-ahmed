const PATHS = {
  move: <path d="M4 3.5 20 10l-7 2.6L10.2 20z" fill="currentColor" stroke="none" />,
  comment: <path d="M12 4a8 8 0 1 1-3.6 15.2L4 20V12a8 8 0 0 1 8-8Z" />,
  dark: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="m20 20-4.6-4.6" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  down: <path d="m7 10 5 5 5-5" />,
  left: <path d="m14.5 6-6 6 6 6" />,
  right: <path d="m9.5 6 6 6-6 6" />,
  up: <path d="M12 19V5m-6 6 6-6 6 6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  out: <path d="M8 16 16.5 7.5M9 7h8v8" />,
  download: <path d="M12 4v11m-5-4.5 5 5 5-5M5 20h14" />,
  home: <path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4v-5H9v5H5a1 1 0 0 1-1-1Z" />,
  projects: <path d="M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z" />,
  about: (
    <>
      <circle cx="12" cy="8.5" r="3.7" />
      <path d="M5 20c.6-3.8 3.4-5.6 7-5.6s6.4 1.8 7 5.6" />
    </>
  ),
  settings: (
    <>
      <path d="M4 8h8m5 0h3M4 16h3m5 0h8" />
      <circle cx="14.5" cy="8" r="2.4" />
      <circle cx="9.5" cy="16" r="2.4" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </>
  ),
  check: <path d="m5.5 12.5 4 4 9-9.5" />,
  frame: <path d="M8 4v16M16 4v16M4 8h16M4 16h16" />,
  stack: <path d="M6 7h12M6 12h12M6 17h12" />,
  text: <path d="M6 7V5.5h12V7M12 5.5v13M9.5 18.5h5" />,
  image: (
    <>
      <rect x="4.5" y="5.5" width="15" height="13" rx="1.5" />
      <path d="m5 16 4.5-4.5 4 4 2.5-2.5 3.5 3.5" />
    </>
  ),
  component: <path d="m12 3.5 3 3-3 3-3-3ZM12 14.5l3 3-3 3-3-3ZM6.5 9l3 3-3 3-3-3ZM17.5 9l3 3-3 3-3-3Z" fill="currentColor" stroke="none" />,
  instance: <path d="m12 5 7 7-7 7-7-7Z" />,
}

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 18, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className ?? ""}`}>
      {PATHS[name]}
    </svg>
  )
}
