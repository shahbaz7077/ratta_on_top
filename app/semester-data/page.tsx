"use client";

import { useEffect, useState } from "react";
import { DownloadIcon } from "../components/Icons";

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

export default function SemesterData() {
  const [items, setItems] = useState<Material[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ search, type: filter });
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
  }, [search, filter]);

 const downloadUrl = (m: Material) => {
  // Title ko safe file name banao (spaces aur special characters hatao)
  const safe = m.title
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 80) || "notes";

  return m.fileUrl.replace("/upload/", `/upload/fl_attachment:${safe}/`);
};
  const isImage = (m: Material) => m.format !== "pdf";

  return (
    <div>
      <h2 className="text-xl sm:text-2xl font-bold text-green-900 mb-4">
        Available Study Materials
      </h2>

      {/* Search + filters */}
      <div className="flex flex-col gap-3 p-3 sm:p-4 mb-6 bg-white border border-green-200 rounded-xl shadow-sm">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search..."
          className="w-full px-4 py-2.5 text-base border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
        />

        {/* Mobile pe chips side-scroll hote hain, desktop pe wrap */}
        <div className="flex gap-2 pb-1 overflow-x-auto sm:flex-wrap sm:overflow-visible">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`shrink-0 px-3 py-2 text-sm rounded-lg border transition ${
                filter === f.value
                  ? "bg-green-600 text-white border-green-600"
                  : "bg-green-50 text-green-800 border-green-200 hover:bg-green-100"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <p className="text-gray-500">Loading...</p>}

      {/* Cards */}
      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((m) => (
          <div
            key={m._id}
            className="flex flex-col justify-between p-4 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition"
          >
            <div className="flex items-start gap-3 min-w-0">
              {isImage(m) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={m.fileUrl}
                  alt={m.title}
                  className="object-cover w-12 h-12 rounded shrink-0"
                />
              ) : (
                <span className="px-2 py-1 text-xs font-bold text-red-600 bg-red-100 rounded shrink-0">
                  PDF
                </span>
              )}
              <div className="min-w-0">
                <h3 className="font-semibold text-gray-800 break-words">
                  {m.title}
                </h3>
                <p className="text-xs text-gray-500">Semester {m.semester}</p>
              </div>
            </div>

            <div className="flex items-center justify-between mt-5">
              <span className="text-xs text-gray-500 capitalize">
                {m.type.replace("-", " ")}
              </span>
              <a
                href={downloadUrl(m.fileUrl)}
                title="Download"
                aria-label="Download"
                className="p-2.5 text-orange-600 bg-orange-100 rounded-lg hover:bg-orange-200 active:bg-orange-200"
              >
                <DownloadIcon />
              </a>
            </div>
          </div>
        ))}
      </div>

      {!loading && items.length === 0 && (
        <p className="mt-8 text-center text-gray-500">No material found.</p>
      )}
    </div>
  );
}