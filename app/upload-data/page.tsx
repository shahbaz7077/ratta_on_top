"use client";

import { useState } from "react";
import { UploadIcon } from "../components/Icons";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function UploadData() {
  const [title, setTitle] = useState("");
  const [semester, setSemester] = useState("1");
  const [type, setType] = useState("notes");
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsError(false);

    if (!file) {
      setIsError(true);
      return setMessage("Please select a file.");
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("semester", semester);
    formData.append("type", type);
    formData.append("file", file);

    try {
      setUploading(true);
      setMessage("Uploading...");

      const res = await fetch(`${API}/api/materials`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Upload failed");
      }

      setMessage("Uploaded successfully!");
      setTitle("");
      setFile(null);
    } catch (err) {
      setIsError(true);
      setMessage(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  // text-base (16px): iPhone pe input focus par zoom nahi hota
  const input =
    "w-full px-4 py-2.5 text-base border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 bg-white";

  return (
    <div className="w-full max-w-xl mx-auto md:mx-0">
      <h2 className="text-xl sm:text-2xl font-bold text-green-900 mb-4">
        Upload Data
      </h2>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 p-4 sm:p-6 bg-white border border-green-200 rounded-xl shadow-sm"
      >
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title (e.g. Database Systems - Midterm)"
          className={input}
        />

        <select
          value={semester}
          onChange={(e) => setSemester(e.target.value)}
          className={input}
        >
          {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
            <option key={s} value={s}>
              Semester {s}
            </option>
          ))}
        </select>

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className={input}
        >
          <option value="past-paper">Past Paper</option>
          <option value="solved-paper">Solved Paper</option>
          <option value="notes">Notes PDF</option>
        </select>

        <label className="flex flex-col items-center gap-2 p-5 sm:p-6 text-center text-green-800 border-2 border-dashed border-green-300 rounded-lg cursor-pointer hover:bg-green-50 active:bg-green-50">
          <UploadIcon size={28} />
          <span className="text-sm break-all">
            {file ? file.name : "Tap to choose a PDF or image"}
          </span>
          <input
            type="file"
            accept="application/pdf,image/*"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>

        <button
          type="submit"
          disabled={uploading}
          className="py-3 font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 active:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {uploading ? "Uploading..." : "Upload"}
        </button>

        {message && (
          <p className={`text-sm ${isError ? "text-red-600" : "text-green-700"}`}>
            {message}
          </p>
        )}
      </form>
    </div>
  );
}