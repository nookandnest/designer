import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, TransformControls } from '@react-three/drei';
import { useRef } from 'react';
import * as THREE from 'three';
import { useStore } from './store';
import { Part } from './schema';

function PartMesh({ part }: { part: Part }) {
  const color = useStore((s) => s.scene.materials[part.mat]?.color ?? '#888');
  const roughness = useStore((s) => s.scene.materials[part.mat]?.roughness ?? 0.7);
  const selectedId = useStore((s) => s.selectedId);
  const setSelectedId = useStore((s) => s.setSelectedId);

  const rot = part.rot.map((d) => (d * Math.PI) / 180) as [number, number, number];
  const isSelected = selectedId === part.id;

  let geometry: JSX.Element;
  if (part.type === 'roundTube') {
    const od = parseFloat(part.profile) || 40;
    geometry = <cylinderGeometry args={[od / 2, od / 2, part.len, 16]} />;
  } else {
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
    geometry = <boxGeometry args={[w, h, d]} />;
  }

  return (
    <mesh
      position={part.pos}
      rotation={rot}
      onClick={(e) => { e.stopPropagation(); setSelectedId(part.id); }}
    >
      {geometry}
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        emissive={isSelected ? '#333' : '#000'}
      />
    </mesh>
  );
}

function SelectedGizmo() {
  const scene = useStore((s) => s.scene);
  const selectedId = useStore((s) => s.selectedId);
  const updatePart = useStore((s) => s.updatePart);
  const ref = useRef<THREE.Mesh>(null);
  const part = scene.parts.find((p) => p.id === selectedId);
  if (!part) return null;

  const rot = part.rot.map((d) => (d * Math.PI) / 180) as [number, number, number];

  return (
    <>
      <TransformControls
        object={ref as any}
        mode="translate"
        onMouseUp={() => {
          const m = ref.current;
          if (!m) return;
          updatePart(part.id, {
            pos: [m.position.x, m.position.y, m.position.z],
          });
        }}
      />
      <mesh ref={ref} position={part.pos} rotation={rot} visible={false}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
    </>
  );
}

export function SceneView() {
  const scene = useStore((s) => s.scene);
  const setSelectedId = useStore((s) => s.setSelectedId);

  return (
    <Canvas
      camera={{ position: [1500, 1200, 1500], fov: 50 }}
      onPointerMissed={() => setSelectedId(null)}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[1200, 2000, 1000]} intensity={1.3} />
      <Grid args={[6000, 6000]} cellSize={100} sectionColor="#666" fadeDistance={4000} />
      {scene.parts.map((p) => <PartMesh key={p.id} part={p} />)}
      <SelectedGizmo />
      <OrbitControls makeDefault />
    </Canvas>
  );
}
