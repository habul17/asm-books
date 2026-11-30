"use client";

import { RefreshCwIcon } from "lucide-react";
import { useRef, useState, useTransition } from "react";

import { replaceDocumentAction } from "@/app/(app)/documents/actions";
import { Button } from "@/components/ui/button";
import { shrinkImage } from "@/lib/bills/shrink-image";
import { DOCUMENT_MAX_BYTES } from "@/lib/documents/documents";

/** Room left for the form fields that travel with the file. */
const UPLOAD_MAX_BYTES = DOCUMENT_MAX_BYTES - 100 * 1024;

/**
 * Owner only. Swaps the file for a new photo or PDF, keeping the document's name, folder
 * and links. Asks once more before the old file is removed for good.
 */
export function ReplaceDocumentButton({ id }: { id: number }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<File | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const replace = (original: File) => {
    setMessage(null);
    startTransition(async () => {
      const file = await shrinkImage(original, UPLOAD_MAX_BYTES);
      if (file.size > UPLOAD_MAX_BYTES) {
        setMessage({ ok: false, text: "This file is too big. Use a file under 4 MB." });
        return;
      }
      const form = new FormData();
      form.set("file", file);
      try {
        const result = await replaceDocumentAction(id, form);
        if (result.error) setMessage({ ok: false, text: result.error });
        else {
          setPicked(null);
          setMessage({ ok: true, text: "File replaced." });
        }
      } catch {
        setMessage({ ok: false, text: "Could not replace the file. Check your internet and try again." });
      }
    });
  };

  return (
    <div className="flex flex-col gap-2 text-sm">
      {picked ? (
        <div className="flex flex-col gap-2 rounded-2xl border border-foreground/[0.07] p-3">
          <p>
            Replace the file with <span className="font-medium break-all">{picked.name}</span>? The old file will be
            removed for good. The name, folder and links stay the same.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" disabled={pending} onClick={() => replace(picked)}>
              <RefreshCwIcon /> {pending ? "Replacing…" : "Replace file"}
            </Button>
            <Button type="button" variant="ghost" size="sm" disabled={pending} onClick={() => setPicked(null)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => inputRef.current?.click()}>
          <RefreshCwIcon /> Replace file
        </Button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*,application/pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) {
            setMessage(null);
            setPicked(file);
          }
        }}
      />
      {message && (
        <p role={message.ok ? "status" : "alert"} className={message.ok ? "text-good" : "text-destructive"}>
          {message.text}
        </p>
      )}
    </div>
  );
}
