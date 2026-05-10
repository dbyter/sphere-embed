import { CATEGORIES, CATEGORY_COLORS } from "../constants";

interface ControlsProps {
  visibleCategories: Set<string>;
  onToggleCategory: (category: string) => void;
  onShowAll: () => void;
  onHideAll: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  totalVisible: number;
  totalPoints: number;
}

export function Controls({
  visibleCategories,
  onToggleCategory,
  onShowAll,
  onHideAll,
  searchQuery,
  onSearchChange,
  totalVisible,
  totalPoints,
}: ControlsProps) {
  return (
    <div
      style={{
        position: "fixed",
        top: 16,
        right: 16,
        width: 220,
        background: "rgba(10,10,20,0.82)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 10,
        padding: "14px 14px",
        zIndex: 100,
        backdropFilter: "blur(8px)",
        color: "#fff",
        fontFamily: "system-ui, sans-serif",
        fontSize: 13,
        maxHeight: "calc(100vh - 32px)",
        overflowY: "auto",
      }}
    >
      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10, letterSpacing: 0.5 }}>
        Embedding Explorer
      </div>

      <input
        type="text"
        placeholder="Search words..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        style={{
          width: "100%",
          boxSizing: "border-box",
          background: "rgba(255,255,255,0.08)",
          border: "1px solid rgba(255,255,255,0.2)",
          borderRadius: 5,
          color: "#fff",
          padding: "5px 8px",
          fontSize: 12,
          outline: "none",
          marginBottom: 12,
        }}
      />

      <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
        <button onClick={onShowAll} style={btnStyle}>
          Show all
        </button>
        <button onClick={onHideAll} style={btnStyle}>
          Hide all
        </button>
      </div>

      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", marginBottom: 8 }}>
        {totalVisible} / {totalPoints} visible
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        {CATEGORIES.map((cat) => {
          const active = visibleCategories.has(cat);
          const color = CATEGORY_COLORS[cat];
          return (
            <button
              key={cat}
              onClick={() => onToggleCategory(cat)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                background: active ? "rgba(255,255,255,0.07)" : "transparent",
                border: `1px solid ${active ? color : "rgba(255,255,255,0.1)"}`,
                borderRadius: 5,
                color: active ? "#fff" : "rgba(255,255,255,0.4)",
                padding: "4px 8px",
                cursor: "pointer",
                fontSize: 12,
                textAlign: "left",
                textTransform: "capitalize",
                transition: "all 0.15s",
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: active ? color : "rgba(255,255,255,0.2)",
                  flexShrink: 0,
                }}
              />
              {cat}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  flex: 1,
  background: "rgba(255,255,255,0.07)",
  border: "1px solid rgba(255,255,255,0.15)",
  borderRadius: 5,
  color: "rgba(255,255,255,0.7)",
  padding: "4px 0",
  cursor: "pointer",
  fontSize: 11,
};
