"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

const segBase: React.CSSProperties = {
  flex: 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
  padding: 8,
  border: "none",
  borderRadius: 8,
  fontSize: 13,
  fontWeight: 600,
  transition: "all .15s",
};
const segOn: React.CSSProperties = {
  ...segBase,
  background: "var(--surface)",
  color: "var(--text)",
  boxShadow: "var(--shadow-sm)",
};
const segOff: React.CSSProperties = { ...segBase, background: "transparent", color: "var(--text-3)" };

/** Inline script in <head> to set the theme before paint (no flash). */
export function ThemeScript() {
  const js = `(function(){try{var t=localStorage.getItem('theme')||'light';document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;
  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const t = (document.documentElement.getAttribute("data-theme") as Theme) || "light";
    setTheme(t);
  }, []);

  function apply(t: Theme) {
    setTheme(t);
    document.documentElement.setAttribute("data-theme", t);
    try {
      localStorage.setItem("theme", t);
    } catch {}
  }

  return (
    <div
      style={{
        display: "flex",
        background: "var(--surface-2)",
        borderRadius: 11,
        padding: 4,
        marginBottom: 14,
      }}
    >
      <button onClick={() => apply("light")} style={theme === "light" ? segOn : segOff}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
        Light
      </button>
      <button onClick={() => apply("dark")} style={theme === "dark" ? segOn : segOff}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
        Dark
      </button>
    </div>
  );
}
