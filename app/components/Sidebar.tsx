"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderIcon, UploadIcon, BotIcon } from "./Icons";

const links = [
  {
    href: "/semester-data",
    label: "Semester Data",
    desc: "Notes & past papers",
    icon: FolderIcon,
  },
  {
    href: "/upload-data",
    label: "Upload Data",
    desc: "Add subject PDFs",
    icon: UploadIcon,
  },
  {
    href: "/rag-system",
    label: "RAG System",
    desc: "AI study assistant",
    icon: BotIcon,
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between bg-emerald-950 text-white px-4 py-3 border-b border-emerald-800/60">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center font-bold text-emerald-950 shadow-sm">
            A
          </div>
          <span className="font-semibold tracking-tight text-base">AcaVault</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle Menu"
          className="p-2 rounded-lg bg-emerald-900/70 hover:bg-emerald-800 text-emerald-100 transition"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {mobileOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-30 md:hidden"
        />
      )}

      {/* Sidebar (1/4 width on desktop, slide-over drawer on mobile) */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-72 md:w-1/4 min-w-[250px] max-w-[320px] min-h-screen 
        bg-gradient-to-b from-emerald-950 via-green-950 to-neutral-950 text-white 
        border-r border-emerald-800/40 flex flex-col justify-between p-5 shadow-2xl
        transform transition-transform duration-300 ease-in-out
        ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        <div>
          {/* Brand Header */}
          <div className="flex items-center gap-3 px-2 pb-6 mb-6 border-b border-emerald-800/40">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center font-extrabold text-lg text-emerald-950 shadow-lg shadow-emerald-500/20">
              A
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight leading-none text-white">
                AcaVault
              </h1>
              <p className="text-xs text-emerald-400/80 mt-1">Study & RAG Hub</p>
            </div>
          </div>

          {/* Section Label */}
          <p className="px-3 mb-3 text-[11px] font-semibold uppercase tracking-wider text-emerald-400/60">
            Workspace
          </p>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-2">
            {links.map(({ href, label, desc, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={`group relative flex items-center gap-3.5 px-3.5 py-3 rounded-xl transition-all duration-200
                    ${
                      active
                        ? "bg-gradient-to-r from-emerald-500/20 to-green-500/10 text-white border border-emerald-400/30 shadow-lg shadow-emerald-950/50"
                        : "text-emerald-100/70 hover:text-white hover:bg-white/5 border border-transparent"
                    }`}
                >
                  {/* Active Left Accent Pill */}
                  {active && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-7 bg-emerald-400 rounded-r-full shadow-[0_0_10px_#34d399]" />
                  )}

                  {/* Icon Container */}
                  <div
                    className={`p-2 rounded-lg transition-colors ${
                      active
                        ? "bg-emerald-500 text-emerald-950 shadow-md shadow-emerald-500/30"
                        : "bg-emerald-900/50 text-emerald-300 group-hover:bg-emerald-800/80 group-hover:text-white"
                    }`}
                  >
                    <Icon size={18} />
                  </div>

                  {/* Text & Subtitle */}
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold leading-tight">
                      {label}
                    </span>
                    <span
                      className={`text-[11px] mt-0.5 ${
                        active ? "text-emerald-300" : "text-emerald-400/50"
                      }`}
                    >
                      {desc}
                    </span>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Status Card */}
        <div className="mt-8 p-3.5 rounded-xl bg-emerald-900/25 border border-emerald-800/40">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-medium text-emerald-200">
              RAG Engine Ready
            </span>
          </div>
          <p className="text-[11px] text-emerald-400/60 mt-1">
            Ask questions from your uploaded semester PDFs.
          </p>
        </div>
      </aside>
    </>
  );
}
