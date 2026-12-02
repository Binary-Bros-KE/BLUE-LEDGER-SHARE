import { redactDocumentStorefront } from "@/lib/document-privacy";
import { hasProfileFeature } from "@/lib/custom-profiles";
import type { SharedDeliveryNote } from "@/lib/types";
import { DocumentActions } from "./DocumentActions";
import { FormDeliveryNote } from "./FormDeliveryNote";

export function DeliveryNoteView({ doc: sourceDoc, token }: { doc: SharedDeliveryNote & { customProfiles?: string[] }; token: string }) {
  const doc = redactDocumentStorefront(sourceDoc, sourceDoc.customProfiles);
  const townCountry = [doc.town, doc.country].filter(Boolean).join(", ");

  // The business's own delivery-note form (custom profile feature "formDeliveryNote").
  if (hasProfileFeature(doc.customProfiles, "formDeliveryNote")) {
    return (
      <div className="mx-auto max-w-xl px-4 py-8">
        <div className="print-doc rounded-lg bg-white p-5 shadow-sm">
          <FormDeliveryNote note={doc} />
        </div>
        <DocumentActions token={token} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <div className="print-doc rounded-lg border border-dashed border-navy/20 bg-white p-6 font-mono text-sm text-navy shadow-sm">
        {doc.businessName && <div className="text-center">
          <p className="text-base font-extrabold">{doc.businessName}</p>
          {doc.physicalAddress && <p className="text-xs text-navy/60">{doc.physicalAddress}</p>}
          {doc.primaryPhone && <p className="text-xs text-navy/60">{doc.primaryPhone}</p>}
        </div>}

        <div className="my-3 flex items-center justify-between border-t border-dashed border-navy/20 pt-3">
          <span className="text-xs font-extrabold tracking-wide uppercase">Delivery Note</span>
          <span
            className={`rounded-full border border-dashed px-2 py-0.5 text-[10px] font-extrabold tracking-wide uppercase ${
              doc.isDelivered ? "border-green text-green" : "border-gold text-gold-text"
            }`}
          >
            {doc.isDelivered ? "Delivered" : "Pending"}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-navy/70">
          Delivery Note: {doc.deliveryNoteNumber}
          <br />
          {doc.sourceDocumentLabel}: {doc.sourceDocumentNumber ?? "-"}
          <br />
          Date: {new Date(doc.dateLabel).toLocaleString()}
        </p>

        <div className="my-3 border-t border-dashed border-navy/20" />
        <p className="text-[11px] font-extrabold tracking-wide uppercase text-navy/50">Deliver To</p>
        <p className="mt-1 text-xs leading-relaxed text-navy/70">
          <span className="font-bold text-navy">{doc.recipientName}</span>
          <br />
          {doc.deliveryAddress}
          {townCountry && (
            <>
              <br />
              {townCountry}
            </>
          )}
          {doc.deliveryNotes && (
            <>
              <br />
              Notes: {doc.deliveryNotes}
            </>
          )}
        </p>

        {(doc.goods ?? []).length > 0 && (
          <>
            <div className="my-3 border-t border-dashed border-navy/20" />
            <p className="text-[11px] font-extrabold tracking-wide uppercase text-navy/50">Goods</p>
            <div className="mt-1 divide-y divide-dotted divide-navy/15">
              {(doc.goods ?? []).map((good, index) => (
                <div key={index} className="flex items-baseline justify-between gap-3 py-1.5">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-navy">{good.name}</p>
                    {good.detail && <p className="text-[11px] text-navy/50">{good.detail}</p>}
                  </div>
                  <p className="flex-none text-xs font-bold text-navy">{good.quantity}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {doc.riderName &&
          [
            { name: doc.riderName, phone: doc.riderPhone, company: doc.riderCompany, vehicleDescription: doc.riderVehicleDescription },
            ...(doc.otherRiderDetails ?? []),
          ].map((rider, index, all) => (
            <div key={index}>
              <div className="my-3 border-t border-dashed border-navy/20" />
              <p className="text-[11px] font-extrabold tracking-wide uppercase text-navy/50">{all.length > 1 ? `Rider ${index + 1}` : "Rider"}</p>
              <p className="mt-1 text-xs leading-relaxed text-navy/70">
                <span className="font-bold text-navy">{rider.name}</span>
                {rider.phone && (
                  <>
                    <br />
                    {rider.phone}
                  </>
                )}
                {rider.company && (
                  <>
                    <br />
                    {rider.company}
                  </>
                )}
                {rider.vehicleDescription && (
                  <>
                    <br />
                    {rider.vehicleDescription}
                  </>
                )}
              </p>
            </div>
          ))}

        <div className="my-3 border-t border-dashed border-navy/20" />
        <p className="text-center text-xs text-navy/50">No pricing shown — see the {doc.sourceDocumentLabel.toLowerCase()} for payment details.</p>
      </div>

      <DocumentActions token={token} />
    </div>
  );
}
