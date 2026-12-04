import { ArrowLeftIcon, PlusIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cn } from "cn";

import { deleteMoneyEntryAction } from "@/app/(app)/banking/actions";
import { CancelMoneyEntryForm } from "@/components/banking/cancel-money-entry-form";
import { DeleteButton } from "@/components/forms/delete-button";
import { OwnerGate, OwnerOnlyBlock } from "@/components/layout/owner-gate";
import { Badge } from "@/components/ui/badge";
import { buttonVariants, PRIMARY_PILL } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MONEY_KIND_INFO } from "@/lib/banking/entries";
import { formatDate, formatMoney } from "@/lib/format";
import { PAYMENT_MODE_LABELS } from "@/lib/payments/validation";
import { getMoneyEntry } from "@/server/money-entries";

export const metadata: Metadata = { title: "Banking entry" };

async function Entry({ params }: { params: PageProps<"/banking/[id]">["params"] }) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id <= 0) notFound();
  const entry = await getMoneyEntry(id);
  if (!entry) notFound();
  const info = MONEY_KIND_INFO[entry.kind];
  const final = entry.status === "final";
  const rows: [string, string][] = [
    ["Date", formatDate(entry.date)],
    [
      info.flow === "in" ? "Received by" : info.flow === "out" ? "Paid by" : "Moved",
      entry.mode ? PAYMENT_MODE_LABELS[entry.mode] : entry.kind === "deposit" ? "Cash box → bank" : "Bank → cash box",
    ],
    ...(entry.party ? [[info.party || "Name", entry.party] as [string, string]] : []),
    ...(entry.reference ? [["Reference", entry.reference] as [string, string]] : []),
    ...(entry.notes ? [["Notes", entry.notes] as [string, string]] : []),
    ...(entry.createdByName ? [["Entered by", entry.createdByName] as [string, string]] : []),
    ...(!final && entry.cancelReason ? [["Cancelled because", entry.cancelReason] as [string, string]] : []),
  ];

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 max-md:*:grow">
        <h1 className="mr-auto flex flex-wrap items-center gap-2 text-[1.75rem] leading-tight font-bold tracking-tight md:text-[2.125rem]">
          {info.label}
          {!final && <Badge variant="destructive">cancelled</Badge>}
        </h1>
        <Link href="/banking/new" className={cn(buttonVariants({ size: "sm" }), PRIMARY_PILL)}>
          <PlusIcon /> Another entry
        </Link>
      </div>
      <p className={`text-3xl font-semibold tabular-nums ${final ? "" : "line-through opacity-60"}`}>{formatMoney(entry.amount)}</p>
      <dl className="divide-y divide-foreground/[0.07] glass rounded-3xl overflow-hidden">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-4 px-4 py-2.5">
            <dt className="shrink-0 text-sm text-muted-foreground">{label}</dt>
            <dd className="min-w-0 text-right whitespace-pre-line">{value}</dd>
          </div>
        ))}
      </dl>
      {final && <CancelMoneyEntryForm id={entry.id} />}
      <OwnerOnlyBlock>
        <DeleteButton noun="entry" action={deleteMoneyEntryAction.bind(null, entry.id)} />
      </OwnerOnlyBlock>
    </>
  );
}

export default function MoneyEntryPage({ params }: PageProps<"/banking/[id]">) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 md:gap-6">
      <Link href="/banking" className="-my-2.5 flex w-fit items-center gap-1 py-2.5 text-sm text-muted-foreground hover:text-foreground md:my-0 md:py-0">
        <ArrowLeftIcon className="size-4" /> Banking
      </Link>
      <OwnerGate what="see Banking" fallback={<Skeleton className="h-72 rounded-3xl" />}>
        <Entry params={params} />
      </OwnerGate>
    </div>
  );
}
