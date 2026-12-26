"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderIcon, UploadIcon, BotIcon, CloseIcon } from "./Icons";

const links = [
  { href: "/semester-data", label: "Semester Data", icon: FolderIcon },
  { href: "/upload-data", label: "Upload Data", icon: UploadIcon },
  { href: "/rag-system", label: "RAG System", icon: BotIcon },
];

type Props = { open: boolean; onClose: () => void };

export default function Sidebar({ open, onClose }: Props) {
  const pathname = usePathname();

  return (
    <>
      {open && <div onClick={onClose} className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm md:hidden" />}

      <aside
        style={{ background: "linear-gradient(180deg, var(--shell1), var(--shell2))" }}
        className={`fixed inset-y-0 left-0 z-40 w-64 text-white p-4 shadow-xl
          transition-transform duration-500 ease-[cubic-bezier(0.34,1.4,0.5,1)]
          md:static md:z-auto md:translate-x-0 md:h-full
          ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex justify-end mb-2 md:hidden">
          <button onClick={onClose} aria-label="Close menu" className="bouncy p-2 rounded-xl">
            <CloseIcon />
          </button>
        </div>

        <nav className="flex flex-col gap-3 md:mt-2">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={`bouncy flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold
                ${pathname === href ? "bg-brand text-white shadow-lg" : "bg-white/10 text-white/85 hover:bg-white/20"}`}
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
}