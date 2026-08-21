import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bot, MessageCircle, Send, X, Sparkles, User } from "lucide-react";
import { getAssistantReply, STARTER_CHIPS } from "../lib/assistant";

function makeWelcome() {
  return {
    id: "welcome",
    role: "bot",
    text: "Hey! I'm the LogiTrack Assistant. Ask me about a shipment, a vehicle, delays, alerts, or cost savings — I'm reading live off the dashboard.",
    quickReplies: STARTER_CHIPS,
    time: nowTime(),
  };
}

function nowTime() {
  return new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

let idSeq = 1;
function nextId() {
  idSeq += 1;
  return `m${idSeq}`;
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(false);
  const [messages, setMessages] = useState(() => [makeWelcome()]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
      setUnread(false);
    }
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  const respond = async (text) => {
    setTyping(true);
    
    // Map existing message logs to OpenAI role format
    const history = messages.map(m => ({
      role: m.role === "bot" ? "assistant" : "user",
      content: m.text
    }));
    history.push({ role: "user", content: text });

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history })
      });
      
      if (!res.ok) throw new Error("OpenAI API call failed");
      const data = await res.json();
      
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: "bot", text: data.reply, time: nowTime() },
      ]);
    } catch (err) {
      console.warn("OpenAI offline, falling back to local rule-engine:", err.message);
      const reply = getAssistantReply(text);
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: "bot", text: reply.text, quickReplies: reply.quickReplies, time: nowTime() },
      ]);
    } finally {
      setTyping(false);
      if (!open) setUnread(true);
    }
  };

  const send = (text) => {
    const value = text.trim();
    if (!value) return;
    setMessages((prev) => [...prev, { id: nextId(), role: "user", text: value, time: nowTime() }]);
    setInput("");
    respond(value);
  };

  const handleQuickReply = (qr) => {
    if (qr.to) {
      setMessages((prev) => [...prev, { id: nextId(), role: "user", text: qr.label, time: nowTime() }]);
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          { id: nextId(), role: "bot", text: `Opening ${qr.label}…`, time: nowTime() },
        ]);
        navigate(qr.to);
      }, 250);
      return;
    }
    send(qr.query ?? qr.label);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    send(input);
  };

  return (
    <>
      {/* Floating launcher */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close assistant" : "Open assistant"}
        className="fixed bottom-5 right-5 z-[9998] flex h-14 w-14 items-center justify-center rounded-full bg-accent text-ink shadow-glow transition hover:brightness-110 lg:bottom-6 lg:right-6"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        {!open && unread && (
          <span className="pulse-dot absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-danger text-danger" />
        )}
      </button>

      {/* Chat panel */}
      {open && (
        <div className="animate-rise-in fixed bottom-[5.25rem] right-5 z-[9998] flex h-[32rem] w-[92vw] max-w-sm flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-panel lg:right-6">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-border bg-surface-2 px-4 py-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-accent text-ink">
              <Bot size={18} strokeWidth={2.5} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h2 className="truncate font-display text-sm font-bold uppercase tracking-wide text-text">
                  LogiTrack Assistant
                </h2>
                <Sparkles size={12} className="shrink-0 text-accent" />
              </div>
              <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wide text-text-faint">
                <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-success text-success" />
                Online · reading live data
              </p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="rounded-md p-1.5 text-text-muted hover:bg-surface-3"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-3.5 py-4">
            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} onQuickReply={handleQuickReply} />
            ))}
            {typing && <TypingBubble />}
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-border px-3 py-3">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about a shipment, vehicle, delay…"
              className="w-full min-w-0 flex-1 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-text placeholder:text-text-faint focus:border-accent focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-ink transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Send"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

function MessageBubble({ message, onQuickReply }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
      <div className={`flex max-w-[88%] items-end gap-2 ${isUser ? "flex-row-reverse" : ""}`}>
        <div
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
            isUser ? "bg-surface-3 text-text-muted" : "bg-accent-dim text-accent"
          }`}
        >
          {isUser ? <User size={12} /> : <Bot size={12} />}
        </div>
        <div
          className={`whitespace-pre-line rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${
            isUser ? "bg-accent text-ink" : "border border-border bg-surface-2 text-text"
          }`}
        >
          {message.text}
        </div>
      </div>
      <span className={`mt-1 font-mono text-[10px] text-text-faint ${isUser ? "mr-8" : "ml-8"}`}>{message.time}</span>

      {message.quickReplies && message.quickReplies.length > 0 && (
        <div className="ml-8 mt-2 flex flex-wrap gap-1.5">
          {message.quickReplies.map((qr) => (
            <button
              key={qr.label}
              onClick={() => onQuickReply(qr)}
              className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-muted transition hover:border-accent/40 hover:text-accent"
            >
              {qr.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TypingBubble() {
  return (
    <div className="flex items-end gap-2">
      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-dim text-accent">
        <Bot size={12} />
      </div>
      <div className="flex items-center gap-1 rounded-lg border border-border bg-surface-2 px-3.5 py-3">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-text-faint [animation-delay:0ms]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-text-faint [animation-delay:150ms]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-text-faint [animation-delay:300ms]" />
      </div>
    </div>
  );
}
