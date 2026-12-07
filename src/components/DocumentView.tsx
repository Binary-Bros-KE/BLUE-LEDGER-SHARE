import { skylightPaymentDeadline } from "@/lib/skylight-payment-deadline";
import { presentDocumentPrices } from "@/lib/document-prices";
import { redactDocumentStorefront } from "@/lib/document-privacy";
import { invoiceNotesLabel, relabeler } from "@/lib/custom-profiles";
import { formatDocumentDate, formatDocumentDateTime } from "@/lib/date";
import { groupItemsBySections } from "@/lib/document-sections";
import { formatCents } from "@/lib/money";
import { taxBreakdownLabel } from "@/lib/tax";
import type { SharedDocument } from "@/lib/types";
import { DocumentActions } from "./DocumentActions";

const DOCUMENT_KIND_LABEL: Record<SharedDocument["documentKind"], string> = {
  receipt: "Receipt",
  invoice: "Invoice",
  quotation: "Quotation",
};

const STATUS_TONE: Record<string, string> = {
  paid: "border-green text-green",
  accepted: "border-green text-green",
  converted: "border-green text-green",
  overdue: "border-red text-red",
  rejected: "border-red text-red",
  expired: "border-red text-red",
  cancelled: "border-red text-red",
  partially_paid: "border-gold text-gold-text",
  sent: "border-blue text-blue",
};

