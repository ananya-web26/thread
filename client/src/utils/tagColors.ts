export const DEFAULT_TAG_COLOR = "#8a9a96";

const TAG_COLORS: Record<string, string> = {
  learning: "#7ee0b5",
  backend: "#7aa8f0",
  decisions: "#f2b872",
  debugging: "#f08a8a",
  ideas: "#b8a4f5",
  setup: DEFAULT_TAG_COLOR,
  test: DEFAULT_TAG_COLOR,
};

export function getTagColor(tag: string): string {
  return TAG_COLORS[tag.trim().toLowerCase()] ?? DEFAULT_TAG_COLOR;
}
