// components/Mainview.tsx
import Link from "next/link";
import { FolderIcon, UploadIcon, BotIcon } from "./Icons";

const cards = [
  { href: "/semester-data", title: "Semester Data", text: "Past papers, solved papers aur notes dekho.", icon: FolderIcon },
  { href: "/upload-data", title: "Upload Data", text: "Naya PDF ya image upload karo.", icon: UploadIcon },
  { href: "/rag-system", title: "RAG System", text: "Under development.", icon: BotIcon },
];

export default function Mainview() {
  return (
    <div>
      <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-green-900">
        Assalam-o-Alaikum 👋
      </h2>
      <p className="mt-1 mb-6 text-sm sm:text-base text-gray-600">
        Apni semester ki study material yahan se dekho aur upload karo.
      </p>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ href, title, text, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-start gap-3 p-4 bg-white border border-green-200 rounded-xl shadow-sm hover:shadow-md active:scale-[0.98] transition"
          >
            <span className="p-2 text-green-700 bg-green-100 rounded-lg">
              <Icon size={22} />
            </span>
            <div>
              <h3 className="font-semibold text-gray-800">{title}</h3>
              <p className="text-sm text-gray-500">{text}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}