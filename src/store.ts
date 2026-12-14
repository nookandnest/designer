import { create } from 'zustand';
import { Scene } from './schema';

const empty: Scene = {
  version: 1, unit: 'mm',
  materials: { ms: { color: '#888888', roughness: 0.6 } },
  parts: [], joints: [],
};

type State = {
  scene: Scene;
  setScene: (s: Scene) => void;
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  updatePart: (id: string, patch: Partial<Scene['parts'][number]>) => void;
};

export const useStore = create<State>((set) => ({
  scene: empty,
  setScene: (s) => set({ scene: s }),
  selectedId: null,
  setSelectedId: (id) => set({ selectedId: id }),
  updatePart: (id, patch) =>
    set((st) => ({
      scene: {
        ...st.scene,
        parts: st.scene.parts.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      },
    })),
}));
