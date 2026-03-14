"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Bot, Loader2, Send, Sparkles, X } from "lucide-react";
import { AssistantDraft } from "@/lib/assistant/intent";

type ChatRole = "user" | "assistant";

interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
}

interface AssistantApiResponse {
  kind: "answer" | "confirm_required" | "need_details" | "saved" | "error";
  reply: string;
  draft?: AssistantDraft | null;
  suggestions?: string[];
}

const STARTER_PROMPTS = [
  "What does this website do?",
  "Explain the Investments module",
  "How is net worth calculated?",
  "What can the AI Import feature do?",
  "What is my net worth?",
  "Show my upcoming reminders",
  "Add a new investment",
  "Record that I lent Rahul 15000",
];

const createMessage = (role: ChatRole, content: string): ChatMessage => ({
  id: crypto.randomUUID(),
  role,
  content,
});

export function AssistantChat() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    createMessage(
      "assistant",
      "I can explain how this app works, answer questions from your financial data, and help create entries for investments, stocks, loans, insurance, borrow/lend, and reminders.",
    ),
  ]);
  const [pendingDraft, setPendingDraft] = useState<AssistantDraft | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>(STARTER_PROMPTS);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const canSend = input.trim().length > 0 && !loading;
  const readyToConfirm = Boolean(pendingDraft && pendingDraft.missingFields.length === 0);

  const latestAssistant = useMemo(() => messages.filter((message) => message.role === "assistant").at(-1), [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, open]);

  const pushAssistant = (text: string) => setMessages((prev) => [...prev, createMessage("assistant", text)]);

  const callAssistant = async (message: string, confirm = false) => {
    setLoading(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, confirm, pendingDraft }),
      });
      const data = (await response.json()) as AssistantApiResponse;
      pushAssistant(data.reply);
      setPendingDraft(data.draft ?? null);
      if (data.suggestions?.length) setSuggestions(data.suggestions);
    } catch {
      pushAssistant("I could not process that request right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSend) return;
    const text = input.trim();
    setInput("");
    setMessages((prev) => [...prev, createMessage("user", text)]);
    await callAssistant(text);
  };

  const handleConfirmSave = async () => {
    if (!pendingDraft || loading || pendingDraft.missingFields.length > 0) return;
    setMessages((prev) => [...prev, createMessage("user", "Confirm and save")]);
    await callAssistant("confirm", true);
  };

  const handleCancelDraft = () => {
    setPendingDraft(null);
    pushAssistant("Draft canceled.");
  };

  const quickPrompts = (latestAssistant ? suggestions : STARTER_PROMPTS).slice(0, 4);

  return (
    <>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-emerald-500 text-white shadow-[0_18px_38px_-20px_rgba(6,182,212,0.9)] transition hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-cyan-300"
        aria-label="Open assistant"
        aria-controls="assistant-chat-panel"
        aria-expanded={open}
      >
        {open ? <X className="h-4.5 w-4.5" /> : <Bot className="h-4.5 w-4.5" />}
      </button>

      {open && (
        <aside
          id="assistant-chat-panel"
          className="fixed bottom-20 right-3 z-40 flex w-[min(420px,calc(100vw-1rem))] flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_26px_80px_-36px_rgba(15,23,42,0.55)] md:bottom-24 md:right-6 md:w-[420px]"
          style={{
            top: "calc(var(--app-header-height, 74px) + 12px)",
          }}
        >
          <div className="border-b border-slate-200 bg-gradient-to-r from-cyan-50 via-white to-emerald-50 px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-white">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">AI Financial Assistant</p>
                  <p className="text-xs text-slate-500">Ask insights or create entries in chat</p>
                </div>
              </div>
              {pendingDraft && (
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                  Draft in progress
                </span>
              )}
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`max-w-[92%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  message.role === "user"
                    ? "ml-auto bg-[#0f4f9c] text-white shadow-sm"
                    : "mr-auto border border-slate-200 bg-white text-slate-800"
                }`}
              >
                {message.content}
              </div>
            ))}

            {loading && (
              <div className="mr-auto flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-600">
                <Loader2 className="h-4 w-4 animate-spin" /> Thinking...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-slate-200 bg-white px-4 py-3">
            {pendingDraft && (
              <div className="mb-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Step 2: Review draft</p>
                {readyToConfirm ? (
                  <p className="mt-1 text-xs text-slate-700">Draft is complete. Confirm to save, or edit details in chat.</p>
                ) : (
                  <p className="mt-1 text-xs text-amber-700">Need details: {pendingDraft.missingFields.join(", ")}</p>
                )}
                <div className="mt-2 flex gap-2">
                  {readyToConfirm && (
                    <button onClick={handleConfirmSave} className="primary text-xs" disabled={loading}>
                      Confirm & Save
                    </button>
                  )}
                  <button onClick={handleCancelDraft} className="btn btn-secondary text-xs" disabled={loading}>
                    Cancel draft
                  </button>
                </div>
              </div>
            )}

            {!pendingDraft && (
              <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100"
                    onClick={() => {
                      if (loading) return;
                      setMessages((prev) => [...prev, createMessage("user", prompt)]);
                      void callAssistant(prompt);
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={pendingDraft ? "Add missing details or confirm..." : "Ask a question or create an entry..."}
                className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 placeholder:text-slate-400"
              />
              <button type="submit" disabled={!canSend} className="primary inline-flex h-10 items-center gap-1 text-sm">
                <Send className="h-3.5 w-3.5" />
                Send
              </button>
            </form>
          </div>
        </aside>
      )}
    </>
  );
}
