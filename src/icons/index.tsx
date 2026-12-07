/*
 * RikaBuild's own fairy-tale icon set, drawn on a 24 × 24 grid with round line ends.
 * Every icon follows the text colour; the small filled sparkles are the shared accent.
 */
import { Icon, type IconProps, Sparkle } from './Icon'

export type { IconComponent, IconProps } from './Icon'

/* ---------- Places and things ---------- */

export const Castle = (props: IconProps) => (
  <Icon {...props}>
    <path d="M3 21h18" />
    <path d="M4 21V9h4v12" />
    <path d="M16 21V9h4v12" />
    <path d="M8 13h8" />
    <path d="M4 9V7h1.3v1h1.4V7H8v2" />
    <path d="M16 9V7h1.3v1h1.4V7H20v2" />
    <path d="M10.5 21v-3a1.5 1.5 0 0 1 3 0v3" />
    <path d="M18 7V3.5l2.5 1-2.5 1" />
  </Icon>
)

export const FlagTower = (props: IconProps) => (
  <Icon {...props}>
    <path d="M5 21h14" />
    <path d="M7 21V9h10v12" />
    <path d="M7 9V6.5h2V8h2V6.5h2V8h2V6.5h2V9" />
    <path d="M11 14.5V13a1 1 0 0 1 2 0v1.5" />
    <path d="M10.5 21v-3a1.5 1.5 0 0 1 3 0v3" />
    <path d="M12 6.5V2l3.2 1.1L12 4.2" />
  </Icon>
)

export const Scroll = (props: IconProps) => (
  <Icon {...props}>
    <path d="M6 3h12a2 2 0 0 1 0 4H6a2 2 0 0 1 0-4z" />
    <path d="M6 17h12a2 2 0 0 1 0 4H6a2 2 0 0 1 0-4z" />
    <path d="M7 7v10M17 7v10" />
    <path d="M10 10.5h4M10 13.5h2.5" />
  </Icon>
)

export const CoveredWagon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M3 13h14l-1 3H4z" />
    <path d="M5 13V9.5a4.5 4.5 0 0 1 9 0V13" />
    <circle cx="6.5" cy="18.5" r="2" />
    <circle cx="14" cy="18.5" r="2" />
    <path d="M17 14.5l4-2" />
    <Sparkle x={9.5} y={9} s={2} />
  </Icon>
)

export const TreasureChest = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4 11h16v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" />
    <path d="M4 11V9.5A4.5 4.5 0 0 1 8.5 5h7A4.5 4.5 0 0 1 20 9.5V11" />
    <path d="M8.5 5v15M15.5 5v15" />
    <rect x="10.5" y="10" width="3" height="3.5" rx="0.6" />
  </Icon>
)

const smallChest = (
  <>
    <path d="M2.5 10.5h11v7a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z" />
    <path d="M2.5 10.5V9.3A3.3 3.3 0 0 1 5.8 6h4.4a3.3 3.3 0 0 1 3.3 3.3v1.2" />
    <rect x="7" y="9.6" width="2" height="2.6" rx="0.5" />
  </>
)

export const ChestSearch = (props: IconProps) => (
  <Icon {...props}>
    {smallChest}
    <circle cx="18" cy="14" r="3.5" />
    <path d="M15.5 20.5h5M16.4 16.9l-.7 3.6M19.6 16.9l.7 3.6" />
  </Icon>
)

export const ChestX = (props: IconProps) => (
  <Icon {...props}>
    {smallChest}
    <path d="M16.5 13l4.5 4.5M21 13l-4.5 4.5" />
  </Icon>
)

export const Cauldron = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4 10h16" />
    <path d="M5 10c0 6 2.5 9 7 9s7-3 7-9" />
    <path d="M7.5 21l1-2M16.5 21l-1-2" />
    <circle cx="10" cy="6.5" r="1.2" />
    <circle cx="14" cy="5" r="1.6" />
  </Icon>
)

export const CrystalBall = (props: IconProps) => (
  <Icon {...props}>
    <circle cx="12" cy="10.5" r="7" />
    <path d="M7 21h10" />
    <path d="M8.6 16.7 7.5 21M15.4 16.7 16.5 21" />
    <path d="M9.2 8.6a3 3 0 0 1 2.6-2" />
  </Icon>
)

