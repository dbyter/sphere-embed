import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { WireframeSphere } from "./WireframeSphere";
import { SpherePoints } from "./SpherePoints";
import type { WordPoint } from "../types";

interface SceneProps {
  data: WordPoint[];
  searchQuery: string;
  selectedWord: string | null;
  onHover: (word: WordPoint | null, x: number, y: number) => void;
  onSelect: (word: string | null) => void;
}

export function Scene({ data, searchQuery, selectedWord, onHover, onSelect }: SceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 2.8], fov: 60 }}
      style={{ width: "100vw", height: "100vh", background: "#080810", display: "block" }}
      gl={{ antialias: true }}
    >
      <ambientLight intensity={0.6} />
      <OrbitControls enableDamping dampingFactor={0.06} rotateSpeed={0.5} zoomSpeed={0.8} />
      <WireframeSphere />
      <SpherePoints
        data={data}
        searchQuery={searchQuery}
        selectedWord={selectedWord}
        onHover={onHover}
        onSelect={onSelect}
      />
    </Canvas>
  );
}
