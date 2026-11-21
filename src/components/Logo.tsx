/** RikaBuild mark: an infinity sign drawn as one continuous stroke, with star dust around it. */
export const INFINITY_PATH =
  'M24 13C27 9 31 7 35 7C39 7 42 10 42 13C42 16 39 19 35 19C31 19 27 17 24 13C21 9 17 7 13 7C9 7 6 10 6 13C6 16 9 19 13 19C17 19 21 17 24 13Z'

/** Four-pointed sparkles: a big and a small one at the right loop, one at the left loop. */
export const LOGO_SPARKLES = [
  'M41 0.3Q41 3.5 44.2 3.5Q41 3.5 41 6.7Q41 3.5 37.8 3.5Q41 3.5 41 0.3Z',
  'M45.5 7.4Q45.5 9 47.1 9Q45.5 9 45.5 10.6Q45.5 9 43.9 9Q45.5 9 45.5 7.4Z',
  'M7 20.5Q7 22.5 9 22.5Q7 22.5 7 24.5Q7 22.5 5 22.5Q7 22.5 7 20.5Z',
]

export function Logo({
  size = 40,
  color = 'currentColor',
  strokeWidth = 3.6,
  className,
  title,
}: {
  size?: number
  color?: string
  strokeWidth?: number
  className?: string
  title?: string
}) {
  return (
    <svg
      className={className}
      width={size}
      height={(size * 26) / 48}
      viewBox="0 0 48 26"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path
        d={INFINITY_PATH}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {LOGO_SPARKLES.map((d) => (
        <path key={d} d={d} fill={color} />
      ))}
    </svg>
  )
}
