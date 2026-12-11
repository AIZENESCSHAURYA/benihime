/**
 * The five Benihime engines (master spec decision note, §18, §22).
 * Kanji marks were suggested in the mockups and are not yet confirmed by kai.
 */
export type EngineSlug = "kage" | "guider" | "kyo" | "jarvis" | "nexus";

export type Engine = {
  slug: EngineSlug;
  name: string;
  kanji: string;
  medium: string;
  summary: string;
  /** What the looping preview clip should show (§18). Clips are not produced yet. */
  previewConcept: string;
  /** Main work area of the engine workspace (§22). */
  workArea: string;
  /** Composer output types for this engine (§57). */
  outputs: string[];
  promptPlaceholder: string;
  capabilities: string[];
};

export const ENGINES: Engine[] = [
  {
    slug: "kage",
    name: "Kage Studio",
    kanji: "影",
    medium: "Image and manga",
    summary: "Illustrations, manga pages and panels with style and character control.",
    previewConcept: "Manga panels, illustration development or a scene progressing",
    workArea: "Manga page canvas",
    outputs: ["Image", "Manga page", "Clip"],
    promptPlaceholder: "Describe the panel, page or illustration you want to create…",
    capabilities: [
      "Image and manga creation",
      "Panel and page organization",
      "Visual references and style controls",
      "Editing and review tools",
    ],
  },
  {
    slug: "guider",
    name: "Guider",
    kanji: "導",
    medium: "Story",
    summary: "Plan stories, arcs and scenes, and keep continuity across a saga.",
    previewConcept: "Story nodes connecting and an outline becoming a graph",
    workArea: "Story editor and graph",
    outputs: ["Story outline", "Scene draft", "Character arc"],
    promptPlaceholder: "Describe the story, world or scene you want to plan…",
    capabilities: [
      "Story editor",
      "Story graph and scene relationships",
      "Arc and saga planning",
      "Continuity and relationship tools",
    ],
  },
  {
    slug: "kyo",
    name: "KYO",
    kanji: "響",
    medium: "Anime episodes",
    summary: "Turn storyboards into anime scenes and episodes, shot by shot.",
    previewConcept: "Storyboard-to-episode progression or an anime episode preview",
    workArea: "Episode timeline",
    outputs: ["Episode draft", "Scene", "Shot list"],
    promptPlaceholder: "Describe the episode or scene you want to storyboard…",
    capabilities: [
      "Episode and scene organization",
      "Timeline and shot sequencing",
      "Voice and audio review",
      "Rendering and export status",
    ],
  },
  {
    slug: "jarvis",
    name: "Jarvis",
    kanji: "映",
    medium: "Video",
    summary: "Generate video clips and cut them together on a multi-track timeline.",
    previewConcept: "Clips being generated, cut on a timeline and rendered",
    workArea: "Multi-track timeline",
    outputs: ["Video clip", "Edit", "Render"],
    promptPlaceholder: "Describe the shot or video you want to generate…",
    capabilities: [
      "AI video generation",
      "Manual multi-track editing",
      "AI clips plus manual edits",
      "Audio, subtitles and render status",
    ],
  },
  {
    slug: "nexus",
    name: "Character Nexus",
    kanji: "人",
    medium: "Characters",
    summary: "Design characters, keep them consistent and build sheets and turntables.",
    previewConcept: "3D character turntable, expression changes or reference comparisons",
    workArea: "Character viewport",
    outputs: ["Character sheet", "Expression set", "Turntable"],
    promptPlaceholder: "Describe the character you want to design…",
    capabilities: [
      "Character profiles",
      "Reference images and variations",
      "Character consistency controls",
      "2D and 3D previews",
    ],
  },
];

export function getEngine(slug: string): Engine | undefined {
  return ENGINES.find((engine) => engine.slug === slug);
}
