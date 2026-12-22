"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import { Sparkles, X, Send, Loader2, Bot } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const SAMPLE_PROMPTS = [
  "I am organizing a birthday party for 80 guests. My budget is 40,000 BDT. Can you suggest a suitable catering package?",
  "How does Pay After Service Completion work?",
];

export default function AIAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm CaterPro Assistant. Tell me your event type, guest count, and budget in BDT—I'll recommend real packages from our catalog.",
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await apiFetch<{ success: boolean; reply: string }>(
        "/api/ai/chat",
        {
          method: "POST",
          body: JSON.stringify({
            message: trimmed,
            history: messages.slice(-6).map((item) => ({
              ...item,
              content: item.content.slice(0, 1000),
            })),
          }),
        }
      );
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.reply || "Sorry, I couldn't generate a response.",
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            err instanceof Error
              ? err.message
              : "CaterPro Assistant is temporarily unavailable.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open CaterPro Assistant"
          className="flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-forest text-ivory border border-gold/50 shadow-xl hover:opacity-95 transition cursor-pointer"
        >
          <Sparkles className="w-5 h-5 text-gold" />
          <span className="text-sm font-semibold hidden sm:inline">
            CaterPro Assistant
          </span>
        </button>
      ) : (
        <div className="w-[92vw] max-w-sm sm:w-96 h-[500px] max-h-[80vh] flex flex-col rounded-2xl bg-surface border border-border-theme shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-forest text-ivory px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gold/20 border border-gold/50 flex items-center justify-center">
                <Bot className="w-4 h-4 text-gold" />
              </div>
              <div>
                <h3 className="text-sm font-semibold leading-tight">
                  CaterPro Assistant
                </h3>
                <p className="text-[11px] text-sage">AI Catering Advisor</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-background/50">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"
                  }`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm whitespace-pre-wrap leading-relaxed ${m.role === "user"
                      ? "bg-forest text-ivory rounded-br-sm"
                      : "bg-surface border border-border-theme text-foreground rounded-bl-sm"
                    }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-surface border border-border-theme text-sm text-muted-text">
                  <Loader2 className="w-4 h-4 animate-spin text-gold" />
                  Checking live packages...
                </div>
              </div>
            )}

            {messages.length === 1 && (
              <div className="space-y-1.5 pt-2">
                <p className="text-[11px] font-medium text-muted-text">
                  Try asking:
                </p>
                {SAMPLE_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    className="w-full text-left text-xs p-2.5 rounded-lg bg-surface border border-border-theme hover:border-gold transition cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-border-theme bg-surface flex items-center gap-2"
          >
            <input
              type="text"
              maxLength={2000}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about packages or budget..."
              className="flex-1 px-3 py-2 rounded-lg border border-border-theme bg-background text-sm focus:outline-none focus:border-gold"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] disabled:opacity-50 transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
