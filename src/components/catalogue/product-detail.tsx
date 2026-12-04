import { ArrowDownIcon, ArrowLeftIcon, ArrowUpIcon, PencilIcon } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { InfoTip } from "@/components/ui/info-tip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { calmCase } from "@/lib/catalogue/calm-case";
import { shortName } from "@/lib/catalogue/short-name";
import { formatDate, formatMoney, formatQty } from "@/lib/format";
import { getProduct, type ProductDetail } from "@/server/catalogue";

import { MinStockForm } from "./min-stock-form";
import { PartPhoto } from "./part-photo";
import { catalogueHref } from "./product-results";
import { SellingPricePicker } from "./selling-price-picker";

function Fact({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    // Phone: label on the left, value on the right, one row each. Wider screens: a grid of label-over-value.
    <div className="flex items-baseline justify-between gap-4 sm:flex-col sm:justify-start sm:gap-1">
      <dt className="text-sm text-muted-foreground sm:text-xs">{label}</dt>
      <dd className="flex min-w-0 flex-col items-end gap-0.5 text-right text-sm sm:items-start sm:text-left">{children}</dd>
    </div>
  );
}

function PriceChange({ change, against = "previous" }: { change: number | null; against?: string }) {
  if (change == null || Math.abs(change) < 0.005) return null;
  const up = change > 0;
  const Icon = up ? ArrowUpIcon : ArrowDownIcon;
  return (
    <span className={up ? "text-destructive" : "text-emerald-600 dark:text-emerald-400"}>
      <Icon className="inline size-3.5" aria-hidden />
      <span className="sr-only">{up ? "Up" : "Down"}</span> {formatMoney(Math.abs(change))} vs {against}
    </span>
  );
}

/** Pieces bought, sold and left, with amounts for the owner. */
function PartTotals({ stats, unit }: { stats: ProductDetail["stats"]; unit: string }) {
  const tile = (label: string, qty: number, amount: number | null, amountLabel: string) => (
    <div className="flex flex-col gap-1 rounded-2xl border border-foreground/[0.07] px-3.5 py-3.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="flex flex-col">
        <span className="text-lg font-semibold tabular-nums">
          {formatQty(qty)} <span className="text-sm font-normal text-muted-foreground">{unit}</span>
        </span>
        {amount != null && (
          <span className="text-xs text-muted-foreground tabular-nums">
            {amountLabel} {formatMoney(amount)}
          </span>
        )}
      </dd>
    </div>
  );
  return (
    <section className="flex flex-col gap-5" aria-label="Totals">
      <h3 className="flex items-center gap-1 font-medium">
        Totals
        {stats.spent != null && <InfoTip label="About the totals">Amounts are before GST. Returns are taken off.</InfoTip>}
      </h3>
      <dl className="grid grid-cols-3 gap-2.5">
        {tile("Bought", stats.bought, stats.spent, "Cost")}
        {tile("Sold", stats.sold, stats.earned, "Sales")}
        {tile("In stock", stats.left, stats.stockValue, "Worth")}
      </dl>
      {stats.byHand !== 0 && (
        <p className="text-xs text-muted-foreground">
          {stats.byHand > 0 ? "+" : "−"}
          {formatQty(Math.abs(stats.byHand))} {unit} {stats.byHand > 0 ? "added" : "taken off"} by hand (opening stock
          or stock checks).
        </p>
      )}
    </section>
  );
}

