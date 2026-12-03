"use client";

import { Trash2Icon } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";

import { deleteShareExpense, type ActionState } from "@/app/(app)/profit-share/actions";
import { Button } from "@/components/ui/button";

const CONFIRM_MS = 4000;

/** Delete needs two taps. Deletes an expense unless another delete action is given. */
export function DeleteShareExpenseButton({
  id,
  action = deleteShareExpense,
  label = "Delete expense",
  note = "Deleting takes it off every month, past months too. To stop it from now on, set an end date instead.",
}: {
  id: string;
  action?: (id: string) => Promise<ActionState>;
  label?: string;
  note?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [armed, setArmed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function onDelete() {
    if (!armed) {
      setArmed(true);
      setError(null);
      timer.current = setTimeout(() => setArmed(false), CONFIRM_MS);
      return;
    }
    clearTimeout(timer.current);
    setArmed(false);
    startTransition(async () => {
      const result = await action(id);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Button type="button" variant={armed ? "destructive" : "outline"} size="sm" disabled={pending} onClick={onDelete}>
        <Trash2Icon /> {armed ? "Tap again to delete" : label}
      </Button>
      <p className="text-xs text-muted-foreground">{note}</p>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
