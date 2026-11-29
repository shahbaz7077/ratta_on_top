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
      {/* Mobile backdrop: bahar tap karne se menu band */}
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-green-950 text-white p-4 shadow-xl
          transition-transform duration-200
          md:static md:z-auto md:translate-x-0 md:h-full
          ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex justify-end mb-2 md:hidden">
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="p-2 rounded-lg active:bg-green-800"
          >
            <CloseIcon />
          </button>
        </div>

        <nav className="flex flex-col gap-2 md:mt-2">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition
                  ${
                    active
                      ? "bg-green-500 text-white shadow-md"
                      : "bg-green-700/40 text-green-100 hover:bg-green-600/60"
                  }`}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}