export const CrystalBallX = (props: IconProps) => (
  <Icon {...props}>
    <circle cx="12" cy="10.5" r="7" />
    <path d="M7 21h10" />
    <path d="M8.6 16.7 7.5 21M15.4 16.7 16.5 21" />
    <path d="M9.5 8l5 5M14.5 8l-5 5" />
  </Icon>
)

export const MagicMirror = (props: IconProps) => (
  <Icon {...props}>
    <ellipse cx="12" cy="9.5" rx="5.5" ry="6.5" />
    <path d="M12 16v5M9 21h6" />
    <path d="M9.6 7.2a2.6 2.6 0 0 1 1.8-1.6" />
    <Sparkle x={18.5} y={4.25} s={2} />
  </Icon>
)

export const EnchantedFrame = (props: IconProps) => (
  <Icon {...props}>
    <rect x="3" y="6.5" width="13" height="14" rx="1.5" />
    <path d="M3 17l3.5-3.5 3 3 2-2 4.5 4.5" />
    <circle cx="11.5" cy="10.5" r="1" />
    <Sparkle x={19.5} y={4.5} s={3} />
  </Icon>
)

export const StarCalendar = (props: IconProps) => (
  <Icon {...props}>
    <rect x="3.5" y="5.5" width="17" height="15" rx="2" />
    <path d="M8 3.5v4M16 3.5v4M3.5 10h17" />
    <Sparkle x={12} y={15.3} s={2.6} />
  </Icon>
)

export const MagicHourglass = (props: IconProps) => (
  <Icon {...props}>
    <path d="M6 3h12M6 21h12" />
    <path d="M7.5 3c0 5 4.5 6 4.5 9s-4.5 4-4.5 9M16.5 3c0 5-4.5 6-4.5 9s4.5 4 4.5 9" />
    <path d="M10 18.5h4" />
    <Sparkle x={20.5} y={11} s={1.6} />
  </Icon>
)

/** An arched door out of the tale, to the rest of Rika's projects. */
export const MagicDoor = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4 21h14" />
    <path d="M6 21V10.5a5 5 0 0 1 10 0V21" />
    <path d="M9 13.5v-3a2 2 0 0 1 4 0v3" />
    <circle cx="13.6" cy="17" r="0.5" />
    <Sparkle x={19.6} y={4.4} s={2.6} />
  </Icon>
)

/** Code brackets around a sparkle: the spell the app is written in. */
export const CodeRunes = (props: IconProps) => (
  <Icon {...props}>
    <path d="M7.5 6.5 2.5 12l5 5.5" />
    <path d="M16.5 6.5l5 5.5-5 5.5" />
    <Sparkle x={12} y={12} s={3.4} />
  </Icon>
)

/* ---------- Characters ---------- */

export const WizardHat = (props: IconProps) => (
  <Icon {...props}>
    <path d="M3 19.5c3-1.4 15-1.4 18 0" />
    <path d="M6.5 18.8 10 6.5c.6-2.2 2.8-3.3 4.8-2.2L13.3 6.6l3.2 12.2" />
    <Sparkle x={12} y={13} s={2.2} />
  </Icon>
)

export const Owl = (props: IconProps) => (
  <Icon {...props}>
    <path d="M6 9.5C6 6.5 8.7 4.5 12 4.5s6 2 6 5V14c0 3.6-2.7 6.5-6 6.5S6 17.6 6 14z" />
    <path d="M6.3 7.5 5 3.5l3.2 1.6M17.7 7.5 19 3.5l-3.2 1.6" />
    <circle cx="9.6" cy="10.5" r="1.7" />
    <circle cx="14.4" cy="10.5" r="1.7" />
    <path d="M11.2 13.2 12 14.5l.8-1.3" />
  </Icon>
)

/**
 * The stones of the golem, one group per part, so the summoning animation can
 * fly them in one by one (features/requisitions/GolemRitual.tsx).
 */
