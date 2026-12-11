import { useEffect, useRef, useState } from 'react';
import api from '../services/api.js';

export default function PortfolioChat() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const transcript = useRef(null);

  useEffect(() => {
    const log = transcript.current;
    if (open && log) log.scrollTop = log.scrollHeight;
  }, [messages, open]);

  async function submit(event) {
    event.preventDefault();
    const content = question.trim();
    if (!content || pending) return;
    const next = [...messages, { role: 'user', content }];
    setPending(true);
    setError('');
    try {
      const { data } = await api.post('/portfolio-chat', { messages: next.slice(-7) });
      setMessages([...next, { role: 'assistant', content: data.answer }]);
      setQuestion('');
    } catch (err) {
      setError(err.status === 429 || err.status === 503 ? err.message : 'Could not send your question. Please try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <aside className="portfolio-chat" aria-label="Portfolio assistant">
      <button
        className="portfolio-chat__launcher"
        type="button"
        aria-label={open ? 'Close chat' : 'Ask about Hibru'}
        aria-expanded={open}
        aria-controls="portfolio-chat-panel"
        title={open ? 'Close chat' : 'Ask about Hibru'}
        onClick={() => setOpen(!open)}
      >
        <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          {open ? (
            <path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          ) : (
            <path d="M11 3c.9 4.1 2.9 6.1 7 7-4.1.9-6.1 2.9-7 7-.9-4.1-2.9-6.1-7-7 4.1-.9 6.1-2.9 7-7Zm8 11c.4 1.8 1.2 2.6 3 3-1.8.4-2.6 1.2-3 3-.4-1.8-1.2-2.6-3-3 1.8-.4 2.6-1.2 3-3Z" fill="currentColor" />
          )}
        </svg>
      </button>
      <div className="portfolio-chat__panel" id="portfolio-chat-panel" hidden={!open}>
        <h2>Ask about Hibru</h2>
        <div className="portfolio-chat__messages" ref={transcript} role="log" aria-label="Conversation">
          <p>Ask about Hibru’s projects, skills, education, or awards.</p>
          {messages.map(({ role, content }, index) => (
            <p key={index}><strong>{role === 'user' ? 'You' : 'Assistant'}</strong>{content}</p>
          ))}
        </div>
        {pending && <p role="status">Preparing an answer…</p>}
        {error && <p role="alert">{error}</p>}
        <form onSubmit={submit}>
          <input aria-label="Your question" placeholder="Ask a question" maxLength={600} value={question} onChange={(event) => setQuestion(event.target.value)} readOnly={pending} />
          <button className="button button--primary" disabled={pending || !question.trim()}>Send</button>
        </form>
      </div>
    </aside>
  );
}
