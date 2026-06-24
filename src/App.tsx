import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, AlertCircle, BookOpen, Users, Target, Award, ChevronDown, MessageSquare } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

type AgentId =
  | 'sotuv-muammolari'
  | 'sotuv-professori'
  | 'mahsulot-eksperti'
  | 'mijoz-tahlilchisi'
  | 'trening-murabbiyi'
  | 'lider-murabbiyi'
  | 'mijoz-simulyatori'
  | 'universal-ai';

interface Agent {
  id: AgentId;
  label: string;
  description: string;
  icon: React.ReactNode;
}

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const AGENTS: Agent[] = [
  {
    id: 'sotuv-muammolari',
    label: 'Sotuv Muammolari',
    description: "Rad javoblari va e'tirozlarni yengish",
    icon: <Target size={18} />,
  },
  {
    id: 'sotuv-professori',
    label: 'Sotuv Professori',
    description: 'SPIN texnikasi va bitim yopish',
    icon: <Award size={18} />,
  },
  {
    id: 'mahsulot-eksperti',
    label: 'Mahsulot Eksperti',
    description: "Doctor Ali mahsulotlari haqida to'liq ma'lumot",
    icon: <BookOpen size={18} />,
  },
  {
    id: 'mijoz-tahlilchisi',
    label: 'Mijoz Tahlilchisi',
    description: '7 bosqichli professional tahlil',
    icon: <Users size={18} />,
  },
  {
    id: 'trening-murabbiyi',
    label: 'Trening Murabbiyi',
    description: "Sertifikatsiya va o'quv mashg'ulotlari",
    icon: <BookOpen size={18} />,
  },
  {
    id: 'lider-murabbiyi',
    label: 'Lider Murabbiyi',
    description: 'Liderlik va jamoa boshqaruvi',
    icon: <Award size={18} />,
  },
  {
    id: 'mijoz-simulyatori',
    label: 'Mijoz Simulyatori',
    description: "Haqiqiy xaridor bilan amaliy mashq",
    icon: <MessageSquare size={18} />,
  },
  {
    id: 'universal-ai',
    label: 'Universal AI',
    description: 'Har qanday savol uchun',
    icon: <Bot size={18} />,
  },
];

// ─── Components ───────────────────────────────────────────────────────────────

