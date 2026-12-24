"use client";

import { useEffect, useRef, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL;

type Material = {
  _id: string;
  title: string;
  semester: number;
  type: "past-paper" | "solved-paper" | "notes";
  indexStatus?: "pending" | "done" | "failed";
};

type Msg = { role: "user" | "bot"; text: string };

/* ---------- Document picker popup ---------- */
function DocPicker({
  onSelect,
  onClose,
}: {
  onSelect: (m: Material) => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ search, type: "all" });
        const res = await fetch(`${API}/api/materials?${params}`);
        const data = await res.json();
        setItems(Array.isArray(data) ? data : []);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const status = (m: Material) => {
    if (m.indexStatus === "done") return null;
    if (m.indexStatus === "failed") return "Failed";
    return "Indexing...";
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50"
      onClick={onClose}
    >
      <div
        className="flex flex-col w-full max-w-lg max-h-[80vh] bg-white rounded-xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-bold text-green-900">Select Document</h3>
            <button
              onClick={onClose}
              aria-label="Close"
              className="px-2 text-xl text-gray-500 hover:text-gray-800"
            >
              ×
            </button>
          </div>
          <input
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search document..."
            className="w-full px-4 py-2.5 text-base border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div className="p-3 overflow-y-auto">
          {loading && <p className="p-2 text-sm text-gray-500">Loading...</p>}

          {!loading && items.length === 0 && (
            <p className="p-2 text-sm text-center text-gray-500">
              Koi document nahi mila.
            </p>
          )}

          <div className="flex flex-col gap-2">
            {items.map((m) => {
              const blocked = status(m);
              return (
                <button
                  key={m._id}
                  disabled={!!blocked}
                  onClick={() => onSelect(m)}
                  className="flex items-center justify-between gap-3 p-3 text-left border border-gray-200 rounded-lg hover:bg-green-50 disabled:opacity-50 disabled:hover:bg-white"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-800 truncate">{m.title}</p>
                    <p className="text-xs text-gray-500 capitalize">
                      Sem {m.semester} · {m.type.replace("-", " ")}
                    </p>
                  </div>
                  {blocked && (
                    <span className="px-2 py-1 text-xs text-orange-700 bg-orange-100 rounded shrink-0">
                      {blocked}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Clear chat confirm popup ---------- */
function ConfirmClear({
  onYes,
  onNo,
}: {
  onYes: () => void;
  onNo: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onClick={onNo}
    >
      <div
        className="w-full max-w-sm p-5 bg-white rounded-xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-bold text-gray-800">Clear chat?</h3>
        <p className="mt-1 text-sm text-gray-600">
          Do you want to clear chat? Poori chat saaf ho jayegi aur dobara
          document select karna hoga.
        </p>
        <div className="flex justify-end gap-2 mt-5">
          <button
            onClick={onNo}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
          >
            No
          </button>
          <button
            onClick={onYes}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
          >
            Yes, clear
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */
export default function RagSystem() {
  const [doc, setDoc] = useState<Material | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const selectDoc = (m: Material) => {
    setDoc(m);
    setMessages([]); // doc badla to chat reset
    setShowPicker(false);
  };

  const clearAll = () => {
    setMessages([]);
    setDoc(null);
    setQ("");
    setShowConfirm(false);
  };

  const ask = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = q.trim();
    if (!question || !doc || loading) return;

    setMessages((m) => [...m, { role: "user", text: question }]);
    setQ("");
    setLoading(true);

    try {
      const res = await fetch(`${API}/api/rag/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, materialId: doc._id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setMessages((m) => [...m, { role: "bot", text: data.answer }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        { role: "bot", text: err instanceof Error ? err.message : "Error" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full max-w-3xl mx-auto">
      {/* Top: heading + 2 options */}
      <h2 className="text-3xl font-bold text-green-900">Choose Document</h2>

      <div className="flex flex-wrap gap-2 mt-3 mb-3">
        <button
          onClick={() => setShowPicker(true)}
          className="px-4 py-2 text-sm font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 active:bg-green-700"
        >
          Select Document
        </button>
        <button
          onClick={() => setShowConfirm(true)}
          disabled={!doc && messages.length === 0}
          className="px-4 py-2 text-sm font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Clear Chat
        </button>
      </div>

      {doc && (
        <p className="mb-3 px-3 py-2 text-sm text-green-900 bg-green-100 rounded-lg break-words">
          Selected: <span className="font-semibold">{doc.title}</span> · Sem{" "}
          {doc.semester}
        </p>
      )}

      {/* Chat area */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3 bg-white border border-green-200 rounded-xl">
        {!doc && (
          <p className="mt-10 text-sm text-center text-gray-500">
            Pehle upar se <b>Select Document</b> dabao aur ek document chuno.
          </p>
        )}

        {doc && messages.length === 0 && (
          <p className="mt-10 text-sm text-center text-gray-500">
            Is document se kuch bhi poocho.
            <br />
            Misaal: &quot;Is ka summary do&quot;
          </p>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] px-4 py-2 rounded-2xl text-sm whitespace-pre-wrap break-words ${
                m.role === "user"
                  ? "bg-green-600 text-white"
                  : "bg-green-50 text-gray-800 border border-green-100"
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}

        {loading && <p className="text-sm text-gray-500">Soch raha hoon...</p>}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <form onSubmit={ask} className="flex gap-2 mt-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          disabled={!doc}
          placeholder={doc ? "Sawal likho..." : "Pehle document select karo"}
          className="flex-1 px-4 py-2.5 text-base bg-white border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
        />
        <button
          type="submit"
          disabled={!doc || loading}
          className="px-5 font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-60"
        >
          Ask
        </button>
      </form>

      {showPicker && (
        <DocPicker onSelect={selectDoc} onClose={() => setShowPicker(false)} />
      )}
      {showConfirm && (
        <ConfirmClear onYes={clearAll} onNo={() => setShowConfirm(false)} />
      )}
    </div>
  );
}