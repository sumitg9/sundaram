"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { X, Flame, Package, Clock, MessageSquarePlus, ArrowRight } from "lucide-react";
import type { Product } from "@/types/database";
import { formatSupplyStatus } from "@/lib/utils";

interface QuickViewDialogProps {
  product: Product | null;
  onClose: () => void;
  onEnquire: (product: Product) => void;
}

export function QuickViewDialog({
  product,
  onClose,
  onEnquire,
}: QuickViewDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (product) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [product]);

  // Progressive enhancement fallback for light-dismiss when closedby isn't supported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  const primaryImage =
    product?.images?.find((i) => i.is_primary) ?? product?.images?.[0];

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="quick-view-title"
      onClose={onClose}
      className="m-auto w-[min(94vw,48rem)] rounded-2xl border border-gold/30 bg-ivory-light p-0 text-charcoal shadow-2xl"
    >
      {product && (
        <div className="grid md:grid-cols-2 overflow-hidden">
          <div className="relative aspect-4/3 md:aspect-auto md:min-h-80 bg-plum-deep">
            <Image
              src={primaryImage?.image_url || "/images/cat-meditative.jpg"}
              alt={primaryImage?.alt_text || product.name}
              fill
              sizes="(max-width: 768px) 94vw, 384px"
              className="object-cover"
            />
          </div>

          <div className="p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-plum">
                    {product.category?.name || product.fragrance_family}
                  </p>
                  <h1
                    id="quick-view-title"
                    className="font-serif text-2xl sm:text-3xl font-semibold text-plum-deep mt-0.5"
                  >
                    {product.name}
                  </h1>
                  <p className="text-xs font-mono text-muted mt-1">
                    SKU: {product.sku}
                  </p>
                </div>

                <form method="dialog">
                  <button
                    type="submit"
                    autoFocus
                    aria-label="Close quick view"
                    className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-border-warm text-charcoal hover:bg-ivory"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              </div>

              <p className="text-sm leading-relaxed text-charcoal/85">
                {product.short_description}
              </p>

              {product.fragrance_notes.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {product.fragrance_notes.map((note) => (
                    <span
                      key={note}
                      className="rounded-full bg-ivory px-2.5 py-1 text-xs font-medium text-plum border border-border-warm"
                    >
                      {note}
                    </span>
                  ))}
                </div>
              )}

              <dl className="grid grid-cols-2 gap-3 rounded-xl bg-ivory p-3.5 text-xs border border-border-warm">
                <div className="flex items-start gap-2">
                  <Clock className="h-4 w-4 text-plum shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="text-muted">Burn Time</dt>
                    <dd className="font-semibold text-charcoal">
                      {product.burn_time || "Standard"}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Package className="h-4 w-4 text-plum shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="text-muted">Supply</dt>
                    <dd className="font-semibold text-jade">
                      {formatSupplyStatus(product.supply_status)}
                    </dd>
                  </div>
                </div>
                {product.show_wholesale_info && product.moq && (
                  <div className="col-span-2 flex items-start gap-2 border-t border-border-warm pt-2">
                    <Flame className="h-4 w-4 text-terracotta shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <dt className="text-muted">Wholesale MOQ</dt>
                      <dd className="font-semibold text-charcoal">
                        {product.moq}
                      </dd>
                    </div>
                  </div>
                )}
              </dl>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  const selected = product;
                  dialogRef.current?.close();
                  onEnquire(selected);
                }}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-plum px-4 py-2.5 text-sm font-semibold text-ivory-light transition hover:bg-plum-deep"
              >
                <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
                Enquire Now
              </button>
              <Link
                href={`/products/${product.slug}`}
                onClick={() => dialogRef.current?.close()}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-plum/25 px-4 py-2.5 text-sm font-semibold text-plum hover:bg-ivory"
              >
                View Details
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
