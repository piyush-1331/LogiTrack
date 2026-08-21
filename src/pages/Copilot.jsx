import { useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, User, RefreshCw, AlertTriangle, ArrowRight, Route, ShieldAlert } from "lucide-react";
import { getAssistantReply, STARTER_CHIPS } from "../lib/assistant";
import Card from "../components/Card";
import { useNavigate } from "react-router-dom";

export default function Copilot() {
  const [messages, setMessages] = useState([
    {
      id: "wel-1",
      role: "bot",
      text: "Namaste! I am the LogiTwin AI Copilot. Main aapki fleet and shipments manage karne me help kar sakta hu.\n\nYou can query me in English or Hinglish! Try asking: 'delayed shipments check karo' or 'what is T-102 status?'",
      quickReplies: STARTER_CHIPS,
      time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
    }
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  const send = (text) => {
    const value = text.trim();
    if (!value) return;

    const time = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    setMessages(prev => [...prev, { id: `msg-${Date.now()}-u`, role: "user", text: value, time }]);
    setInput("");
    
    // Simulate AI thinking and reply
    setTyping(true);
    setTimeout(() => {
      const reply = getAssistantReply(value);
      setMessages(prev => [
        ...prev,
        {
          id: `msg-${Date.now()}-b`,
          role: "bot",
          text: reply.text,
          quickReplies: reply.quickReplies,
          time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
        }
      ]);
      setTyping(false);
    }, 600);
  };

  const handleQuickReply = (qr) => {
    if (qr.to) {
      navigate(qr.to);
      return;
    }
    send(qr.query ?? qr.label);
  };

  const renderInlineWidgets = (text) => {
    const actions = [];
    if (text.includes("T-102")) {
      actions.push({ label: "Warn Gatekeeper", action: () => navigate("/action-center") });
    }
    if (text.includes("SH-4472")) {
      actions.push({ label: "Inspect SH-4472 POD", action: () => navigate("/pod-center") });
    }
    if (text.includes("unassigned") || text.includes("Optimizer")) {
      actions.push({ label: "Launch AI Optimizer", action: () => navigate("/optimizer") });
    }
    if (text.includes("savings") || text.includes("trend")) {
      actions.push({ label: "View Analytics", action: () => navigate("/analytics") });
    }

    if (actions.length === 0) return null;

    return (
      <div className="mt-3.5 flex flex-wrap gap-2 pt-2.5 border-t border-border/40">
        {actions.map((act, i) => (
          <button
            key={i}
            onClick={act.action}
            className="flex items-center gap-1.5 rounded bg-accent px-2.5 py-1.5 text-[10px] font-bold text-ink uppercase tracking-wider transition hover:brightness-110 cursor-pointer shadow-glow"
          >
            <span>{act.label}</span>
            <ArrowRight size={10} />
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-130px)]">
      {/* Sidebar - Context parameters */}
      <div className="hidden lg:flex lg:col-span-1 flex-col gap-4">
        <Card title="Copilot Context" accent={true}>
          <div className="space-y-4 text-xs text-text-muted">
            <div className="flex items-center gap-1.5 font-semibold text-text">
              <Bot size={14} className="text-accent" />
              <span>Bilingual Intent Engine</span>
            </div>
            <p>Handles inputs in English and Hinglish commands directly resolved to data indexes.</p>
            
            <div className="border-t border-border/40 pt-3 space-y-2">
              <div className="flex justify-between font-mono text-[10px]">
                <span>DATABASE STATUS:</span>
                <span className="text-success font-bold">CONNECTED</span>
              </div>
              <div className="flex justify-between font-mono text-[10px]">
                <span>MODEL VER:</span>
                <span className="text-accent font-bold">GEMINI-3.5</span>
              </div>
              <div className="flex justify-between font-mono text-[10px]">
                <span>LATENCY:</span>
                <span className="text-success font-bold">~450ms</span>
              </div>
            </div>
          </div>
        </Card>

        <Card title="Suggested Hinglish Queries" className="flex-1 overflow-y-auto">
          <div className="space-y-2.5 text-xs text-text-muted">
            <button 
              onClick={() => send("delayed shipments check karo")}
              className="w-full text-left p-2 rounded hover:bg-surface-2 border border-transparent hover:border-border/80 transition-all font-mono text-[11px]"
            >
              &gt; "delayed shipments check karo"
            </button>
            <button 
              onClick={() => send("unassigned cargo list") }
              className="w-full text-left p-2 rounded hover:bg-surface-2 border border-transparent hover:border-border/80 transition-all font-mono text-[11px]"
            >
              &gt; "unassigned cargo list"
            </button>
            <button 
              onClick={() => send("what is T-102 driver status") }
              className="w-full text-left p-2 rounded hover:bg-surface-2 border border-transparent hover:border-border/80 transition-all font-mono text-[11px]"
            >
              &gt; "what is T-102 driver status"
            </button>
            <button 
              onClick={() => send("detention costs kitna hua") }
              className="w-full text-left p-2 rounded hover:bg-surface-2 border border-transparent hover:border-border/80 transition-all font-mono text-[11px]"
            >
              &gt; "detention costs kitna hua"
            </button>
          </div>
        </Card>
      </div>

      {/* Main chat window */}
      <Card title="Copilot Conversational Console" className="lg:col-span-3 flex flex-col h-full overflow-hidden" padded={false}>
        {/* Messages list */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m) => {
            const isUser = m.role === "user";
            return (
              <div key={m.id} className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
                <div className={`flex max-w-[85%] items-end gap-2.5 ${isUser ? "flex-row-reverse" : ""}`}>
                  <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                    isUser ? "bg-surface-3 text-text-muted" : "bg-accent-dim text-accent"
                  }`}>
                    {isUser ? <User size={13} /> : <Bot size={13} />}
                  </div>
                  <div className={`rounded-lg p-4 text-sm leading-relaxed border ${
                    isUser 
                      ? "bg-accent text-ink border-accent/40" 
                      : "bg-surface-2 text-text border-border"
                  }`}>
                    <div className="whitespace-pre-line">{m.text}</div>
                    {!isUser && renderInlineWidgets(m.text)}
                  </div>
                </div>
                <span className={`mt-1 font-mono text-[9px] text-text-faint ${isUser ? "mr-9" : "ml-9"}`}>{m.time}</span>
                
                {m.quickReplies && m.quickReplies.length > 0 && (
                  <div className="ml-9 mt-2.5 flex flex-wrap gap-2">
                    {m.quickReplies.map((qr) => (
                      <button
                        key={qr.label}
                        onClick={() => handleQuickReply(qr)}
                        className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text-muted transition hover:border-accent/40 hover:text-accent cursor-pointer"
                      >
                        {qr.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          {typing && (
            <div className="flex items-end gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-dim text-accent">
                <Bot size={13} />
              </div>
              <div className="flex items-center gap-1 rounded-lg border border-border bg-surface-2 px-4 py-3">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-text-faint [animation-delay:0ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-text-faint [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-text-faint [animation-delay:300ms]" />
              </div>
            </div>
          )}
        </div>

        {/* Input box */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-center gap-2 border-t border-border px-4 py-4 bg-surface-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Copilot about delays, vehicle status, unassigned manifests..."
            className="w-full min-w-0 flex-1 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-text placeholder:text-text-faint focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent text-ink transition hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-glow"
          >
            <Send size={18} />
          </button>
        </form>
      </Card>
    </div>
  );
}
