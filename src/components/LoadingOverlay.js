"use client";

import { useEffect, useState } from "react";

export default function LoadingOverlay({ show = true, label = "Loading" }) {
  const [dots, setDots] = useState(1);

  useEffect(() => {
    const id = setInterval(() => setDots((d) => (d % 3) + 1), 400);
    return () => clearInterval(id);
  }, []);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center">
      <div className="text-white text-lg font-mono font-medium">
        {label}
        <span className="inline-block w-[3ch] text-left">{'.'.repeat(dots)}</span>
      </div>
    </div>
  );
}
