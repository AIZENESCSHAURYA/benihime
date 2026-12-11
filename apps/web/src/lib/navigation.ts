import {
  CalendarClock,
  Clock,
  Coins,
  Compass,
  CreditCard,
  FolderKanban,
  Home,
  Library,
  type LucideIcon,
  Newspaper,
  Settings,
  ShoppingBag,
  Sparkles,
  Tv,
  User,
  Users,
  Workflow,
} from "lucide-react";
import { ENGINES } from "./engines";

/**
 * Sidebar structure. Follows the light sidebar as drawn (master spec §68); §16 is the
 * longer-term target. `ready` marks areas built so far; the rest render a roadmap page.
 */
export type NavItem = {
  label: string;
  href: string;
  icon?: LucideIcon;
  kanji?: string;
  ready?: boolean;
  /** Which delivery phase builds it (pt7 review §6). Shown on roadmap pages. */
  phase?: string;
  description?: string;
};

export type NavGroup = { label: string; items: NavItem[] };

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "General",
    items: [
      { label: "Home", href: "/", icon: Home, ready: true },
      {
        label: "Projects",
        href: "/projects",
        icon: FolderKanban,
        phase: "Phase 1",
        description: "Production studios that hold a story, its characters, scenes, assets and episodes.",
      },
      {
        label: "Recent",
        href: "/recent",
        icon: Clock,
        phase: "Phase 1",
        description: "Your latest creations and the work you touched most recently.",
      },
      {
        label: "Scheduled",
        href: "/scheduled",
        icon: CalendarClock,
        phase: "Phase 1",
        description: "Running and scheduled generations, with real queue status.",
      },
      {
        label: "Asset Library",
        href: "/assets",
        icon: Library,
        phase: "Phase 1",
        description: "Shared characters, references, styles and media across projects.",
      },
      {
        label: "Community",
        href: "/community",
        icon: Compass,
        phase: "Phase 5",
        description: "Discover work, follow creators, collections, threads and reviews.",
      },
      {
        label: "Team",
        href: "/team",
        icon: Users,
        phase: "Later",
        description: "Members, roles and project access for your team.",
      },
    ],
  },
  {
    label: "Creation Suite",
    items: [
      ...ENGINES.map((engine) => ({
        label: engine.name,
        href: `/engines/${engine.slug}`,
        kanji: engine.kanji,
        ready: true,
      })),
      {
        label: "Build",
        href: "/build",
        icon: Workflow,
        phase: "Later",
        description: "A node-based workflow editor that chains engines into automated pipelines.",
      },
    ],
  },
  {
    label: "Ecosystem",
    items: [
      {
        label: "Benihime Stream",
        href: "/stream",
        icon: Tv,
        phase: "Later",
        description: "Watch and share finished anime, video and episodes.",
      },
      {
        label: "Benihime Store",
        href: "/store",
        icon: ShoppingBag,
        phase: "Later",
        description: "A marketplace for creative assets and finished work.",
      },
      {
        label: "Publishing House",
        href: "/publishing",
        icon: Newspaper,
        phase: "Later",
        description: "Publish manga, stories and series.",
      },
    ],
  },
  {
    label: "Account",
    items: [
      {
        label: "Subscription",
        href: "/subscription",
        icon: CreditCard,
        phase: "Later",
        description: "Normal, Artist and Industry plans. Prices are not set yet.",
      },
      {
        label: "Credits and usage",
        href: "/usage",
        icon: Coins,
        phase: "Later",
        description: "Real usage from the credit ledger, per engine and per project.",
      },
      {
        label: "Profile",
        href: "/profile",
        icon: User,
        phase: "Phase 1",
        description: "Your creator profile.",
      },
      {
        label: "Settings",
        href: "/settings",
        icon: Settings,
        phase: "Phase 1",
        description: "Account, security and preferences.",
      },
    ],
  },
];

export const FOOTER_LINKS: NavItem[] = [
  { label: "About", href: "/about", phase: "Later", description: "The story and team behind Benihime." },
  {
    label: "What's new",
    href: "/novelty",
    phase: "Later",
    description: "What makes Benihime different, the journey so far and what's new.",
  },
  { label: "Reference", href: "/reference", phase: "Later", description: "Reference library and guides." },
  { label: "Design system", href: "/design-system", icon: Sparkles, ready: true },
];

/** Every nav destination that is not built yet; each gets a roadmap page. */
export const ROADMAP_ITEMS: NavItem[] = [...NAV_GROUPS.flatMap((g) => g.items), ...FOOTER_LINKS].filter(
  (item) => !item.ready,
);

