import "./globals.css";
import Sidebar from "./components/Sidebar";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="h-screen flex flex-col bg-gradient-to-br from-green-50 via-white to-orange-50">
          <header className="h-16 flex items-center justify-center bg-gradient-to-r from-green-800 via-green-700 to-green-800 shadow-md">
            <h1 className="text-2xl font-extrabold tracking-[0.3em] text-white">
              NOTES ON THE LINE
            </h1>
          </header>

          <div className="flex flex-1 overflow-hidden">
            <Sidebar />
            <main className="flex-1 h-full overflow-y-auto p-6">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}