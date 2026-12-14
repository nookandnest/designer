import { useEffect, useState } from 'react';
import { useStore } from './store';
import { Scene } from './schema';

export function ScriptPanel() {
  const scene = useStore((s) => s.scene);
  const setScene = useStore((s) => s.setScene);
  const [text, setText] = useState(() => JSON.stringify(scene, null, 2));
  const [error, setError] = useState('');

  // When scene changes from mouse edits, refresh the textarea
  useEffect(() => {
    setText(JSON.stringify(scene, null, 2));
  }, [scene]);

  function apply() {
    try {
      const parsed = Scene.parse(JSON.parse(text));
      setScene(parsed);
      setError('');
    } catch (e: any) {
      setError(e.message.split('\n')[0]);
    }
  }

  return (
    <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8, height: '100%' }}>
      <div style={{ fontSize: 13, color: '#666' }}>Scene script (JSON)</div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        style={{
          flex: 1, fontFamily: 'ui-monospace, monospace', fontSize: 12,
          resize: 'none', minHeight: 400,
        }}
      />
      <button onClick={apply}>Apply</button>
      {error && <div style={{ color: 'crimson', fontSize: 12 }}>{error}</div>}
    </div>
  );
}
