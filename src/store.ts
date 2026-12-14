import { create } from 'zustand';
import { Scene } from './schema';

const empty: Scene = {
  version: 1, unit: 'mm',
  materials: { ms: { color: '#888888', roughness: 0.6 } },
  parts: [], joints: [],
};

type State = { scene: Scene; setScene: (s: Scene) => void };

export const useStore = create<State>((set) => ({
  scene: empty,
  setScene: (s) => set({ scene: s }),
}));
