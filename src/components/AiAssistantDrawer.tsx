import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Filter, Send, Sparkles, X } from 'lucide-react';
import { AI_STARTER_PROMPTS, CASE_STUDIES } from '../data/projects';
import type { ChatMessage, ProjectCategory } from '../types';
import { queryAiAssistant } from '../utils/portfolioLogic';
import { soundEngine } from '../utils/soundEngine';

interface AiAssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  onSelectProject: (slug: string) => void;
  onApplyWorkFilter: (category: ProjectCategory) => void;
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'welcome',
    role: 'assistant',
    text: 'Welcome to Active Theory. Tell me what you want to explore — real-time WebGL worlds, AI systems, installations, or award winners — and I will pull the closest launches.',
    timestamp: 'Studio Guide',
  },
];

export function AiAssistantDrawer({
  open,
  onClose,
  onSelectProject,
  onApplyWorkFilter,
  pendingPrompt,
  onConsumePendingPrompt,
}: AiAssistantDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const submitPrompt = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    soundEngine.playClick();
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: 'You',
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    const result = queryAiAssistant(trimmed, CASE_STUDIES);
    window.setTimeout(() => {
      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text: result.reply,
        recommendedSlugs: result.matchedProjects.map((p) => p.slug),
        suggestedFilter: result.suggestedFilter,
        timestamp: 'Active Theory AI',
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsTyping(false);
      soundEngine.playHover();
    }, 320);
  };

  useEffect(() => {
    if (open && pendingPrompt) {
      submitPrompt(pendingPrompt);
      onConsumePendingPrompt();
    }
  }, [open, pendingPrompt, onConsumePendingPrompt]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, open]);

  if (!open) return null;

  return (
    <aside
      role="dialog"
      aria-label="Active Theory AI Portfolio Assistant"
      className="fixed bottom-20 sm:bottom-24 right-3 sm:right-6 left-3 sm:left-auto z-50 sm:w-[420px] max-h-[72vh] flex flex-col rounded-2xl bg-[#0D1017]/95 border border-white/15 shadow-[0_24px_64px_rgba(0,0,0,0.75)] overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-full bg-[#A970FF]/20 border border-[#A970FF]/45 flex items-center justify-center text-[#A970FF]">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-sm font-semibold text-[#F5F5F7]">
              Active Theory AI Guide
            </h2>
            <p className="font-mono-tech text-[10px] text-[#A1A6B3]">
              Portfolio &amp; Archive Concierge
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          aria-label="Close AI Guide"
          className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/12 flex items-center justify-center text-[#A1A6B3] hover:text-[#F5F5F7] transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.role === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div
              className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-[#A970FF] text-[#0B0B0B] font-medium'
                  : 'bg-white/[0.06] text-[#E5E7EB] border border-white/10'
              }`}
            >
              <p>{msg.text}</p>

              {/* Inline Recommended Project Cards */}
              {msg.recommendedSlugs && msg.recommendedSlugs.length > 0 && (
                <div className="mt-3 space-y-2">
                  {msg.recommendedSlugs.map((slug) => {
                    const proj = CASE_STUDIES.find((p) => p.slug === slug);
                    if (!proj) return null;
                    return (
                      <button
                        key={proj.slug}
                        type="button"
                        onClick={() => {
                          soundEngine.playTransition();
                          onSelectProject(proj.slug);
                          onClose();
                        }}
                        className="w-full text-left p-3 rounded-xl bg-[#0B0E14]/90 hover:bg-[#141824] border border-white/10 hover:border-[#A970FF]/60 transition-all flex items-center justify-between gap-3 group"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 font-mono-tech text-[10px] text-[#2DD4BF]">
                            <span>{proj.client}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#E5C17B] truncate">
                              {proj.awards[0]}
                            </span>
                          </div>
                          <div className="mt-0.5 font-display text-sm font-semibold text-[#F5F5F7] truncate">
                            {proj.title}
                          </div>
                        </div>
                        <ArrowUpRight
                          className="w-4 h-4 text-[#A1A6B3] group-hover:text-[#A970FF] shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              {msg.suggestedFilter && msg.suggestedFilter !== 'All' && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onApplyWorkFilter(msg.suggestedFilter!);
                    onClose();
                  }}
                  className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2DD4BF]/12 hover:bg-[#2DD4BF]/22 border border-[#2DD4BF]/35 font-mono-tech text-[10px] text-[#2DD4BF] transition-colors"
                >
                  <Filter className="w-3 h-3" aria-hidden="true" />
                  <span>Filter Work: {msg.suggestedFilter}</span>
                </button>
              )}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/[0.05] border border-white/10 w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-[#A970FF] animate-bounce" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#2DD4BF] animate-bounce [animation-delay:120ms]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#E5C17B] animate-bounce [animation-delay:240ms]" />
            <span className="sr-only">AI Guide is typing</span>
          </div>
        )}

        <div ref={scrollEndRef} />
      </div>

      {/* Starter Prompts */}
      <div className="px-4 py-2.5 border-t border-white/10 flex flex-wrap gap-1.5">
        {AI_STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => submitPrompt(prompt)}
            className="px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-[#A970FF]/20 border border-white/10 hover:border-[#A970FF]/50 text-[11px] text-[#D1D5DB] hover:text-[#F5F5F7] transition-colors text-left"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitPrompt(inputValue);
        }}
        className="p-3 border-t border-white/10 flex items-center gap-2 bg-[#090B10]/85"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask about projects, AI, awards..."
          aria-label="Ask Active Theory AI Guide"
          className="flex-1 h-10 px-4 rounded-full bg-white/[0.06] border border-white/12 text-sm text-[#F5F5F7] placeholder:text-[#6B7280] focus:border-[#A970FF]/70 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Send message to AI Guide"
          className="w-10 h-10 rounded-full bg-[#A970FF] hover:bg-[#b887ff] text-[#0B0B0B] flex items-center justify-center shrink-0 transition-colors"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
        </button>
      </form>
    </aside>
  );
}
