import Link from "next/link";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="grid place-items-center py-24">
      <GlassCard className="max-w-md text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white/5 border border-white/10">
          <Compass className="h-6 w-6 text-slate-300" />
        </div>
        <h2 className="mt-4 text-xl font-semibold">404 — lost in the cards</h2>
        <p className="mt-2 text-sm text-slate-400">
          The page you were looking for doesn’t exist.
        </p>
        <div className="mt-5">
          <Link href="/">
            <Button>Back home</Button>
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
