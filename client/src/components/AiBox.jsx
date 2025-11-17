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
    <div className="space-y-4">
      <form onSubmit={onSubmit} className="flex gap-3">
        <input
          type="text"
          className="flex-1"
          placeholder="💬 Ask for help with resumes, interviews, offers, and more…"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
        <button
          type="submit"
          className="btn-primary whitespace-nowrap"
          disabled={loading || !prompt.trim()}
        >
          {loading ? '⏳ Thinking…' : '✨ Ask'}
        </button>
      </form>
      
      {err && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
          <p className="text-red-700 text-sm font-medium">{err}</p>
        </div>
      )}
      
      {answer && (
        <div className="p-5 bg-gradient-to-br from-slate-50 to-primary-50/30 rounded-xl border border-slate-200/50 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xl">🤖</span>
            <span className="text-sm font-semibold text-slate-700">AI Response</span>
          </div>
          <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed font-medium">
            {answer}
          </pre>
        </div>
      )}
    </div>
  );
}