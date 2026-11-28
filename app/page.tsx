// import { redirect } from 'next/navigation';
"use client";

// import Sidebar from "./components/Sidebar";
import Mainview from "./components/Mainview";

export default function Home() {
  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-green-50 via-white to-orange-50">
      {/* Top header: app name center */}
    

      {/* Sidebar + Main */}
      <div className="flex flex-1 overflow-hidden">
        {/* <Sidebar /> */}
        <Mainview />
      </div>
    </div>
  );
}