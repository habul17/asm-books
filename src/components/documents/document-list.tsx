import { ExternalLinkIcon, FileTextIcon, ImageIcon, LockIcon } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DOCUMENT_FOLDERS, formatBytes, isDocumentFolder } from "@/lib/documents/documents";
import { formatDate } from "@/lib/format";
import { searchDocuments, type DocumentFilters, type DocumentListItem } from "@/server/documents";

const folderName = (key: string) => (isDocumentFolder(key) ? DOCUMENT_FOLDERS[key] : "Other");
/** The day a document was added, as a date in India. */
const addedOn = (at: Date) => at.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

/** `open`: each row also gets an Open button that shows the file itself straight away. */
export function DocumentRows({ items, open = false }: { items: DocumentListItem[]; open?: boolean }) {
  return (
    <ul className="flex flex-col divide-y divide-foreground/[0.07] glass rounded-3xl overflow-hidden">
      {items.map((d) => {
        const Icon = d.mimeType === "application/pdf" ? FileTextIcon : ImageIcon;
        return (
          <li key={d.id} className="flex items-center">
            <Link
              href={`/documents/${d.id}`}
              className="grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1 px-4 py-4 sm:px-5 hover:bg-foreground/[0.04]"
            >
              <Icon className="row-span-2 size-5 text-muted-foreground" aria-hidden />
              <span className="flex min-w-0 items-center gap-1.5 font-medium">
                <span className="break-words">{d.title}</span>
                {d.ownerOnly && <LockIcon className="size-3.5 shrink-0 text-muted-foreground" aria-label="Owner only" />}
              </span>
              <span className="text-right text-xs text-muted-foreground tabular-nums">{formatBytes(d.size)}</span>
              <span className="text-[0.8125rem] leading-snug break-words text-muted-foreground">
                {folderName(d.folder)} · <span className="whitespace-nowrap">{formatDate(d.docDate ?? addedOn(d.createdAt))}</span>
                {d.billNo && <> · bill {d.billNo}</>}
                {d.expenseNumber && <> · expense {d.expenseNumber}</>}
                {d.paymentNumber && <> · payment {d.paymentNumber}</>}
                {d.vendorPaymentNumber && <> · payment made {d.vendorPaymentNumber}</>}
                {d.purchaseReturnNumber && <> · return {d.purchaseReturnNumber}</>}
                {d.invoiceNumber && <> · invoice {d.invoiceNumber}</>}
                {d.purchaseOrderNumber && <> · order {d.purchaseOrderNumber}</>}
              </span>
              <span className="text-right text-xs text-muted-foreground">{d.uploadedByName}</span>
            </Link>
            {open && (
              <a
                href={`/documents/${d.id}/file`}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({ variant: "outline", size: "sm", className: "mr-3 shrink-0" })}
              >
                <ExternalLinkIcon /> Open
                <span className="sr-only"> {d.title}</span>
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export async function DocumentList({ filters }: { filters: DocumentFilters }) {
  const { count, items } = await searchDocuments(filters);
  return (
    <section aria-label="Documents" className="flex flex-col gap-2">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {count === items.length ? `${count} document${count === 1 ? "" : "s"}` : `Showing ${items.length} of ${count}`}
      </p>
      {items.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-foreground/15 p-8 text-center text-sm text-muted-foreground">
          {filters.query || filters.folder !== "all"
            ? "No documents match."
            : "No documents yet. Upload a photo or PDF of a bill, a receipt or any shop paper."}
        </p>
      ) : (
        <DocumentRows items={items} />
      )}
    </section>
  );
}

export function DocumentListSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-64 rounded-3xl" />
    </div>
  );
}
