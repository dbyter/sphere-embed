import type { WordPoint } from "../types";
import { CATEGORY_COLORS } from "../constants";

interface TooltipProps {
  word: WordPoint | null;
  position: { x: number; y: number };
}

export function Tooltip({ word, position }: TooltipProps) {
  if (!word) return null;

  const color = CATEGORY_COLORS[word.category] ?? "#ffffff";

  return (
    <div
      style={{
        position: "fixed",
        left: position.x + 12,
        top: position.y - 8,
        pointerEvents: "none",
        zIndex: 200,
        background: "rgba(10,10,20,0.88)",
        border: `1px solid ${color}`,
        borderRadius: 6,
        padding: "6px 10px",
        color: "#fff",
        fontSize: 13,
        backdropFilter: "blur(4px)",
        maxWidth: 200,
      }}
    >
      <div style={{ fontWeight: 600 }}>{word.word}</div>
      <div style={{ color, fontSize: 11, marginTop: 2, textTransform: "uppercase", letterSpacing: 1 }}>
        {word.category}
      </div>
    </div>
  );
}
