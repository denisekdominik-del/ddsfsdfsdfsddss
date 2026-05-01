"use client";

import { useEffect, useState } from "react";

export function AnimatedBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#0b1024] via-[#150b2e] to-[#05060f]" />
      <div className="absolute -top-32 -left-24 h-[36rem] w-[36rem] rounded-full bg-indigo-500/30 blur-3xl animate-blob-1" />
      <div className="absolute top-1/3 -right-24 h-[40rem] w-[40rem] rounded-full bg-fuchsia-500/25 blur-3xl animate-blob-2" />
      <div className="absolute bottom-0 left-1/4 h-[32rem] w-[32rem] rounded-full bg-cyan-400/20 blur-3xl animate-blob-3" />
      <div className="absolute inset-0 opacity-[0.08] mix-blend-overlay [background-image:radial-gradient(rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:22px_22px]" />
    </div>
  );
}

export function CursorGlow() {
  const [pos, setPos] = useState({ x: -500, y: -500 });
  useEffect(() => {
    const onMove = (e: MouseEvent) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-[5]"
      style={{
        background: `radial-gradient(600px circle at ${pos.x}px ${pos.y}px, rgba(167,139,250,0.10), transparent 60%)`,
        transition: "background 80ms linear",
      }}
    />
  );
}
