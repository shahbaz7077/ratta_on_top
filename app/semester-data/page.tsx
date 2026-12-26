"use client";

import { useEffect, useState } from "react";
import { DownloadIcon, EyeIcon, FolderIcon } from "../components/Icons";
import PdfPreview from "../components/PdfPreview";

type Material = {
  _id: string;
  title: string;
  semester: number;
  type: "past-paper" | "solved-paper" | "notes";
  fileUrl: string;
  format?: string;
};

const API = process.env.NEXT_PUBLIC_API_URL;

const FILTERS = [
  { value: "all", label: "All" },
  { value: "past-paper", label: "Past Paper" },
  { value: "solved-paper", label: "Solved Paper" },
  { value: "notes", label: "Notes PDF" },
];

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

function downloadUrl(m: Material) {
  const safe = m.title.trim().replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 80) || "notes";
  return m.fileUrl.replace("/upload/", `/upload/fl_attachment:${safe}/`);
}

export default function SemesterData() {
  const [items, setItems] = useState<Material[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [semester, setSemester] = useState(0); // 0 = sab semester
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [preview, setPreview] = useState<Material | null>(null);

  useEffect(() => {
    let stopped = false;
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ search, type: filter });
        if (semester) params.set("semester", String(semester));
        const res = await fetch(`${API}/api/materials?${params}`);
        const data = await res.json();
        if (stopped) return;
        setItems(Array.isArray(data) ? data : []);
        setError(!res.ok);
      } catch {
        if (!stopped) setError(true);
      } finally {
        if (!stopped) setLoading(false);
      }
    }, 300);

    return () => {
      stopped = true;
      clearTimeout(t);
    };
  }, [search, filter, semester]);

  return (
    <div className="pb-6">
      <h2 className="text-2xl font-extrabold text-title mb-4">Available Study Materials</h2>

      {/* Semester folders: baqi filters se alag */}
      <div className="card p-4 mb-4 !border-2 !border-accent">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="flex items-center gap-2 font-bold text-accent">
            <FolderIcon /> Semester
          </h3>
          <button
            onClick={() => setSemester(0)}
            className={`btn bouncy ${semester === 0 ? "bg-accent text-white" : "btn-ghost"}`}
          >
            All Semesters
          </button>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {SEMESTERS.map((s) => (
            <button
              key={s}
              onClick={() => setSemester(s)}
              aria-pressed={semester === s}
              aria-label={`Semester ${s}`}
              className={`btn bouncy flex-col !gap-1 !px-0 ${
                semester === s ? "bg-accent text-white shadow-lg" : "btn-ghost"
              }`}
            >
              <FolderIcon size={22} />
              Sem {s}
            </button>
          ))}
        </div>
      </div>

      <div className="card flex flex-col gap-3 p-4 mb-6">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="field" />
        <div className="flex gap-2 py-1 overflow-x-auto sm:flex-wrap sm:overflow-visible">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`btn bouncy shrink-0 ${filter === f.value ? "btn-primary" : "btn-ghost"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <p className="text-muted">Loading...</p>}
      {!loading && error && <p className="text-red-500">Server se connection nahi ho raha.</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((m, i) => (
          <div key={m._id} className="pop-in" style={{ animationDelay: `${Math.min(i, 10) * 60}ms` }}>
            <div className="card bouncy flex h-full flex-col justify-between p-4">
              <div className="flex items-start gap-3 min-w-0">
                <span className="px-2 py-1 text-xs font-bold text-white rounded-lg bg-accent shrink-0">
                  {m.format === "pdf" ? "PDF" : "IMG"}
                </span>
                <div className="min-w-0">
                  <h3 className="font-bold text-text break-words">{m.title}</h3>
                  <p className="text-xs text-muted capitalize">
                    Semester {m.semester} · {m.type.replace("-", " ")}
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-5">
                <button onClick={() => setPreview(m)} className="btn btn-ghost bouncy">
                  <EyeIcon /> Preview
                </button>
                <a href={downloadUrl(m)} aria-label="Download" className="btn btn-primary bouncy">
                  <DownloadIcon />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {!loading && !error && items.length === 0 && <p className="mt-8 text-center text-muted">No material found.</p>}
      {preview && <PdfPreview file={preview} onClose={() => setPreview(null)} />}
    </div>
  );
}