export async function ProductDetailPanel({ id, query }: { id: number; query: string }) {
  const p = await getProduct(id);
  if (!p) {
    return (
      <p className="rounded-3xl border border-dashed border-foreground/15 p-8 text-center text-sm text-muted-foreground">
        This product could not be found.{" "}
        <Link href={catalogueHref(query)} className="underline underline-offset-4">
          Back to results
        </Link>
      </p>
    );
  }

  return (
    // Phones: no outer box, so the part's details use the whole width. Laptops keep the card beside the list.
    <Card className="max-lg:rounded-none max-lg:border-0 max-lg:bg-transparent max-lg:shadow-none max-lg:backdrop-filter-none max-lg:[--card-spacing:--spacing(1)] lg:sticky lg:top-6">
      <CardHeader className="gap-6">
        {/* Back on the left, Edit on the right, so the name below gets the full width. */}
        <div className="flex min-h-8 items-center justify-between gap-3">
          <Link
            href={catalogueHref(query)}
            scroll={false}
            className="-my-2.5 flex w-fit items-center gap-1 py-2.5 text-sm text-muted-foreground hover:text-foreground lg:invisible"
          >
            <ArrowLeftIcon className="size-4" /> Back to results
          </Link>
          {p.canEdit && (
            <Link
              href={`/catalogue/${p.id}/edit`}
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "shrink-0",
              })}
            >
              <PencilIcon /> Edit
            </Link>
          )}
        </div>
        {/* Like the search result: the photo, with the part no and name beside it. */}
        <div className="flex items-center gap-4">
          {p.photo ? (
            <a href={`/photos/${p.photo}`} target="_blank" rel="noopener" className="shrink-0" title="Open the photo">
              <PartPhoto photo={p.photo} className="size-20" />
              <span className="sr-only">Open the photo of {p.partNo}</span>
            </a>
          ) : (
            <PartPhoto photo={null} className="size-20" />
          )}
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-sm font-medium text-muted-foreground tabular-nums">{p.partNo}</span>
            <CardTitle className="text-lg leading-snug break-words">{shortName(p.description, p.category)}</CardTitle>
          </div>
        </div>
        {!p.active && (
          <p className="w-fit rounded-md bg-destructive/10 px-2 py-1 text-sm text-destructive">
            Switched off — hidden from bills and staff searches.
          </p>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-12 max-lg:pt-4 lg:gap-8">
        <dl className="mt-6 flex flex-col gap-6 sm:grid sm:grid-cols-3 sm:gap-6">
          <Fact label="Brand">{p.brand ?? "—"}</Fact>
          <Fact label="Category">
            {/* The part's own category; the long group it sits in is behind the (i). */}
            <span className="flex items-baseline gap-1">
              {/* The (i) goes in front, so the name lines up on the right with the other values. */}
              {p.category && p.categoryGroup && (
                <InfoTip label="Category group" className="self-center">
                  In {calmCase(p.categoryGroup)}
                </InfoTip>
              )}
              <span>{calmCase(p.category ?? p.categoryGroup ?? "—")}</span>
            </span>
          </Fact>
          <Fact label="HSN code">{p.hsn ?? "—"}</Fact>
          <Fact label="GST">{p.gstRate != null ? `${p.gstRate}%` : "Default"}</Fact>
          {p.canEdit && (
            <>
              <Fact
                label={
                  <span className="flex items-center gap-1">
                    Purchase price
                    <InfoTip label="About the purchase price">
                      What was paid for the stock that sells next: the top row in Stock by purchase bill.
                    </InfoTip>
                  </span>
                }
              >
                <strong className="tabular-nums" title={p.purchasePrice != null ? `₹${p.purchasePrice}` : undefined}>
                  {formatMoney(p.purchasePrice)}
                </strong>
                <span className="text-xs whitespace-nowrap">
                  <PriceChange change={p.sellsNextChange} against="price list" />
                </span>
              </Fact>
              <Fact label="Reference price list">
                <span className="tabular-nums">{formatMoney(p.referencePrice)}</span>
              </Fact>
            </>
          )}
        </dl>

        <PartTotals stats={p.stats} unit={p.unit} />

        {p.lots.length > 0 && (
          <section className="flex flex-col gap-5">
            <h3 className="flex items-center gap-1 font-medium">
              Stock by purchase bill
              <InfoTip label="About stock by purchase bill">
                First in, first out: the top row sells first. A sale that runs into the next row is priced at the
                higher row&apos;s price.
              </InfoTip>
            </h3>
            <Table className="max-lg:[&_td]:py-4 max-lg:[&_th]:pb-3">
              <TableHeader>
                <TableRow>
                  <TableHead>Bill</TableHead>
                  <TableHead className="max-sm:hidden">Date</TableHead>
                  <TableHead className="text-right">Left</TableHead>
                  <TableHead className="text-right">Bought at</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {p.lots.map((l, i) => (
                  <TableRow key={`${l.billId ?? "older"}-${i}`}>
                    <TableCell className="whitespace-normal">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        {l.billId != null ? (
                          <Link
                            href={`/bills/${l.billId}`}
                            className="break-all underline-offset-4 hover:underline"
                          >
                            {l.billNo}
                          </Link>
                        ) : (
                          <span className="text-muted-foreground">Older stock</span>
                        )}
                        {i === 0 && <Badge variant="secondary">sells next</Badge>}
                      </span>
                      {l.date && (
                        <span className="block text-xs text-muted-foreground sm:hidden">{formatDate(l.date)}</span>
                      )}
                    </TableCell>
                    <TableCell className="max-sm:hidden">{l.date ? formatDate(l.date) : "—"}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatQty(l.left)} {p.unit}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{formatMoney(l.cost)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        )}

        <MinStockForm productId={p.id} minStock={p.minStock} unit={p.unit} />

        <SellingPricePicker
          prices={p.sellingPrices}
          defaultListId={p.defaultPriceListId}
          purchasePrice={p.purchasePrice}
          owner={p.canEdit}
        />

        <section className="flex flex-col gap-5">
          <h3 className="flex items-center gap-1 font-medium">
            Recent sales
            {p.sales.length > 0 && (
              <InfoTip label="About recent sales">
                {p.sales.length >= 20 ? "The latest 20 sales. " : ""}Price is per piece after discount, before GST.
              </InfoTip>
            )}
          </h3>
          {p.sales.length === 0 ? (
            <p className="text-sm text-muted-foreground">Not sold yet.</p>
          ) : (
            <Table className="max-lg:[&_td]:py-4 max-lg:[&_th]:pb-3">
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead className="max-sm:hidden">Date</TableHead>
                  <TableHead className="max-sm:hidden">Customer</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {p.sales.map((s) => (
                  <TableRow key={s.lineId}>
                    <TableCell className="max-sm:whitespace-normal">
                      <Link href={`/invoices/${s.invoiceId}`} className="whitespace-nowrap underline-offset-4 hover:underline">
                        {s.number}
                      </Link>
                      <span className="block text-xs break-words text-muted-foreground sm:hidden">
                        {formatDate(s.date)} · {s.customer}
                      </span>
                    </TableCell>
                    <TableCell className="max-sm:hidden">{formatDate(s.date)}</TableCell>
                    <TableCell className="whitespace-normal text-muted-foreground max-sm:hidden">{s.customer}</TableCell>
                    <TableCell className="text-right align-top tabular-nums sm:align-middle">{formatQty(s.qty)}</TableCell>
                    <TableCell className="text-right align-top tabular-nums sm:align-middle">{formatMoney(s.price)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </section>

        {p.canEdit && (
          <section className="flex flex-col gap-5">
            <h3 className="font-medium">Purchase price history</h3>
            <Table className="max-lg:[&_td]:py-4 max-lg:[&_th]:pb-3">
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="max-sm:hidden">Supplier / Bill</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {p.history.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-muted-foreground">
                      No purchases yet
                    </TableCell>
                  </TableRow>
                ) : (
                  p.history.map((h) => {
                    const from =
                      [h.supplier, h.billRef].filter(Boolean).join(" · ") ||
                      (h.source === "manual" ? "Typed in" : h.source?.replace(/^excel:/, "Imported from ")) ||
                      "—";
                    return (
                      <TableRow key={h.id}>
                        <TableCell className="max-sm:whitespace-normal">
                          {formatDate(h.date)}
                          <span className="block text-xs break-words text-muted-foreground sm:hidden">{from}</span>
                        </TableCell>
                        <TableCell className="text-right align-top tabular-nums sm:align-middle" title={`₹${h.price}`}>
                          {formatMoney(h.price)}
                        </TableCell>
                        <TableCell className="text-muted-foreground max-sm:hidden">{from}</TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </section>
        )}
      </CardContent>
    </Card>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="flex flex-col gap-4 glass rounded-3xl p-6">
      <Skeleton className="h-6 w-2/3" />
      <div className="grid grid-cols-3 gap-4">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-10" />
        ))}
      </div>
      <Skeleton className="h-40 rounded-3xl" />
    </div>
  );
}
