import { SceneView } from './Scene';
import { ScriptPanel } from './ScriptPanel';
import { useStore } from './store';
import { Scene } from './schema';

export default function App() {
  const scene = useStore((s) => s.scene);
  const setScene = useStore((s) => s.setScene);

  function save() {
    const blob = new Blob([JSON.stringify(scene, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'furniture.json';
    a.click();
  }

  function load(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    f.text().then((t) => {
      try { setScene(Scene.parse(JSON.parse(t))); }
      catch (err: any) { alert('Invalid file: ' + err.message); }
    });
  }

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'system-ui' }}>
      <aside style={{ width: 420, borderRight: '1px solid #ddd', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: 12, borderBottom: '1px solid #ddd', display: 'flex', gap: 8 }}>
          <strong style={{ flex: 1 }}>Furniture Studio</strong>
          <button onClick={save}>Save</button>
          <label style={{ cursor: 'pointer', padding: '1px 8px', border: '1px solid #999', borderRadius: 4 }}>
            Load <input type="file" accept=".json" hidden onChange={load} />
          </label>
        </div>
        <div style={{ flex: 1, overflow: 'auto' }}>
          <ScriptPanel />
        </div>
      </aside>
      <main style={{ flex: 1 }}><SceneView /></main>
    </div>
  );
}
