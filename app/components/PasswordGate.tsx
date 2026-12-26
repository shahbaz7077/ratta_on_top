"use client";

import { useState } from "react";
import { LockIcon } from "./Icons";

// sirf UI lock hai, asli security nahi
const PASSWORD = "1234";

export default function PasswordGate({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  const [value, setValue] = useState("");
  const [tries, setTries] = useState(0);

  if (unlocked) return <div className="pop-in">{children}</div>;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value === PASSWORD) return setUnlocked(true);
    setTries((n) => n + 1);
    setValue("");
  };

  return (
    <div className="flex items-center justify-center min-h-full">
      {/* key badalne se shake dobara chalta hai */}
      <form
        key={tries}
        onSubmit={submit}
        className={`card flex flex-col items-center gap-4 w-full max-w-sm p-8 text-center ${tries ? "shake" : "pop-in"}`}
      >
        <span className="p-4 text-white rounded-full bg-brand">
          <LockIcon size={28} />
        </span>
        <h2 className="text-xl font-bold text-title">Password chahiye</h2>
        <input
          autoFocus
          type="password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Password"
          aria-label="Password"
          className="field text-center"
        />
        {tries > 0 && <p className="text-sm text-red-500">Ghalat password, dobara try karo.</p>}
        <button type="submit" className="btn btn-primary bouncy w-full">
          Unlock
        </button>
      </form>
    </div>
  );
}