function AgentSelector({
  selected,
  onSelect,
}: {
  selected: Agent;
  onSelect: (agent: Agent) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
      >
        <span className="text-emerald-400">{selected.icon}</span>
        <span>{selected.label}</span>
        <ChevronDown
          size={14}
          className={`ml-1 text-white/50 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-white/10 bg-gray-900 shadow-2xl">
          {AGENTS.map((agent) => (
            <button
              key={agent.id}
              onClick={() => {
                onSelect(agent);
                setOpen(false);
              }}
              className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-white/5 ${
                selected.id === agent.id ? 'bg-emerald-500/10' : ''
              }`}
            >
              <span
                className={`mt-0.5 ${selected.id === agent.id ? 'text-emerald-400' : 'text-white/40'}`}
              >
                {agent.icon}
              </span>
              <div>
                <p
                  className={`text-sm font-medium ${
                    selected.id === agent.id ? 'text-emerald-400' : 'text-white'
                  }`}
                >
                  {agent.label}
                </p>
                <p className="text-xs text-white/40">{agent.description}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ChatBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isUser ? 'bg-emerald-500' : 'bg-white/10'
        }`}
      >
        {isUser ? <User size={15} className="text-white" /> : <Bot size={15} className="text-white" />}
      </div>
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
          isUser
            ? 'rounded-tr-sm bg-emerald-600 text-white'
            : 'rounded-tl-sm bg-white/8 text-white/90'
        }`}
      >
        {message.text}
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [selectedAgent, setSelectedAgent] = useState<Agent>(AGENTS[0]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  // Reset chat when agent changes
  function handleAgentSelect(agent: Agent) {
    setSelectedAgent(agent);
    setMessages([]);
    setError(null);
  }

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: Message = { role: 'user', text };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/chat/professor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, text: m.text })),
          agentId: selectedAgent.id,
        }),
      });

      if (!res.ok) {
        throw new Error(`Server xatosi: ${res.status}`);
      }

      const data = await res.json();
      const reply = data.text || "Javob olinmadi. Iltimos, qayta urinib ko'ring.";
      setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
    } catch (err: any) {
      setError(err.message || "Tarmoq xatosi yuz berdi.");
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  const isEmpty = messages.length === 0;

  return (
    <div className="flex h-screen flex-col bg-gray-950 text-white">
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between border-b border-white/8 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500">
            <Bot size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-base font-semibold leading-tight">Doctor Ali AI</h1>
            <p className="text-xs text-white/40">Operatorlar Akademiyasi</p>
          </div>
        </div>
        <AgentSelector selected={selectedAgent} onSelect={handleAgentSelect} />
      </header>

      {/* Chat area */}
      <main className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8">
          {isEmpty ? (
            <div className="flex h-full flex-col items-center justify-center gap-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15">
                <span className="text-emerald-400">{selectedAgent.icon}</span>
              </div>
              <div>
                <h2 className="text-xl font-semibold">{selectedAgent.label}</h2>
                <p className="mt-1 text-sm text-white/40">{selectedAgent.description}</p>
              </div>
              <div className="grid max-w-lg grid-cols-1 gap-2 sm:grid-cols-2">
                {getStarterPrompts(selectedAgent.id).map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => {
                      setInput(prompt);
                      textareaRef.current?.focus();
                    }}
                    className="rounded-xl border border-white/8 bg-white/4 px-4 py-3 text-left text-sm text-white/70 transition hover:border-emerald-500/30 hover:bg-white/8 hover:text-white"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto flex max-w-2xl flex-col gap-4">
              {messages.map((msg, i) => (
                <ChatBubble key={i} message={msg} />
              ))}
              {loading && (
                <div className="flex gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10">
                    <Bot size={15} className="text-white" />
                  </div>
                  <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm bg-white/8 px-4 py-3">
                    <Loader2 size={15} className="animate-spin text-emerald-400" />
                    <span className="text-sm text-white/50">Javob tayyorlanmoqda...</span>
                  </div>
                </div>
              )}
              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                  <AlertCircle size={15} />
                  {error}
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Input bar */}
        <div className="shrink-0 border-t border-white/8 px-4 py-4 md:px-8">
          <div className="mx-auto flex max-w-2xl items-end gap-3">
            <div className="flex flex-1 items-end rounded-2xl border border-white/10 bg-white/5 px-4 py-3 focus-within:border-emerald-500/50 transition">
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Xabar yozing... (Enter — yuborish, Shift+Enter — yangi qator)"
                className="flex-1 resize-none bg-transparent text-sm text-white placeholder-white/30 outline-none"
              />
            </div>
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={17} />
            </button>
          </div>
          <p className="mt-2 text-center text-xs text-white/20">
            Doctor Ali AI · Operatorlar Akademiyasi
          </p>
        </div>
      </main>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getStarterPrompts(agentId: AgentId): string[] {
  const prompts: Record<AgentId, string[]> = {
    'sotuv-muammolari': [
      "Mijoz 'qimmat ekan' dedi, nima deyman?",
      "Mijoz 'o'ylab ko'raman' deyapti",
      "Mijoz telefonga javob bermayapti",
      "Mijoz mahsulotga ishonmayapti",
    ],
    'sotuv-professori': [
      'SPIN texnikasini tushuntiring',
      'Bitimni qanday yopaman?',
      'Mijozni qanday qiziqtiraman?',
      'Closing savollar misoli bering',
    ],
    'mahsulot-eksperti': [
      'Doctor Ali Kremi nima uchun ishlatiladi?',
      'One Shot Energy tarkibi nima?',
      'Elixir kimga mos keladi?',
      'Balzam va Choy farqi nima?',
    ],
    'mijoz-tahlilchisi': [
      '52 yosh, prostata muammosi bor',
      '45 yosh ayol, bel og\'rig\'i bor',
      '60 yosh, xotira pasayishi',
      '35 yosh, tez charchaydi',
    ],
    'trening-murabbiyi': [
      'Yangi operator sifatida nidan boshlashim kerak?',
      'SPIN savollari bo\'yicha test bering',
      'Sertifikatsiya uchun nima o\'rganishim kerak?',
      'Eng ko\'p qilinadigan xatolar nima?',
    ],
    'lider-murabbiyi': [
      'Jamoani qanday motivatsiya qilaman?',
      'Yangi operatorni qanday o\'qitaman?',
      'Sotuv rejasini qanday tuzaman?',
      'Lider sifatida qanday muloqot qilaman?',
    ],
    'mijoz-simulyatori': [
      'Skeptik mijoz bilan mashq qilaylik',
      'Narxga e\'tiroz bildiruvchi mijoz',
      'Band va shoshilayotgan mijoz',
      'Qiziquvchan mijoz bilan suhbat',
    ],
    'universal-ai': [
      'Doctor Ali kompaniyasi haqida aytib bering',
      'Operatorlik kasbining afzalliklari',
      'Kunlik sotuv rejasini qanday tuzaman?',
      'Motivatsiya uchun maslahat bering',
    ],
  };
  return prompts[agentId] ?? [];
}
