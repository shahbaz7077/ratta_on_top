import Link from "next/link";
import { FolderIcon, UploadIcon, BotIcon } from "./Icons";

const cards = [
  { href: "/semester-data", title: "Semester Data", text: "Past papers, solved papers aur notes dekho.", icon: FolderIcon },
  { href: "/upload-data", title: "Upload Data", text: "Ek saath kai PDF ya images upload karo.", icon: UploadIcon },
  { href: "/rag-system", title: "RAG System", text: "Apni file se sawal poocho.", icon: BotIcon },
];

export default function Mainview() {
  return (
    <div className="w-full">
      <h2 className="text-2xl md:text-4xl font-extrabold text-title">Assalam-o-Alaikum 👋</h2>
      <p className="mt-2 mb-8 text-muted">Apni semester ki study material yahan se dekho aur upload karo.</p>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ href, title, text, icon: Icon }, i) => (
          <div key={href} className="pop-in" style={{ animationDelay: `${i * 90}ms` }}>
            <Link href={href} className="card bouncy flex h-full items-start gap-4 p-5 hover:border-accent">
              <span className="p-3 text-white rounded-2xl bg-brand">
                <Icon size={24} />
              </span>
              <div>
                <h3 className="font-bold text-text">{title}</h3>
                <p className="text-sm text-muted">{text}</p>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}