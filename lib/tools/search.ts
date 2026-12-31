import type { ToolLink } from './registry';

/** Tools that contain every word typed, best matches first. */
export function searchTools(tools: ToolLink[], query: string): ToolLink[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return tools;
  return tools
    .map((tool) => {
      const name = tool.name.toLowerCase();
      const rest = `${tool.keywords} ${tool.category} ${tool.description}`.toLowerCase();
      let score = 0;
      for (const word of words) {
        if (name.startsWith(word)) score += 4;
        else if (name.includes(word)) score += 3;
        else if (rest.includes(word)) score += 1;
        else return { tool, score: 0 };
      }
      return { tool, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ tool }) => tool);
}
