import { useRef, useEffect, useMemo, useCallback } from "react";
import { Matrix4, Vector3, InstancedMesh, SphereGeometry, MeshBasicMaterial, Color } from "three";
import type { ThreeEvent } from "@react-three/fiber";
import type { WordPoint } from "../types";
import { CATEGORY_COLORS, CATEGORIES } from "../constants";

interface SpherePointsProps {
  data: WordPoint[];
  searchQuery: string;
  selectedWord: string | null;
  onHover: (word: WordPoint | null, x: number, y: number) => void;
  onSelect: (word: string | null) => void;
}

const BASE_SCALE = 0.013;
const HOVER_SCALE = 0.026;
const SELECTED_SCALE = 0.034;
const POINT_GEO = new SphereGeometry(1, 8, 8);

const _mat = new Matrix4();
const _pos = new Vector3();

export function SpherePoints({ data, searchQuery, selectedWord, onHover, onSelect }: SpherePointsProps) {
  const meshRefs = useRef<Map<string, InstancedMesh>>(new Map());
  const mouseDownPos = useRef<{ x: number; y: number } | null>(null);

  const byCategory = useMemo(() => {
    const map = new Map<string, WordPoint[]>();
    for (const cat of CATEGORIES) map.set(cat, []);
    for (const pt of data) {
      const arr = map.get(pt.category);
      if (arr) arr.push(pt);
    }
    return map;
  }, [data]);

  const getScale = useCallback(
    (word: string) => {
      if (word === selectedWord) return SELECTED_SCALE;
      if (searchQuery && word.toLowerCase().includes(searchQuery.toLowerCase())) return HOVER_SCALE;
      return BASE_SCALE;
    },
    [selectedWord, searchQuery]
  );

  const applyMatrices = useCallback(
    (mesh: InstancedMesh, pts: WordPoint[]) => {
      pts.forEach((pt, i) => {
        const s = getScale(pt.word);
        _pos.set(pt.x, pt.y, pt.z);
        _mat.makeScale(s, s, s);
        _mat.setPosition(_pos);
        mesh.setMatrixAt(i, _mat);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
    [getScale]
  );

  // Re-sync all visible meshes when highlights change
  useEffect(() => {
    for (const [cat, pts] of byCategory) {
      const mesh = meshRefs.current.get(cat);
      if (mesh) applyMatrices(mesh, pts);
    }
  }, [byCategory, applyMatrices]);

  const handlePointerMove = (e: ThreeEvent<PointerEvent>, pts: WordPoint[]) => {
    e.stopPropagation();
    if (e.instanceId == null) return;
    const pt = pts[e.instanceId];
    if (!pt) return;
    onHover(pt, e.nativeEvent.clientX, e.nativeEvent.clientY);
  };

  const handlePointerLeave = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(null, 0, 0);
  };

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    mouseDownPos.current = { x: e.nativeEvent.clientX, y: e.nativeEvent.clientY };
  };

  const handleClick = (e: ThreeEvent<MouseEvent>, pts: WordPoint[]) => {
    e.stopPropagation();
    if (e.instanceId == null) return;
    const down = mouseDownPos.current;
    if (down) {
      const dx = e.nativeEvent.clientX - down.x;
      const dy = e.nativeEvent.clientY - down.y;
      if (Math.sqrt(dx * dx + dy * dy) > 4) return;
    }
    const pt = pts[e.instanceId];
    if (!pt) return;
    onSelect(pt.word === selectedWord ? null : pt.word);
  };

  return (
    <>
      {CATEGORIES.map((cat) => {
        const pts = byCategory.get(cat) ?? [];
        if (pts.length === 0) return null;
        const color = CATEGORY_COLORS[cat] ?? "#ffffff";
        return (
          <instancedMesh
            key={cat}
            ref={(mesh) => {
              if (mesh) {
                meshRefs.current.set(cat, mesh as InstancedMesh);
                // Apply immediately on mount to avoid identity-matrix flash
                applyMatrices(mesh as InstancedMesh, pts);
              } else {
                meshRefs.current.delete(cat);
              }
            }}
            args={[POINT_GEO, new MeshBasicMaterial({ color: new Color(color) }), pts.length]}
            onPointerMove={(e) => handlePointerMove(e, pts)}
            onPointerLeave={handlePointerLeave}
            onPointerDown={handlePointerDown}
            onClick={(e) => handleClick(e, pts)}
          />
        );
      })}
    </>
  );
}
