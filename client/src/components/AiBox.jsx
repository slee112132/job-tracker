// client/src/components/AiBox.jsx
import { useState } from 'react';
import { api } from '../lib/api';

export default function AiBox() {
  const [prompt, setPrompt] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setErr('');
    setAnswer('');
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.post('/ai/chat', { prompt });
      setAnswer(data.text || '(no answer)');
    }
     catch (e) {
      console.error('AI request failed:', e);
      setErr(e?.response?.data?.error || e.message || 'Request failed');
    }
     finally {
      setLoading(false);
    }
  }

  return (
    <div className="border rounded p-4 space-y-3">
      <h2 className="text-lg font-semibold">Ask AI</h2>
      <form onSubmit={onSubmit} className="flex gap-2">
        <input
          className="border rounded p-2 flex-1"
          placeholder="Ask something…"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
        <button
          className="bg-black text-white rounded px-4 py-2 disabled:opacity-50"
          disabled={loading || !prompt.trim()}
        >
          {loading ? 'Thinking…' : 'Ask'}
        </button>
      </form>
      {err && <p className="text-red-600 text-sm">{err}</p>}
      {answer && (
        <pre className="whitespace-pre-wrap text-sm bg-gray-50 p-3 rounded border">
          {answer}
        </pre>
      )}
    </div>
  );
}
