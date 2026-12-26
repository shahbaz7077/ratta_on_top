"use client";

import { useEffect, useRef, useState } from "react";
import { EyeIcon } from "../components/Icons";
import PdfPreview from "../components/PdfPreview";

const API = process.env.NEXT_PUBLIC_API_URL;
const STORE = "ratta_chats";

type Material = {
  _id: string;
  title: string;
  semester: number;
  type: "past-paper" | "solved-paper" | "notes";
  fileUrl: string;
  format?: string;
  indexStatus?: "pending" | "done" | "failed";
};

type Msg = { role: "user" | "bot"; text: string };
type Chat = { id: string; doc: Material; messages: Msg[] };

function loadChats(): Chat[] {
  try {
    const data = JSON.parse(localStorage.getItem(STORE) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function DocPicker({ onSelect, onClose }: { onSelect: (m: Material) => void; onClose: () => void }) {
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let stopped = false;
    const t = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ search, type: "all" });
        const res = await fetch(`${API}/api/materials?${params}`);
        const data = await res.json();
        if (!stopped) setItems(Array.isArray(data) ? data : []);
      } catch {
        if (!stopped) setItems([]);
      } finally {
        if (!stopped) setLoading(false);
      }
    }, 300);
    return () => {
      stopped = true;
      clearTimeout(t);
    };
  }, [search]);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="card pop-in flex flex-col w-full max-w-lg max-h-[80dvh]" onClick={(e) => e.stopPropagation()}>
        <div className="p-4 border-b border-line">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-bold text-title">Select Document</h3>
            <button onClick={onClose} aria-label="Close" className="btn btn-ghost bouncy">×</button>
          </div>
          <input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search document..." className="field" />
        </div>

        <div className="flex flex-col gap-2 p-3 overflow-y-auto">
          {loading && <p className="text-sm text-muted">Loading...</p>}
          {!loading && items.length === 0 && <p className="text-sm text-center text-muted">Koi document nahi mila.</p>}
          {items.map((m) => (
            <button key={m._id} onClick={() => onSelect(m)} className="btn btn-ghost bouncy shrink-0 !justify-between text-left">
              <span className="min-w-0">
                <span className="block truncate text-text">{m.title}</span>
                <span className="block text-xs font-normal text-muted capitalize">Sem {m.semester} · {m.type.replace("-", " ")}</span>
              </span>
              {m.indexStatus === "done" && <span className="text-xs text-accent">Ready</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function RagSystem() {
  // har baar prepare dobara chalane ke liye "run" badalta hai
  const [session, setSession] = useState<{ chatId: string; doc: Material; run: number } | null>(null);
  const [docState, setDocState] = useState<"preparing" | "ready" | "failed">("preparing");
  const [docError, setDocError] = useState("");
  const [chats, setChats] = useState<Chat[]>(() => (typeof window === "undefined" ? [] : loadChats()));
  const [q, setQ] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [preview, setPreview] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const doc = session?.doc ?? null;
  const messages = chats.find((c) => c.id === session?.chatId)?.messages ?? [];
  const ready = !!doc && docState === "ready";
  const loading = !!session && busyId === session.chatId;

  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(chats.slice(0, 30)));
    } catch {}
  }, [chats]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages.length, loading]);

  // sirf selected document ki indexing
  useEffect(() => {
    if (!session) return;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;

    const prepare = async (retry: boolean) => {
      try {
        const res = await fetch(`${API}/api/rag/prepare/${session.doc._id}${retry ? "?retry=1" : ""}`, { method: "POST" });
        if (!res.headers.get("content-type")?.includes("json")) {
          throw new Error(`Backend par /api/rag/prepare nahi mila (${res.status}). Backend update aur restart karo.`);
        }
        const data = await res.json();
        if (stopped) return;
        if (!res.ok) throw new Error(data.message || "Failed");
        if (data.status === "done") return setDocState("ready");
        if (data.status === "failed") throw new Error(data.error || "Indexing failed");
        timer = setTimeout(() => prepare(false), 3000);
      } catch (err) {
        if (stopped) return;
        setDocError(err instanceof Error ? err.message : "Error");
        setDocState("failed");
      }
    };

    prepare(true);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [session]);

  const open = (chatId: string, d: Material) => {
    setDocState("preparing");
    setDocError("");
    setSession({ chatId, doc: d, run: Date.now() });
    setShowPicker(false);
    setShowHistory(false);
  };

  const addMessage = (chatId: string, d: Material, msg: Msg) =>
    setChats((all) => {
      const chat = all.find((c) => c.id === chatId) ?? { id: chatId, doc: d, messages: [] };
      return [{ ...chat, messages: [...chat.messages, msg] }, ...all.filter((c) => c.id !== chatId)];
    });

  const removeChat = (id: string) => {
    if (!window.confirm("Ye chat delete karein?")) return;
    setChats((all) => all.filter((c) => c.id !== id));
    if (session?.chatId === id) setSession(null);
  };

  const ask = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = q.trim();
    if (!question || !session || !ready || busyId) return;

    const { chatId, doc: d } = session;
    addMessage(chatId, d, { role: "user", text: question });
    setQ("");
    setBusyId(chatId);

    let reply: string;
    try {
      const res = await fetch(`${API}/api/rag/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, materialId: d._id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      reply = data.answer;
    } catch (err) {
      reply = err instanceof Error ? err.message : "Error";
    }
    addMessage(chatId, d, { role: "bot", text: reply });
    setBusyId(null);
  };

  return (
    <div className="flex flex-col h-full w-full max-w-3xl mx-auto">
      <h2 className="text-2xl md:text-3xl font-extrabold text-title">Study Assistant</h2>

      <div className="flex flex-wrap gap-2 my-3">
        <button onClick={() => setShowPicker(true)} className="btn btn-primary bouncy">Select Document</button>
        <button onClick={() => setShowHistory(true)} className="btn btn-ghost bouncy">History</button>
        {doc && (
          <>
            <button onClick={() => setPreview(true)} className="btn btn-ghost bouncy"><EyeIcon /> Preview</button>
            <button onClick={() => open(crypto.randomUUID(), doc)} className="btn btn-ghost bouncy">New Chat</button>
          </>
        )}
      </div>

      {doc && (
        <p className="pop-in mb-3 px-4 py-2 text-sm rounded-2xl bg-soft text-title break-words">
          <b>{doc.title}</b> · Sem {doc.semester}
          {docState === "preparing" && <span className="text-accent animate-pulse"> · Tayyar ho raha hai...</span>}
        </p>
      )}

      {doc && docState === "failed" && (
        <div className="shake mb-3 px-4 py-2 text-sm text-red-500 rounded-2xl bg-red-500/10 break-words">
          {docError}{" "}
          <button onClick={() => open(session!.chatId, doc)} className="font-bold underline">Dobara try karo</button>
        </div>
      )}

      <div className="card flex-1 min-h-40 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <p className="mt-10 text-sm text-center text-muted">
            {doc ? "Is document se kuch bhi poocho." : "Pehle document select karo."}
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`pop-in flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] px-4 py-2.5 rounded-3xl text-sm whitespace-pre-wrap break-words ${
                m.role === "user" ? "bg-brand text-white rounded-br-md" : "bg-soft text-text rounded-bl-md"
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-1.5 px-2" aria-label="Soch raha hoon">
            {[0, 1, 2].map((i) => (
              <span key={i} className="w-2.5 h-2.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: `${i * 120}ms` }} />
            ))}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={ask} className="flex gap-2 mt-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          disabled={!ready}
          placeholder={!doc ? "Pehle document select karo" : ready ? "Sawal likho..." : "Intezar karo..."}
          className="field flex-1 min-w-0"
        />
        <button type="submit" disabled={!ready || !!busyId} className="btn btn-primary bouncy px-6">Ask</button>
      </form>

      {showPicker && <DocPicker onSelect={(m) => open(crypto.randomUUID(), m)} onClose={() => setShowPicker(false)} />}

      {showHistory && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm" onClick={() => setShowHistory(false)}>
          <div className="slide-in flex flex-col gap-2 w-80 max-w-[85vw] h-full p-4 overflow-y-auto bg-surface" onClick={(e) => e.stopPropagation()}>
            <h3 className="mb-2 text-lg font-bold text-title">Chat History</h3>
            {chats.length === 0 && <p className="text-sm text-muted">Abhi koi chat nahi.</p>}
            {chats.map((c) => (
              <div key={c.id} className="flex gap-2 shrink-0">
                <button onClick={() => open(c.id, c.doc)} className="btn btn-ghost bouncy flex-1 min-w-0 !justify-start text-left">
                  <span className="min-w-0">
                    <span className="block truncate text-text">{c.messages[0]?.text}</span>
                    <span className="block truncate text-xs font-normal text-muted">{c.doc.title}</span>
                  </span>
                </button>
                <button onClick={() => removeChat(c.id)} aria-label="Delete chat" className="btn bouncy text-red-500">×</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {preview && doc && <PdfPreview file={doc} onClose={() => setPreview(false)} />}
    </div>
  );
}