export function WireframeSphere() {
  return (
    <mesh>
      <sphereGeometry args={[1, 36, 36]} />
      <meshBasicMaterial wireframe transparent opacity={0.06} color="#ffffff" />
    </mesh>
  );
}