function formatStatus(status: string): string {
  return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function DocumentView({ doc: sourceDoc, token }: { doc: SharedDocument & { customProfiles?: string[] }; token: string }) {
  const doc = presentDocumentPrices(redactDocumentStorefront(sourceDoc, sourceDoc.customProfiles));
  // The business's own wording for this page's labels only, never the document's data.
  const label = relabeler(doc.customProfiles);
  const money = (cents: number | null) => (cents === null ? "-" : formatCents(cents, doc.currency));
  const status = doc.paymentStatus ?? doc.quotationStatus;
  const deadline = doc.documentKind === "invoice" ? skylightPaymentDeadline(doc.customProfiles, doc.paymentStatus ?? "", doc.dueDate, doc.balanceDueCents) : null;
  const statusTone = deadline ? (deadline.overdue ? "border-red-900 bg-red-900 text-white" : "border-blue bg-blue text-white") : status ? (STATUS_TONE[status] ?? "border-navy/30 text-navy/50") : null;

  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <div className="print-doc rounded-lg border border-dashed border-navy/20 bg-white p-6 font-mono text-sm text-navy shadow-sm">
        {doc.businessName && <div className="text-center">
          <p className="text-base font-extrabold">{doc.businessName}</p>
          {doc.physicalAddress && <p className="text-xs text-navy/60">{doc.physicalAddress}</p>}
          {doc.primaryPhone && <p className="text-xs text-navy/60">{doc.primaryPhone}</p>}
          {doc.receiptHeader && <p className="mt-1 text-xs text-navy/60">{doc.receiptHeader}</p>}
        </div>}

        <div className="my-3 flex items-center justify-between border-t border-dashed border-navy/20 pt-3">
          <span className="text-xs font-extrabold tracking-wide uppercase">{label(DOCUMENT_KIND_LABEL[doc.documentKind])}</span>
          {status && statusTone && (
            <span className={`rounded-full border border-dashed px-2 py-0.5 text-[10px] font-extrabold tracking-wide uppercase ${statusTone}`}>
              {deadline?.label ?? formatStatus(status)}
            </span>
          )}
        </div>

        <p className="text-xs leading-relaxed text-navy/70">
          {label(DOCUMENT_KIND_LABEL[doc.documentKind])}: {doc.documentNumber ?? "-"}
          <br />
          Date: {formatDocumentDateTime(doc.dateLabel)}
          {doc.includeBusinessInfo && (
            <>
              <br />
              Served by: {doc.employeeName}
              {doc.branchName && <> · Branch: {doc.branchName}</>}
            </>
          )}
          {doc.customerName && (
            <>
              <br />
              Customer: {doc.customerName}
            </>
          )}
          {doc.dueDate && (
            <>
              <br />
              Due: {formatDocumentDate(doc.dueDate)}
            </>
          )}
          {doc.validUntil && (
            <>
              <br />
              Valid until: {formatDocumentDate(doc.validUntil)}
            </>
          )}
        </p>

        <div className="my-3 border-t border-dashed border-navy/20" />
        <div className="space-y-3">
          {groupItemsBySections(doc.items).map((group) => (
            <div key={group.label ?? "__ungrouped"}>
              {group.label && (
                <p className="mb-1.5 text-[10px] font-extrabold tracking-wide text-navy/50 uppercase">{group.label}</p>
              )}
              <div className="space-y-2">
                {group.items.map((item, index) => (
                  <div key={index} className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-bold">{item.name}</p>
                      <p className="text-xs text-navy/50">
                        {item.quantity} x {money(item.unitPriceCents)}{item.discountAmountCents > 0 && ` - ${money(item.discountAmountCents)} discount`}
                      </p>
                    </div>
                    <p className="flex-none font-bold">{money(item.lineTotalCents)}</p>
                  </div>
                ))}
              </div>
              {group.label && (
                <div className="mt-1 flex justify-between text-xs font-extrabold">
                  <span>{group.label} Subtotal</span>
                  <span>{money(group.subtotalCents)}</span>
                </div>
              )}
            </div>
          ))}
          {doc.extraLines.map((item, index) => (
            <div key={`extra-${index}`} className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-bold">{item.name}</p>
                <p className="text-xs text-navy/50">
                  {item.quantity} x {money(item.unitPriceCents)}{item.discountAmountCents > 0 && ` - ${money(item.discountAmountCents)} discount`}
                </p>
              </div>
              <p className="flex-none font-bold">{money(item.lineTotalCents)}</p>
            </div>
          ))}
        </div>

        <div className="my-3 border-t border-dashed border-navy/20" />
        <div className="space-y-1">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{money(doc.subtotalCents)}</span>
          </div>
          {doc.discountAmountCents > 0 && (
            <div className="flex justify-between">
              <span>Discount</span>
              <span>-{money(doc.discountAmountCents)}</span>
            </div>
          )}
          {doc.includeTaxBreakdown && doc.addedTaxCents > 0 && (
            <div className="flex justify-between">
              <span>Total Tax</span>
              <span>{money(doc.addedTaxCents)}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-extrabold">
            <span>Total</span>
            <span>{money(doc.grandTotalCents)}</span>
          </div>
          {doc.creditedCents ? (
            <div className="flex justify-between">
              <span>Credit Notes</span>
              <span>-{money(doc.creditedCents)}</span>
            </div>
          ) : null}
          {doc.balanceDueCents !== null && doc.balanceDueCents > 0 && (
            <div className="flex justify-between font-bold text-red">
              <span>Balance Due</span>
              <span>{money(doc.balanceDueCents)}</span>
            </div>
          )}
        </div>

        {doc.payments.length > 0 && (
          <>
            <div className="my-3 border-t border-dashed border-navy/20" />
            <p className="mb-1.5 text-[10px] font-extrabold tracking-wide text-navy/50 uppercase">Payments Made</p>
            <div className="space-y-2 text-xs">
              {doc.payments.map((payment, index) => (
                <div key={index} className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold">{payment.paymentMethodName}</p>
                    <p className="text-navy/50">
                      {formatDocumentDate(payment.receivedAt)} · {payment.receivedByName}
                      {payment.reference && ` · Ref: ${payment.reference}`}
                    </p>
                  </div>
                  <p className="flex-none font-bold">{money(payment.amountCents)}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {doc.includeTaxBreakdown && doc.taxBreakdown.length > 0 && (
          <>
            <div className="my-3 border-t border-dashed border-navy/20" />
            <p className="mb-1.5 text-[10px] font-extrabold tracking-wide text-navy/50 uppercase">Tax Breakdown</p>
            <div className="space-y-1 text-xs">
              {doc.taxBreakdown.map((entry) => (
                <div key={`${entry.taxType}:${entry.pricingMode ?? ""}`} className="flex justify-between gap-2">
                  <span className="font-bold">{taxBreakdownLabel(entry.taxType, doc.vatRatePercent, entry.pricingMode)}</span>
                  <span className="text-navy/70">
                    Net {money(entry.netCents)} / Tax {money(entry.taxCents)}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        {(doc.paymentMethodName || doc.paymentReference || doc.amountReceivedCents !== null) && (
          <>
            <div className="my-3 border-t border-dashed border-navy/20" />
            <p className="text-xs leading-relaxed text-navy/70">
              Payment: {doc.paymentMethodName ?? "-"}
              {doc.paymentReference && (
                <>
                  <br />
                  Ref: {doc.paymentReference}
                </>
              )}
              {doc.amountReceivedCents !== null && (
                <>
                  <br />
                  Received: {money(doc.amountReceivedCents)}
                </>
              )}
              {doc.changeGivenCents !== null && doc.changeGivenCents > 0 && (
                <>
                  <br />
                  Change: {money(doc.changeGivenCents)}
                </>
              )}
            </p>
          </>
        )}

        {doc.notes && (
          <>
            <div className="my-3 border-t border-dashed border-navy/20" />
            <p className="mb-1 text-[10px] font-extrabold tracking-wide text-navy/50 uppercase">{doc.documentKind === "invoice" ? invoiceNotesLabel(doc.customProfiles) : "Notes"}</p>
            <p className="whitespace-pre-line text-xs">{doc.notes}</p>
          </>
        )}

        {doc.notesSections.map((section, index) => (
          <div key={index}>
            <div className="my-3 border-t border-dashed border-navy/20" />
            <p className="mb-1 text-[10px] font-extrabold tracking-wide text-navy/50 uppercase">{section.title}</p>
            <p className="whitespace-pre-line text-xs">{section.body}</p>
          </div>
        ))}

        <div className="my-3 border-t border-dashed border-navy/20" />
        <p className="text-center text-xs text-navy/50">{doc.receiptFooter ?? "Thank you for your business!"}</p>
      </div>

      <DocumentActions token={token} />
    </div>
  );
}
