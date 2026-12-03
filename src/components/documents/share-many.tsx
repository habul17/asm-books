"use client";

import { Share2Icon } from "lucide-react";
import { useState } from "react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { formatDate, formatMoney } from "@/lib/format";

export interface ShareRow {
  id: number;
  number: string;
  date: string;
  name: string;
  amount: number;
  /** Where its PDF is made, e.g. "/invoices/12/pdf". */
  pdf: string;
  /** The file name in the share sheet, without ".pdf". */
  fileName: string;
  /** Why it cannot be picked, e.g. "No file attached". */
  blocked?: string;
  cancelled?: boolean;
}

/** One phone share can carry this many files; more is split into a second share. */
const MAX_FILES = 50;
/** PDFs made at the same time: quick, without overloading the server. */
const AT_ONCE = 3;

type Stage = { kind: "idle" } | { kind: "making"; done: number; total: number } | { kind: "ready"; files: File[]; failed: string[] } | { kind: "error"; message: string };

const safeName = (s: string) => `${s.replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-|-$/g, "")}.pdf`;

/**
 * A list to tick several invoices or bills and send all their PDFs at once, through
 * the phone's share sheet (WhatsApp and the rest). Where files cannot be shared, they download.
 */
export function ShareMany({ rows, what }: { rows: ShareRow[]; what: string }) {
  const pickable = rows.filter((r) => !r.blocked && !r.cancelled);
  const [picked, setPicked] = useState<Set<number>>(() => new Set());
  const [stage, setStage] = useState<Stage>({ kind: "idle" });
  const busy = stage.kind === "making";
  const allPicked = pickable.length > 0 && pickable.every((r) => picked.has(r.id));

  const toggle = (id: number) => {
    setStage({ kind: "idle" }); // PDFs made for the old picks are dropped.
    setPicked((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const send = async (files: File[], failed: string[]) => {
    if (navigator.canShare?.({ files })) {
      try {
        await navigator.share({ files });
        setStage({ kind: "idle" });
      } catch (error) {
        const name = error instanceof DOMException ? error.name : "";
        // The phone allows sharing only straight after a tap; making the PDFs takes longer.
        if (name === "NotAllowedError") setStage({ kind: "ready", files, failed });
        else if (name === "AbortError") setStage({ kind: "idle" });
        else setStage({ kind: "error", message: "Could not open sharing. Please try again." });
      }
      return;
    }
    for (const file of files) {
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    }
    setStage(failed.length ? { kind: "ready", files: [], failed } : { kind: "idle" });
  };

  const make = async () => {
    const chosen = rows.filter((r) => picked.has(r.id));
    const files: (File | null)[] = new Array(chosen.length).fill(null);
    let done = 0;
    let next = 0;
    setStage({ kind: "making", done, total: chosen.length });
    const worker = async () => {
      while (next < chosen.length) {
        const i = next++;
        // Tried twice; one that still fails is left out and named below, so the rest still go.
        for (let attempt = 0; attempt < 2 && files[i] == null; attempt++) {
          try {
            const response = await fetch(chosen[i].pdf, { cache: "no-store" });
            if (response.ok) {
              files[i] = new File([await response.blob()], safeName(chosen[i].fileName), { type: "application/pdf" });
            }
          } catch {
            // Network blip: tried again.
          }
        }
        done++;
        setStage({ kind: "making", done, total: chosen.length });
      }
    };
    await Promise.all(Array.from({ length: Math.min(AT_ONCE, chosen.length) }, worker));
    const made = files.filter((f): f is File => f != null);
    const failed = chosen.filter((_, i) => files[i] == null).map((r) => r.number);
    if (made.length === 0) {
      setStage({ kind: "error", message: "Could not make the PDFs. Please check the internet and try again." });
      return;
    }
    await send(made, failed);
  };

  const count = picked.size;
  const tooMany = count > MAX_FILES;

  return (
    <div className="flex flex-col gap-3 pb-28">
      <div className="flex items-center justify-between gap-3 px-1">
        <p className="text-sm text-muted-foreground">
          {rows.length === 0 ? `No ${what} in these dates.` : `${rows.length} ${what} · ${count} picked`}
        </p>
        {pickable.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => {
              setStage({ kind: "idle" });
              setPicked(allPicked ? new Set() : new Set(pickable.slice(0, MAX_FILES).map((r) => r.id)));
            }}
          >
            {allPicked ? "Clear all" : pickable.length > MAX_FILES ? `Pick first ${MAX_FILES}` : "Pick all"}
          </Button>
        )}
      </div>

      {rows.length > 0 && (
        <ul className="glass divide-y divide-foreground/[0.07] overflow-hidden rounded-3xl">
          {rows.map((r) => {
            const off = Boolean(r.blocked) || r.cancelled;
            return (
              <li key={r.id}>
                <label
                  className={cn(
                    "flex min-h-16 items-center gap-3 px-4 py-3 sm:px-5",
                    off ? "opacity-60" : "cursor-pointer hover:bg-foreground/[0.04]",
                  )}
                >
                  <input
                    type="checkbox"
                    className="size-5 shrink-0 accent-tint"
                    checked={picked.has(r.id)}
                    disabled={off || busy}
                    onChange={() => toggle(r.id)}
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="truncate font-medium">{r.name}</span>
                      <span className={cn("shrink-0 font-semibold tabular-nums", r.cancelled && "font-normal line-through")}>
                        {formatMoney(r.amount)}
                      </span>
                    </span>
                    <span className="text-xs text-muted-foreground">
                      <span className="font-mono">{r.number}</span> · {formatDate(r.date)}
                      {r.cancelled ? " · Cancelled" : r.blocked ? ` · ${r.blocked}` : ""}
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}

      <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] z-20 px-4 md:bottom-6">
        <div className="glass mx-auto flex max-w-xl flex-col gap-2 rounded-3xl p-3 shadow-lg">
          {stage.kind === "ready" && stage.failed.length > 0 && (
            <p role="alert" className="text-sm text-destructive">
              Could not make: {stage.failed.join(", ")}. Share them from their own page.
            </p>
          )}
          {stage.kind === "error" && (
            <p role="alert" className="text-sm text-destructive">
              {stage.message}
            </p>
          )}
          {tooMany && <p className="text-sm text-destructive">Pick up to {MAX_FILES} at a time.</p>}
          <Button
            type="button"
            disabled={count === 0 || busy || tooMany}
            onClick={() => (stage.kind === "ready" && stage.files.length ? send(stage.files, []) : make())}
          >
            <Share2Icon />
            {stage.kind === "making"
              ? `Making PDFs… ${stage.done} of ${stage.total}`
              : stage.kind === "ready" && stage.files.length
                ? `${stage.files.length} PDFs ready, tap to share`
                : count === 0
                  ? "Pick what to share"
                  : `Share ${count} PDF${count === 1 ? "" : "s"}`}
          </Button>
        </div>
      </div>
    </div>
  );
}
