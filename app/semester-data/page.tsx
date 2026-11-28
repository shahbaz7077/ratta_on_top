"use client";

import { useState } from "react";
import { DownloadIcon } from "@/components/Icons";

type Material = {
  id: number;
  title: string;
  type: "past-paper" | "solved-paper" | "notes";
  fileUrl: string;
};

// Temporary data, baad mein backend se aayega
const DATA: Material[] = [
  { id: 1, title: "Database Systems", type: "notes", fileUrl: "#" },
  { id: 2, title: "Data Structures - Midterm", type: "past-paper", fileUrl: "#" },
  { id: 3, title: "Operating Systems - Lab Manual", type: "solved-paper", fileUrl: "#" },
  { id: 4, title: "Software Engineering - Final Exam", type: "past-paper", fileUrl: "#" },
];

const FILTERS = [
  { value: "all", label: "All" },
  { value: "past-paper", label: "Past Paper" },
  { value: "solved-paper", label: "Solved Paper" },
  { value: "notes", label: "Notes PDF" },
];

export default function SemesterData() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const items = DATA.filter(
    (m) =>
      m.title.toLowerCase().includes(search.toLowerCase()) &&
      (filter === "all" || m.type === filter)
  );

  return (
    <div>
      <h2 className="text-2xl font-bold text-green-900 mb-4">
        Available Study Materials
      </h2>

      {/* Search + filters */}
      <div className="flex flex-wrap items-center gap-3 p-4 mb-6 bg-white border border-green-200 rounded-xl shadow-sm">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search..."
          className="flex-1 min-w-[200px] px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
        />
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-3 py-2 text-sm rounded-lg border transition ${
              filter === f.value
                ? "bg-green-600 text-white border-green-600"
                : "bg-green-50 text-green-800 border-green-200 hover:bg-green-100"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
        {items.map((m) => (
          <div
            key={m.id}
            className="flex flex-col justify-between p-4 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition"
          >
            <div className="flex items-start gap-3">
              <span className="px-2 py-1 text-xs font-bold text-red-600 bg-red-100 rounded">
                PDF
              </span>
              <h3 className="font-semibold text-gray-800">{m.title}</h3>
            </div>

            <div className="flex items-center justify-between mt-6">
              <span className="text-xs text-gray-500 capitalize">
                {m.type.replace("-", " ")}
              </span>
              <a
                href={m.fileUrl}
                target="_blank"
                download
                title="Download"
                className="p-2 text-orange-600 bg-orange-100 rounded-lg hover:bg-orange-200"
              >
                <DownloadIcon />
              </a>
            </div>
          </div>
        ))}
      </div>

      {items.length === 0 && (
        <p className="mt-8 text-center text-gray-500">No material found.</p>
      )}
    </div>
  );
}