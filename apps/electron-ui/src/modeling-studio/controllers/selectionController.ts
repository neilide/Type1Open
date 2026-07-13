export function resolveSelectedLabel(mode: "part" | "assembly", nodeId: string | null): string {
  if (!nodeId) {
    return mode === "assembly" ? "No mate/component selected" : "No feature selected";
  }
  return `Selected: ${nodeId}`;
}
