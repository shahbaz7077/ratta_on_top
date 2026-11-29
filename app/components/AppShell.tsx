"use client";

import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import { MenuIcon } from "./Icons";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
  const url = `${process.env.NEXT_PUBLIC_API_URL}/health`;
  const ping = () => fetch(url).catch(() => {});

  ping(); // website khulte hi backend jag jaye
  const id = setInterval(ping, 10 * 60 * 1000); // har 10 minute

  return () => clearInterval(id);
}, []);

  return (
    <div className="h-dvh flex flex-col bg-gradient-to-br from-green-50 via-white to-orange-50">
      <header className="relative h-14 md:h-16 shrink-0 flex items-center justify-center bg-gradient-to-r from-green-800 via-green-700 to-green-800 shadow-md">
        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="md:hidden absolute left-2 p-2 text-white rounded-lg active:bg-green-600"
        >
          <MenuIcon />
        </button>

        <h1 className="px-12 text-center text-sm sm:text-lg md:text-2xl font-extrabold tracking-widest md:tracking-[0.3em] text-white">
          NOTES ON THE LINE
        </h1>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <Sidebar open={open} onClose={() => setOpen(false)} />
        <main className="flex-1 h-full overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}