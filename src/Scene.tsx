import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import { useStore } from './store';
import { Part } from './schema';

function PartMesh({ part }: { part: Part }) {
  const color = useStore((s) => s.scene.materials[part.mat]?.color ?? '#888');
  const roughness = useStore((s) => s.scene.materials[part.mat]?.roughness ?? 0.7);
  const rot = part.rot.map((d) => (d * Math.PI) / 180) as [number, number, number];

  if (part.type === 'roundTube') {
    const od = parseFloat(part.profile) || 40;
    return (
      <mesh position={part.pos} rotation={rot}>
        <cylinderGeometry args={[od / 2, od / 2, part.len, 16]} />
        <meshStandardMaterial color={color} roughness={roughness} />
      </mesh>
    );
  }

  let w = 40, h = 40, d = part.len;
  if (part.type === 'sqTube') {
    const [pw, ph] = part.profile.split('x').map(Number);
    w = pw || 40; h = ph || 40;
  } else if (part.type === 'panel') {
    w = 500; h = parseFloat(part.profile) || 18;
  } else if (part.type === 'box') {
    const [pw, pd] = part.profile.split('x').map(Number);
    w = pw || 500; h = 400; d = pd || 400;
  }

  return (
    <mesh position={part.pos} rotation={rot}>
      <boxGeometry args={[w, h, d]} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  );
}

export function SceneView() {
  const scene = useStore((s) => s.scene);
  return (
    <Canvas camera={{ position: [1500, 1200, 1500], fov: 50 }}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[1200, 2000, 1000]} intensity={1.3} />
      <Grid args={[6000, 6000]} cellSize={100} sectionColor="#666" fadeDistance={4000} />
      {scene.parts.map((p) => <PartMesh key={p.id} part={p} />)}
      <OrbitControls makeDefault />
    </Canvas>
  );
}
