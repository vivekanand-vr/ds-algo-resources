// One place that maps icon names (stored in data files such as
// lib/content/modules.ts, lib/viz/registry.ts and lib/game.ts) to lucide
// components. Every icon on the site comes from lucide-react; no emoji.

import {
  Award,
  Binary,
  Blocks,
  BookOpen,
  BookText,
  Boxes,
  Brackets,
  Brain,
  CalendarCheck,
  ChartColumnIncreasing,
  CircleCheck,
  Clapperboard,
  Coins,
  Compass,
  Cpu,
  Crosshair,
  Crown,
  Droplet,
  Dumbbell,
  Eraser,
  Eye,
  EyeOff,
  Flag,
  Flame,
  Gamepad2,
  GitBranch,
  GitFork,
  GraduationCap,
  Grid3x3,
  Hammer,
  Home,
  Layers,
  Library,
  Link2,
  Map,
  Medal,
  Moon,
  MoveHorizontal,
  Network,
  Orbit,
  Palette,
  Parentheses,
  Play,
  Puzzle,
  Rabbit,
  Repeat,
  Rocket,
  RotateCw,
  Scan,
  Settings,
  Sigma,
  Sparkles,
  Sprout,
  Swords,
  Target,
  Terminal,
  TreePine,
  Triangle,
  TriangleAlert,
  Trophy,
  TrendingUp,
  Turtle,
  Type,
  Wand,
  Waypoints,
  Zap,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

const ICONS = {
  award: Award,
  binary: Binary,
  blocks: Blocks,
  "book-open": BookOpen,
  "book-text": BookText,
  boxes: Boxes,
  brackets: Brackets,
  brain: Brain,
  "calendar-check": CalendarCheck,
  "chart-column": ChartColumnIncreasing,
  "circle-check": CircleCheck,
  clapperboard: Clapperboard,
  coins: Coins,
  compass: Compass,
  cpu: Cpu,
  crosshair: Crosshair,
  crown: Crown,
  droplet: Droplet,
  dumbbell: Dumbbell,
  eraser: Eraser,
  eye: Eye,
  "eye-off": EyeOff,
  flag: Flag,
  flame: Flame,
  gamepad: Gamepad2,
  "git-branch": GitBranch,
  "git-fork": GitFork,
  "graduation-cap": GraduationCap,
  grid: Grid3x3,
  hammer: Hammer,
  home: Home,
  layers: Layers,
  library: Library,
  link: Link2,
  map: Map,
  medal: Medal,
  moon: Moon,
  "move-horizontal": MoveHorizontal,
  network: Network,
  orbit: Orbit,
  palette: Palette,
  parentheses: Parentheses,
  play: Play,
  puzzle: Puzzle,
  rabbit: Rabbit,
  repeat: Repeat,
  rocket: Rocket,
  "rotate-cw": RotateCw,
  scan: Scan,
  settings: Settings,
  sigma: Sigma,
  sparkles: Sparkles,
  sprout: Sprout,
  swords: Swords,
  target: Target,
  terminal: Terminal,
  tree: TreePine,
  triangle: Triangle,
  warning: TriangleAlert,
  trophy: Trophy,
  "trending-up": TrendingUp,
  turtle: Turtle,
  type: Type,
  wand: Wand,
  waypoints: Waypoints,
  zap: Zap,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const Component = ICONS[name as IconName] ?? Puzzle;
  return <Component aria-hidden {...props} />;
}

/**
 * A neon icon tile: the replacement for the big emoji that used to sit on
 * cards and headers. `color` tints the border, glow and icon.
 */
export function IconTile({
  name,
  color = "var(--accent)",
  size = 44,
  className = "",
}: {
  name: string;
  color?: string;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={`icon-tile relative inline-grid shrink-0 place-items-center ${className}`}
      style={{ width: size, height: size, ["--tile" as string]: color }}
    >
      <Icon name={name} size={Math.round(size * 0.5)} strokeWidth={1.75} />
    </span>
  );
}
