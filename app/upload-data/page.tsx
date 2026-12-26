"use client";

import { useEffect, useState } from "react";
import { UploadIcon, EyeIcon } from "../components/Icons";
import PasswordGate from "../components/PasswordGate";
import PdfPreview from "../components/PdfPreview";

const API = process.env.NEXT_PUBLIC_API_URL;
const MAX_SIZE = 10 * 1024 * 1024;
const TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

type Material = {
  _id: string;
  title: string;
  semester: number;
  type: "past-paper" | "solved-paper" | "notes";
  fileUrl: string;
  format?: string;
};

type Item = {
  id: string;
  file: File;
  title: string;
  status: "ready" | "uploading" | "done" | "error";
  error?: string;
};

function Uploader() {
  const [queue, setQueue] = useState<Item[]>([]);
  const [semester, setSemester] = useState("1");
  const [type, setType] = useState("notes");
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");

  const [items, setItems] = useState<Material[]>([]);
  const [version, setVersion] = useState(0); // list dobara load karne ke liye
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [preview, setPreview] = useState<Material | null>(null);

  useEffect(() => {
    fetch(`${API}/api/materials?type=all`)
      .then((res) => res.json())
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch(() => setNotice("Server se connection nahi ho raha."));
  }, [version]);

  const addFiles = (list: FileList | null) => {
    if (!list || uploading) return;
    const files = Array.from(list);
    const good = files.filter((f) => TYPES.includes(f.type) && f.size <= MAX_SIZE);
    setNotice(good.length < files.length ? "Kuch files chor di gayin (sirf PDF/JPG/PNG/WEBP, max 10MB)." : "");
    setQueue((q) => [
      ...q.filter((x) => x.status !== "done"),
      ...good.map((file) => ({
        id: crypto.randomUUID(),
        file,
        title: file.name.replace(/\.[^.]+$/, ""),
        status: "ready" as const,
      })),
    ]);
  };

  const update = (id: string, patch: Partial<Item>) =>
    setQueue((q) => q.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const uploadAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    setNotice("");

    // ek ek karke upload
    for (const item of queue.filter((x) => x.status !== "done")) {
      update(item.id, { status: "uploading", error: undefined });
      const form = new FormData();
      form.append("title", item.title.trim() || item.file.name);
      form.append("semester", semester);
      form.append("type", type);
      form.append("file", item.file);

      try {
        const res = await fetch(`${API}/api/materials`, { method: "POST", body: form });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.message || "Upload failed");
        }
        update(item.id, { status: "done" });
      } catch (err) {
        update(item.id, { status: "error", error: err instanceof Error ? err.message : "Upload failed" });
      }
    }

    setUploading(false);
    setVersion((v) => v + 1);
  };

  const remove = async (m: Material) => {
    if (!window.confirm(`Delete "${m.title}"? Ye wapas nahi aayega.`)) return;
    setDeletingId(m._id);
    try {
      const res = await fetch(`${API}/api/materials/${m._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setItems((prev) => prev.filter((x) => x._id !== m._id));
    } catch {
      setNotice("Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  const pending = queue.filter((x) => x.status !== "done").length;
  const badge = { ready: "Ready", uploading: "Uploading...", done: "✓ Done", error: "Failed" };

  return (
    <div className="w-full max-w-2xl mx-auto pb-10">
      <h2 className="text-2xl font-extrabold text-title mb-4">Upload Data</h2>

      <form onSubmit={uploadAll} className="card flex flex-col gap-4 p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <select value={semester} onChange={(e) => setSemester(e.target.value)} disabled={uploading} className="field" aria-label="Semester">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <option key={s} value={s}>Semester {s}</option>
            ))}
          </select>
          <select value={type} onChange={(e) => setType(e.target.value)} disabled={uploading} className="field" aria-label="Type">
            <option value="past-paper">Past Paper</option>
            <option value="solved-paper">Solved Paper</option>
            <option value="notes">Notes</option>
          </select>
        </div>

        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            addFiles(e.dataTransfer.files);
          }}
          className={`bouncy flex flex-col items-center gap-2 p-8 text-center rounded-2xl border-2 border-dashed cursor-pointer text-title ${
            dragging ? "border-accent bg-soft scale-105" : "border-line"
          }`}
        >
          <UploadIcon size={34} />
          <span className="font-semibold">Files yahan drag & drop karo</span>
          <span className="text-xs text-muted">ya click karke kai PDF / images chuno</span>
          <input
            type="file"
            multiple
            accept={TYPES.join(",")}
            className="hidden"
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>

        {queue.map((x) => (
          <div key={x.id} className="pop-in flex flex-wrap items-center gap-2">
            <input
              value={x.title}
              onChange={(e) => update(x.id, { title: e.target.value })}
              disabled={uploading || x.status === "done"}
              aria-label="Title"
              className="field flex-1 min-w-40"
            />
            <span className={`text-xs font-bold ${x.status === "error" ? "text-red-500" : "text-accent"}`}>
              {badge[x.status]}
            </span>
            {!uploading && (
              <button type="button" onClick={() => setQueue((q) => q.filter((y) => y.id !== x.id))} aria-label="Remove" className="btn btn-ghost bouncy">
                ×
              </button>
            )}
            {x.error && <p className="w-full text-xs text-red-500">{x.error}</p>}
          </div>
        ))}

        <button type="submit" disabled={uploading || !pending} className="btn btn-primary bouncy py-3">
          {uploading ? "Uploading..." : `Upload ${pending || ""} file${pending === 1 ? "" : "s"}`}
        </button>
        {notice && <p className="text-sm text-red-500">{notice}</p>}
      </form>

      <h3 className="mt-8 mb-3 text-lg font-bold text-title">Uploaded Files ({items.length})</h3>
      <div className="flex flex-col gap-3">
        {items.map((m) => (
          <div key={m._id} className="card bouncy flex items-center justify-between gap-3 p-3">
            <div className="min-w-0">
              <p className="font-semibold truncate">{m.title}</p>
              <p className="text-xs text-muted capitalize">Sem {m.semester} · {m.type.replace("-", " ")}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button onClick={() => setPreview(m)} aria-label="Preview" className="btn btn-ghost bouncy">
                <EyeIcon />
              </button>
              <button onClick={() => remove(m)} disabled={deletingId === m._id} className="btn bouncy bg-red-500/15 text-red-500">
                {deletingId === m._id ? "..." : "Delete"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {preview && <PdfPreview file={preview} onClose={() => setPreview(null)} />}
    </div>
  );
}

export default function UploadData() {
  return (
    <PasswordGate>
      <Uploader />
    </PasswordGate>
  );
}