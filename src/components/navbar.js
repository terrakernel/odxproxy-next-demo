"use client";

import Link from "next/link";

export default function Navbar({
  title,
  status,
  actions = [],
  back,
  theme = "light",
  className = "",
}) {
  const themeCls =
    theme === "dark"
      ? "bg-slate-800 text-white border-b"
      : "bg-white border-b";

  return (
    <div className={`sticky top-0 z-10 ${themeCls} px-4 py-3 ${className}`}>
      <div className="flex items-center justify-between">
        {/* LEFT SIDE */}
        <div className="flex items-center gap-3">
          {/* Home */}
          <Link
            href="/"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border hover:shadow"
            aria-label="Home"
            title="Home"
          >
            <span role="img" aria-hidden>🏠</span>
          </Link>

          {/* Back */}
          {back?.href && (
            <Link
              href={back.href}
              className="text-sm opacity-80 hover:opacity-100 hover:underline flex items-center gap-1"
            >
              <span aria-hidden>←</span>
              {back.label ?? "Back"}
            </Link>
          )}

          {/* Title + status */}
          <h1 className="text-xl font-semibold">{title}</h1>
          {status ? <span className="text-xs opacity-70">{status}</span> : null}
        </div>

        {/* RIGHT SIDE ACTIONS */}
        <div className="flex items-center gap-2">
          {actions.map((a, i) =>
            a?.type === "link" && a.href ? (
              <Link
                key={i}
                href={a.href}
                className={`rounded-md border px-3 py-1.5 text-sm hover:shadow ${a.className || ""}`}
              >
                {a.label}
              </Link>
            ) : (
              <button
                key={i}
                onClick={a?.onClick}
                disabled={a?.disabled}
                className={`rounded-md border px-3 py-1.5 text-sm hover:shadow disabled:opacity-60 ${a?.className || ""}`}
              >
                {a?.label}
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
