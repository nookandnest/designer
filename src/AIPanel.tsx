import { useState } from 'react';
import { useStore } from './store';
import { Scene } from './schema';

const SYSTEM_PROMPT = `You are a furniture design assistant. Respond with ONLY a JSON object — no markdown, no prose.

Schema:
{
  "version": 1,
  "unit": "mm",
  "materials": { "<id>": { "color": "#rrggbb", "roughness": 0-1 } },
  "parts": [{
    "id": "<unique>",
    "type": "box" | "sqTube" | "roundTube" | "panel",
    "profile": "<WxH for box> | <WxH for sqTube> | <OD for roundTube> | <thickness for panel>",
    "mat": "<material id>",
    "len": <number>,
    "pos": [x, y, z],
    "rot": [rx, ry, rz]
  }],
  "joints": [{ "id": "<unique>", "a": "partId:start|end", "b": "partId:start|end", "type": "fixed" }]
}

Rules:
- Units: millimeters. Angles: degrees (XYZ Euler).
- Part length runs along local Z axis; pos/rot place it in world space.
- Use realistic furniture dimensions (a chair seat ≈ 450mm high, etc.).
- Under 50 parts total.
- Unique, descriptive ids (leg1, top, door_left).
- Output ONLY the JSON object.

Example — simple table with MS tube legs and plywood top:
{"version":1,"unit":"mm","materials":{"ms":{"color":"#888888","roughness":0.6},"ply":{"color":"#c8a165","roughness":0.85}},"parts":[{"id":"leg1","type":"sqTube","profile":"40x40","mat":"ms","len":700,"pos":[0,350,0],"rot":[90,0,0]},{"id":"leg2","type":"sqTube","profile":"40x40","mat":"ms","len":700,"pos":[800,350,0],"rot":[90,0,0]},{"id":"leg3","type":"sqTube","profile":"40x40","mat":"ms","len":700,"pos":[0,350,500],"rot":[90,0,0]},{"id":"leg4","type":"sqTube","profile":"40x40","mat":"ms","len":700,"pos":[800,350,500],"rot":[90,0,0]},{"id":"top","type":"panel","profile":"18","mat":"ply","len":800,"pos":[400,720,250],"rot":[0,90,0]}],"joints":[]}`;

export function AIPanel() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const setScene = useStore((s) => s.setScene);

  async function generate() {
    setError(''); setLoading(true);
    try {
      const key = localStorage.getItem('ai_key');
      if (!key) throw new Error('Add your API key under "API settings" below.');
      const base = localStorage.getItem('ai_base') || 'https://api.openai.com/v1';
      const model = localStorage.getItem('ai_model') || 'gpt-4o-mini';

      const res = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: prompt },
          ],
          temperature: 0.3,
          response_format: { type: 'json_object' },
        }),
      });
      if (!res.ok) throw new Error(`API ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const data = await res.json();
      const content = data.choices?.[0]?.message?.content;
      if (!content) throw new Error('Empty response');
      setScene(Scene.parse(JSON.parse(content)));
    } catch (e: any) {
      setError(e?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="e.g. a 800x500x750 table with 40x40 MS tube legs and 18mm plywood top"
        rows={6}
      />
      <button onClick={generate} disabled={loading}>
        {loading ? 'Generating…' : 'Generate'}
      </button>
      {error && <div style={{ color: 'crimson', fontSize: 12 }}>{error}</div>}
      <details>
        <summary style={{ cursor: 'pointer', fontSize: 13 }}>API settings</summary>
        <input placeholder="API key" style={{ width: '100%', marginTop: 4 }}
          onChange={(e) => localStorage.setItem('ai_key', e.target.value.trim())} />
        <input placeholder="Base URL (default https://api.openai.com/v1)" style={{ width: '100%', marginTop: 4 }}
          onChange={(e) => localStorage.setItem('ai_base', e.target.value.trim())} />
        <input placeholder="Model (default gpt-4o-mini)" style={{ width: '100%', marginTop: 4 }}
          onChange={(e) => localStorage.setItem('ai_model', e.target.value.trim())} />
      </details>
    </div>
  );
}