export const golemParts = {
  legs: (
    <>
      <rect x="8" y="18" width="3" height="3.5" rx="0.9" />
      <rect x="13" y="18" width="3" height="3.5" rx="0.9" />
    </>
  ),
  body: (
    <>
      <rect x="6.5" y="9" width="11" height="8" rx="1.6" />
      <path d="M12.3 9.8 11 11.9l1.6 1.4-.9 1.9" />
    </>
  ),
  leftArm: <rect x="2.8" y="9.6" width="2.6" height="6.4" rx="1.1" />,
  rightArm: <rect x="18.6" y="9.6" width="2.6" height="6.4" rx="1.1" />,
  head: <rect x="9" y="2.5" width="6" height="5" rx="1.5" />,
  eyes: <path d="M10.9 5h.01M13.1 5h.01" />,
}

export const Golem = (props: IconProps) => (
  <Icon {...props}>
    {golemParts.legs}
    {golemParts.body}
    {golemParts.leftArm}
    {golemParts.rightArm}
    {golemParts.head}
    {golemParts.eyes}
    <Sparkle x={20.2} y={4} s={1.8} />
  </Icon>
)

/* ---------- Tools and actions ---------- */

export const CrownCoin = (props: IconProps) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M8.3 15h7.4l.8-5.2-2.7 2.1L12 8.6l-1.8 3.3-2.7-2.1z" />
  </Icon>
)

export const MagicWand = (props: IconProps) => (
  <Icon {...props}>
    <path d="M3 21l11-11" />
    <path d="M12.5 8.5l3 3" />
    <path d="M17 2.5v4M15 4.5h4" />
    <path d="M20.5 9v2.5M19.25 10.25h2.5" />
    <path d="M9 3.5v2M8 4.5h2" />
  </Icon>
)

export const Quill = (props: IconProps) => (
  <Icon {...props}>
    <path d="M20.5 3.5c-5 .5-9 4-11 9.5l-1 3 3-1.5c5-2 8.5-6 9-11z" />
    <path d="M8.5 16 4 21" />
    <path d="M14 8.5 11 11.5" />
  </Icon>
)

export const FairyPalette = (props: IconProps) => (
  <Icon {...props}>
    <path d="M12 3.5c-5 0-9 3.4-9 7.8 0 3.9 3.2 7.2 7.6 7.2 1.3 0 1.9-.9 1.6-2-.3-1.1.4-2 1.6-2h2.7c2.7 0 4.5-1.6 4.5-4.1 0-3.9-4-6.9-9-6.9z" />
    <Sparkle x={7.5} y={10.5} s={1.7} />
    <circle cx="11" cy="7.4" r="1.1" />
    <circle cx="15.5" cy="8.4" r="1.1" />
  </Icon>
)

export const StarSliders = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4 7h2.4M11.6 7H20" />
    <path d="M4 12h8.4M17.6 12H20" />
    <path d="M4 17h1.4M10.6 17H20" />
    <Sparkle x={9} y={7} s={2.4} />
    <Sparkle x={15} y={12} s={2.4} />
    <Sparkle x={8} y={17} s={2.4} />
  </Icon>
)

export const SpiralBack = (props: IconProps) => (
  <Icon {...props}>
    <path d="M9.5 14.5 4.5 9.5l5-5" />
    <path d="M4.5 9.5h9.5a5.5 5.5 0 1 1 0 11h-2" />
    <Sparkle x={9.8} y={20.5} s={1.6} />
  </Icon>
)

export const RuneHash = (props: IconProps) => (
  <Icon {...props}>
    <path d="M9.5 4 7.5 20M16.5 4l-2 16M4.5 9h15M3.5 15h15" />
  </Icon>
)

/* ---------- Navigation and status ---------- */

export const StarMenu = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4 7h11M4 12h16M4 17h16" />
    <Sparkle x={19.5} y={6.5} s={2.5} />
  </Icon>
)

export const ThreeStars = (props: IconProps) => (
  <Icon {...props}>
    <Sparkle x={4.5} y={12} s={3.2} />
    <Sparkle x={12} y={12} s={3.2} />
    <Sparkle x={19.5} y={12} s={3.2} />
  </Icon>
)

export const FeatherArrowLeft = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4 12h16.5" />
    <path d="M8.5 7.5 4 12l4.5 4.5" />
    <path d="M17.5 12l2.2-2.2M17.5 12l2.2 2.2M15 12l2.2-2.2M15 12l2.2 2.2" />
  </Icon>
)

