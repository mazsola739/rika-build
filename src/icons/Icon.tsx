import type { ReactNode, SVGProps } from 'react'

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'children' | 'color'> {
  size?: number | string
  strokeWidth?: number
  color?: string
}

export type IconComponent = (props: IconProps) => ReactNode

/** Path of a four-pointed sparkle centred on x, y with arms of length s. */
export const sparkle = (x: number, y: number, s: number) => {
  // Control points a little off-centre give the arms some body, so small sparkles stay visible.
  const c = s * 0.22
  return `M${x} ${y - s}Q${x + c} ${y - c} ${x + s} ${y}Q${x + c} ${y + c} ${x} ${y + s}Q${x - c} ${y + c} ${x - s} ${y}Q${x - c} ${y - c} ${x} ${y - s}Z`
}

/** A filled sparkle, the small star that gives the icons their fairy-tale touch. */
export function Sparkle({ x, y, s }: { x: number; y: number; s: number }) {
  return <path d={sparkle(x, y, s)} fill="currentColor" stroke="none" />
}

/**
 * The frame of every RikaBuild icon: a 24 × 24 line drawing in the current text colour.
 * Icons are decorative: the button or text next to them carries the meaning.
 */
export function Icon({
  size = 24,
  strokeWidth = 1.9,
  color,
  style,
  children,
  ...rest
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={color ? { color, ...style } : style}
      {...rest}
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}
