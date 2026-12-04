import { ArrowDownIcon, ArrowLeftIcon, ArrowUpIcon, PencilIcon } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { InfoTip } from "@/components/ui/info-tip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { shortName } from "@/lib/catalogue/short-name";
import { formatDate, formatMoney, formatQty } from "@/lib/format";
import { getProduct, type ProductDetail } from "@/server/catalogue";

import { MinStockForm } from "./min-stock-form";
import { PartPhoto } from "./part-photo";
import { catalogueHref } from "./product-results";
import { SellingPricePicker } from "./selling-price-picker";

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    // Phone: label on the left, value on the right, one row each. Wider screens: a grid of label-over-value.
    <div className="flex items-baseline justify-between gap-4 sm:flex-col sm:justify-start sm:gap-1">
      <dt className="text-sm text-muted-foreground sm:text-xs">{label}</dt>
      <dd className="flex min-w-0 flex-col items-end gap-0.5 text-right text-sm sm:items-start sm:text-left">{children}</dd>
    </div>
  );
}

/** One airy list row: a title with a small line under it, and a value on the right. No lines or table headers. */
function Row({
  title,
  sub,
  value,
  valueSub,
}: {
  title: React.ReactNode;
  sub?: React.ReactNode;
  value: React.ReactNode;
  valueSub?: React.ReactNode;
}) {
  return (
    <li className="flex items-start justify-between gap-4 text-sm">
      <span className="flex min-w-0 flex-col gap-1">
        <span className="font-medium tabular-nums">{title}</span>
        {sub && <span className="text-xs break-words text-muted-foreground">{sub}</span>}
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1 tabular-nums">
        <span className="font-semibold">{value}</span>
        {valueSub && <span className="text-xs text-muted-foreground">{valueSub}</span>}
      </span>
    </li>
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
    <div className="flex flex-col gap-1 rounded-2xl border border-foreground/[0.07] px-3 py-2.5">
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
    <section className="flex flex-col gap-4" aria-label="Totals">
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
      <CardHeader className="gap-4">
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
            <span className={`mt-1 text-sm font-semibold tabular-nums ${p.stats.left <= 0 ? "text-destructive" : ""}`}>
              {formatQty(p.stats.left)} {p.unit} in stock
            </span>
          </div>
        </div>
        {!p.active && (
          <p className="w-fit rounded-md bg-destructive/10 px-2 py-1 text-sm text-destructive">
            Switched off — hidden from bills and staff searches.
          </p>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-10 max-lg:pt-8 lg:gap-8">
        {/* What is asked most comes first: the price and the stock. Rarely-needed details go last. */}
        <SellingPricePicker
          prices={p.sellingPrices}
          defaultListId={p.defaultPriceListId}
          purchasePrice={p.purchasePrice}
          owner={p.canEdit}
        />

        <section className="flex flex-col gap-4">
          <h3 className="flex items-center gap-1 font-medium">
            Stock by purchase bill
            {p.lots.length > 0 && (
              <InfoTip label="About stock by purchase bill">
                First in, first out: the top row sells first. A sale that runs into the next row is priced at the
                higher row&apos;s price.
              </InfoTip>
            )}
          </h3>
          {p.lots.length === 0 ? (
            <p className="text-sm text-muted-foreground">None in stock.</p>
          ) : (
            <ul className="flex flex-col gap-5">
              {p.lots.map((l, i) => (
                <Row
                  key={`${l.billId ?? "older"}-${i}`}
                  title={
                    <span className="flex flex-wrap items-center gap-2">
                      {l.billId != null ? (
                        <Link href={`/bills/${l.billId}`} className="break-all underline-offset-4 hover:underline">
                          {l.billNo}
                        </Link>
                      ) : (
                        <span className="text-muted-foreground">Older stock</span>
                      )}
                      {i === 0 && <Badge variant="secondary">sells next</Badge>}
                    </span>
                  }
                  sub={l.date ? formatDate(l.date) : null}
                  value={`${formatQty(l.left)} ${p.unit}`}
                  valueSub={`at ${formatMoney(l.cost)}`}
                />
              ))}
            </ul>
          )}
          <MinStockForm productId={p.id} minStock={p.minStock} unit={p.unit} />
        </section>

        <PartTotals stats={p.stats} unit={p.unit} />

        <section className="flex flex-col gap-4">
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
            <ul className="flex flex-col gap-5">
              {p.sales.map((sale) => (
                <Row
                  key={sale.lineId}
                  title={
                    <Link href={`/invoices/${sale.invoiceId}`} className="underline-offset-4 hover:underline">
                      {sale.number}
                    </Link>
                  }
                  sub={
                    <>
                      <span className="whitespace-nowrap">{formatDate(sale.date)}</span> · {sale.customer}
                    </>
                  }
                  value={formatMoney(sale.price)}
                  valueSub={`${formatQty(sale.qty)} ${p.unit}`}
                />
              ))}
            </ul>
          )}
        </section>

        {p.canEdit && (
          <section className="flex flex-col gap-4">
            <h3 className="font-medium">Purchase price history</h3>
            {p.history.length === 0 ? (
              <p className="text-sm text-muted-foreground">No purchases yet.</p>
            ) : (
              <ul className="flex flex-col gap-5">
                {p.history.map((h) => (
                  <Row
                    key={h.id}
                    title={formatDate(h.date)}
                    sub={
                      [h.supplier, h.billRef].filter(Boolean).join(" · ") ||
                      (h.source === "manual" ? "Typed in" : h.source?.replace(/^excel:/, "Imported from ")) ||
                      null
                    }
                    value={<span title={`₹${h.price}`}>{formatMoney(h.price)}</span>}
                  />
                ))}
              </ul>
            )}
          </section>
        )}

        <section className="flex flex-col gap-5">
          <h3 className="font-medium">Details</h3>
          <dl className="flex flex-col gap-5 sm:grid sm:grid-cols-3 sm:gap-6">
            <Fact label="Brand">{p.brand ?? "—"}</Fact>
            <Fact label="Category">
              {/* The part's own category first; the long group it sits in goes small underneath. */}
              <span>{p.category ?? p.categoryGroup ?? "—"}</span>
              {p.category && p.categoryGroup && <span className="text-xs text-muted-foreground">in {p.categoryGroup}</span>}
            </Fact>
            <Fact label="HSN code">{p.hsn ?? "—"}</Fact>
            <Fact label="GST">{p.gstRate != null ? `${p.gstRate}%` : "Default"}</Fact>
            {p.canEdit && (
              <>
                <Fact label="Purchase price (sells next)">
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
        </section>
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
