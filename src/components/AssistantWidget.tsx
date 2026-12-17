import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../context/useLanguage';
import { sendAssistantMessage } from '../config/api';
import { businessConfig } from '../config/business';
import { Bot, X, Send, Trash2, MessageSquare } from 'lucide-react';

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
  sources?: string[];
}

const SESSION_KEY = 'deore_tractor_assistant_sid';

export const AssistantWidget: React.FC = () => {
  const { language, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [langOverride, setLangOverride] = useState<'mr' | 'en' | 'hinglish' | null>(null);
  const chatLang = langOverride || language;
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const displayedMessages: ChatMsg[] =
    messages.length > 0 ? messages : [{ role: 'assistant', text: t.assistant.greeting }];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const getSessionId = () => {
    try {
      let sid = localStorage.getItem(SESSION_KEY);
      if (!sid) {
        sid = `dt_${Math.random().toString(36).slice(2, 12)}`;
        localStorage.setItem(SESSION_KEY, sid);
      }
      return sid;
    } catch {
      return undefined;
    }
  };

  const handleSend = async (text: string) => {
    const cleaned = text.trim();
    if (!cleaned || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: cleaned }]);
    setInput('');
    setLoading(true);

    try {
      const res = await sendAssistantMessage({
        message: cleaned,
        session_id: getSessionId(),
        language: chatLang,
      });
      if (res.session_id) {
        try {
          localStorage.setItem(SESSION_KEY, res.session_id);
        } catch {
          // ignore
        }
      }
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res.reply, sources: res.sources },
      ]);
    } catch {
      const fallback =
        language === 'mr'
          ? `क्षमस्व, सहायक सर्व्हरशी संपर्क होऊ शकला नाही. कृपया थेट ${businessConfig.phone.display} वर कॉल करा किंवा खालील सेवा विनंती फॉर्म भरा.`
          : `Unable to reach the assistant right now. Please call ${businessConfig.phone.display} or use the Service Inquiry Form on the page.`;
      setMessages((prev) => [...prev, { role: 'assistant', text: fallback }]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
    setMessages([]);
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-agri-900 hover:bg-agri-800 text-white font-bold text-xs sm:text-sm shadow-xl border border-amberGold-400/50 transition-all tap-target"
          aria-label={t.assistant.launcher}
        >
          <MessageSquare className="w-4 h-4 text-amberGold-400" />
          <span>{t.assistant.launcher}</span>
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-label={t.assistant.title}
          className="fixed bottom-16 right-3 left-3 sm:left-auto sm:bottom-6 sm:right-6 z-50 sm:w-[390px] h-[min(560px,calc(100vh-96px))] bg-white border border-agri-300 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-fadeIn"
        >
          <header className="bg-agri-900 text-white px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-amberGold-400 text-agri-950 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold truncate">{t.assistant.title}</h3>
                <p className="text-[11px] text-agri-200 truncate">{t.assistant.subtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleClear}
                className="p-1.5 rounded-lg hover:bg-agri-800 text-agri-200 hover:text-white"
                title={t.assistant.clear}
                aria-label={t.assistant.clear}
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg hover:bg-agri-800 text-agri-200 hover:text-white"
                aria-label="Close assistant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Language Selector */}
          <div className="px-3 py-2 bg-agri-50 border-b border-agri-200 flex items-center gap-1.5">
            {(['mr', 'en', 'hinglish'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLangOverride(code)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                  chatLang === code
                    ? 'bg-agri-800 text-white border-agri-800'
                    : 'bg-white text-agri-900 border-agri-300'
                }`}
              >
                {code === 'mr' ? 'मराठी' : code === 'en' ? 'English' : 'Hinglish'}
              </button>
            ))}
          </div>

          <div className="px-3 py-2 bg-amberGold-50 border-b border-amberGold-200 text-[11px] font-semibold text-amberGold-900">
            {t.assistant.disclaimer}
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-cream-50" aria-live="polite">
            {displayedMessages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[88%] rounded-xl px-3 py-2 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                  m.role === 'user'
                    ? 'ml-auto bg-agri-800 text-white'
                    : 'mr-auto bg-white text-agri-950 border border-agri-200'
                }`}
              >
                {m.text}
                {m.sources && m.sources.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {m.sources.map((s) => (
                      <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-agri-50 border border-agri-200 text-agri-800">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="text-xs text-agri-700 italic px-1">{t.assistant.typing}</div>
            )}
          </div>

          <div className="px-3 py-2 bg-white border-t border-agri-200 flex flex-wrap gap-1.5">
            {t.assistant.chips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => handleSend(chip.msg)}
                className="px-2.5 py-1 rounded-full bg-cream-100 hover:bg-agri-100 border border-agri-200 text-[11px] font-semibold text-agri-900"
              >
                {chip.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="p-2.5 bg-white border-t border-agri-200 flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.assistant.placeholder}
              maxLength={800}
              className="flex-1 px-3 py-2 rounded-xl border border-agri-300 text-xs sm:text-sm text-agri-950 focus:outline-none focus:ring-2 focus:ring-agri-600"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-3.5 py-2 rounded-xl bg-agri-800 hover:bg-agri-900 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{t.assistant.send}</span>
            </button>
          </form>
        </section>
      )}
    </>
  );
};
