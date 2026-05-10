import { useState, useCallback } from "react";
import { useEmbeddingData } from "./hooks/useEmbeddingData";
import { Scene } from "./components/Scene";
import { Controls } from "./components/Controls";
import { Tooltip } from "./components/Tooltip";
import { CATEGORIES } from "./constants";
import type { WordPoint } from "./types";

export default function App() {
  const { data, loading, error } = useEmbeddingData();
  const [visibleCategories, setVisibleCategories] = useState<Set<string>>(new Set(CATEGORIES));
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredWord, setHoveredWord] = useState<WordPoint | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const filteredData = data.filter((pt) => visibleCategories.has(pt.category));

  const handleToggleCategory = useCallback((cat: string) => {
    setVisibleCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }, []);

  const handleHover = useCallback((word: WordPoint | null, x: number, y: number) => {
    setHoveredWord(word);
    if (word) setTooltipPos({ x, y });
  }, []);

  if (error) {
    return (
      <div style={{ color: "#FF6B6B", padding: 40, fontFamily: "monospace", background: "#080810", minHeight: "100vh" }}>
        <h2>Error loading data.json</h2>
        <p>{error}</p>
        <p>Run <code>uv run python reduce.py</code> in the backend/ directory first.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ color: "#fff", padding: 40, fontFamily: "monospace", background: "#080810", minHeight: "100vh" }}>
        Loading embeddings...
      </div>
    );
  }

  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden" }}>
      <Scene
        data={filteredData}
        searchQuery={searchQuery}
        selectedWord={selectedWord}
        onHover={handleHover}
        onSelect={setSelectedWord}
      />
      <Controls
        visibleCategories={visibleCategories}
        onToggleCategory={handleToggleCategory}
        onShowAll={() => setVisibleCategories(new Set(CATEGORIES))}
        onHideAll={() => setVisibleCategories(new Set())}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        totalVisible={filteredData.length}
        totalPoints={data.length}
      />
      <Tooltip word={hoveredWord} position={tooltipPos} />
      {selectedWord && (
        <div
          style={{
            position: "fixed",
            bottom: 20,
            left: "50%",
            transform: "translateX(-50%)",
            background: "rgba(10,10,20,0.88)",
            border: "1px solid rgba(255,255,255,0.2)",
            borderRadius: 8,
            padding: "8px 16px",
            color: "#fff",
            fontFamily: "system-ui, sans-serif",
            fontSize: 14,
            zIndex: 100,
            pointerEvents: "none",
          }}
        >
          Selected: <strong>{selectedWord}</strong>
          <span style={{ marginLeft: 8, fontSize: 11, color: "rgba(255,255,255,0.5)" }}>click again to deselect</span>
        </div>
      )}
    </div>
  );
}