export const FeatherArrowUp = (props: IconProps) => (
  <Icon {...props}>
    <path d="M12 4v16.5" />
    <path d="M7.5 8.5 12 4l4.5 4.5" />
    <path d="M12 17.5l-2.2 2.2M12 17.5l2.2 2.2M12 15l-2.2 2.2M12 15l2.2 2.2" />
  </Icon>
)

export const FeatherArrowDown = (props: IconProps) => (
  <Icon {...props}>
    <path d="M12 3.5V20" />
    <path d="M7.5 15.5 12 20l4.5-4.5" />
    <path d="M12 6.5 9.8 4.3M12 6.5l2.2-2.2M12 9 9.8 6.8M12 9l2.2-2.2" />
  </Icon>
)

export const VineDown = (props: IconProps) => (
  <Icon {...props}>
    <path d="M5.5 8.5c.6-.4 1.3-.3 1.8.2L12 13.5l4.7-4.8c.5-.5 1.2-.6 1.8-.2" />
  </Icon>
)

export const VineRight = (props: IconProps) => (
  <Icon {...props}>
    <path d="M8.5 5.5c-.4.6-.3 1.3.2 1.8L13.5 12l-4.8 4.7c-.5.5-.6 1.2-.2 1.8" />
  </Icon>
)

export const VineLeft = (props: IconProps) => (
  <Icon {...props}>
    <path d="M15.5 5.5c.4.6.3 1.3-.2 1.8L10.5 12l4.8 4.7c.5.5.6 1.2.2 1.8" />
  </Icon>
)

export const Plus = (props: IconProps) => (
  <Icon {...props}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
)

export const Minus = (props: IconProps) => (
  <Icon {...props}>
    <path d="M5 12h14" />
  </Icon>
)

export const Close = (props: IconProps) => (
  <Icon {...props}>
    <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
  </Icon>
)

export const StarCheck = (props: IconProps) => (
  <Icon {...props}>
    <path d="M4.5 12.5 9 17l8.5-9.5" />
    <Sparkle x={19.5} y={4.5} s={2} />
  </Icon>
)

export const SealCheck = (props: IconProps) => (
  <Icon {...props}>
    <circle cx="12" cy="12.5" r="8.5" />
    <path d="m8.5 12.5 2.5 2.5 4.5-5" />
    <Sparkle x={20.2} y={3.8} s={1.8} />
  </Icon>
)

export const SealX = (props: IconProps) => (
  <Icon {...props}>
    <circle cx="12" cy="12.5" r="8.5" />
    <path d="M9.2 9.7l5.6 5.6M14.8 9.7l-5.6 5.6" />
  </Icon>
)

export const WarningRune = (props: IconProps) => (
  <Icon {...props}>
    <path d="M10.3 4.6 3 17.5a2 2 0 0 0 1.7 3h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0z" />
    <path d="M12 9.5v4" />
    <path d="M12 17h.01" />
  </Icon>
)

export const StarPin = (props: IconProps) => (
  <Icon {...props}>
    <path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11z" />
    <Sparkle x={12} y={10} s={2.6} />
  </Icon>
)

export const StarPinOff = (props: IconProps) => (
  <Icon {...props}>
    <path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11z" />
    <path d="M4 4l16 16" />
  </Icon>
)

/* ---------- Day and night ---------- */

export const Sun = (props: IconProps) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5" />
    <circle cx="5.6" cy="5.6" r="0.9" fill="currentColor" stroke="none" />
    <circle cx="18.4" cy="5.6" r="0.9" fill="currentColor" stroke="none" />
    <circle cx="5.6" cy="18.4" r="0.9" fill="currentColor" stroke="none" />
    <circle cx="18.4" cy="18.4" r="0.9" fill="currentColor" stroke="none" />
  </Icon>
)

export const StarMoon = (props: IconProps) => (
  <Icon {...props}>
    <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
    <Sparkle x={17.5} y={5} s={1.8} />
  </Icon>
)

export const SunAndMoon = (props: IconProps) => (
  <Icon {...props}>
    <circle cx="8" cy="8" r="2.8" />
    <path d="M8 2.5v1.2M8 12.3v1.2M2.5 8h1.2M12.3 8h1.2" />
    <path d="M20.5 16.5a5 5 0 1 1-6-6 4 4 0 0 0 6 6z" />
  </Icon>
)
