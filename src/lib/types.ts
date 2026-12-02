export type PricedDocumentKind = "receipt" | "invoice" | "quotation";

export type SharedLineItem = {
  name: string;
  quantity: number;
  unitPriceCents: number;
  discountAmountCents: number;
  lineTotalCents: number;
  /** Client request: groups this line under a named section (e.g. "Lighting") on the document —
   * null for every service-charge/delivery-fee line and for any product line that never opted
   * into a section. Mirrors SERVER's SharedLineItem["sectionLabel"]. */
  sectionLabel: string | null;
};

/** One titled free-text block below an invoice/quotation's items (e.g. "Installation
 * Instructions") — mirrors SERVER's SharedNotesSection. */
export type SharedNotesSection = {
  title: string;
  body: string;
};

export type TaxType = "vat" | "exempted" | "zero_rated";

export type TaxPricingMode = "inclusive" | "exclusive";

export type TaxBreakdownEntry = {
  taxType: TaxType;
  /** Which pricing mode this row's lines used — "vat" splits into a separate row per mode present.
   * Always null for exempted/zero-rated. */
  pricingMode: TaxPricingMode | null;
  netCents: number;
  taxCents: number;
  grossCents: number;
};

/** Full payment history — only invoices populate this as a table; receipts/quotations leave it
 * empty and keep using the single-payment fields below (paymentMethodName/amountReceivedCents/etc). */
export type SharedPayment = {
  receivedAt: string;
  paymentMethodName: string;
  reference: string | null;
  receivedByName: string;
  amountCents: number;
};

export type SharedDocument = {
  documentKind: PricedDocumentKind;
  businessName: string;
  physicalAddress: string | null;
  primaryPhone: string | null;
  receiptHeader: string | null;
  receiptFooter: string | null;
  currency: string;
  documentNumber: string | null;
  dateLabel: string;
  employeeName: string;
  branchName: string;
  customerName: string | null;
  items: SharedLineItem[];
  extraLines: SharedLineItem[];
  subtotalCents: number;
  discountAmountCents: number;
  taxAmountCents: number;
  /** The subset of taxAmountCents actually ADDED to reach grandTotalCents (exclusive-priced lines
   * only) — what the "Total Tax" summary row shows, computed once server-side. */
  addedTaxCents: number;
  taxBreakdown: TaxBreakdownEntry[];
  /** Whether the Tax Breakdown section should actually render on this document — see SERVER's
   * Sale/Quotation Prisma model doc comment for the same field. taxBreakdown itself is always
   * present regardless. */
  includeTaxBreakdown: boolean;
  /** Whether this document shows ANY shop identity — see SERVER's Sale/Quotation Prisma model doc
   * comment for the same field. When false, businessName/etc. already come through as a generic
   * heading with everything else null/empty — this flag itself isn't needed by any render logic
   * here, just carried through for type parity with SERVER's SharedDocumentResult. */
  includeBusinessInfo: boolean;
  vatRatePercent: number;
  grandTotalCents: number;
  payments: SharedPayment[];
  paymentMethodName: string | null;
  paymentReference: string | null;
  amountReceivedCents: number | null;
  changeGivenCents: number | null;
  /** invoiceNotes for a sale, notes for a quotation — same free-text field, different column name
   * per source table. Was missing from this type entirely (a pre-existing gap — only the PDF
   * template rendered notes; the on-screen web view never did), closed while adding notesSections
   * below since a titled notes section needs the plain notes field's own display too. */
  notes: string | null;
  /** Client request: any number of additional titled note blocks below notes — see
   * SharedNotesSection's own doc comment. Defaults to []. */
  notesSections: SharedNotesSection[];
  dueDate: string | null;
  balanceDueCents: number | null;
  /** Approved credit notes on an invoice (absent on documents shared before credit notes). */
  creditedCents?: number | null;
  paymentStatus: string | null;
  validUntil: string | null;
  quotationStatus: string | null;
};

/** Mirrors SERVER's SharedDeliveryNoteResult — deliberately carries no fee/cost figures, same as
 * DESKTOP's own DeliveryNoteViewModel. */
export type SharedDeliveryNote = {
  documentKind: "delivery_note";
  /** The document's customer, and a Customer Order Request's planned delivery date (absent from an older server). */
  customerName?: string | null;
  plannedDeliveryDate?: string | null;
  /** Logistic Details entered when the goods were dispatched (absent from an older server). */
  logistics?: { mode?: string; vehicleNo?: string; driverName?: string; deliveryDate?: string; deliveryTime?: string; customerPhone?: string; customerPhone2?: string; contactPhone?: string; contactPhone2?: string } | null;
  businessName: string;
  physicalAddress: string | null;
  primaryPhone: string | null;
  deliveryNoteNumber: string;
  sourceDocumentLabel: string;
  sourceDocumentNumber: string | null;
  dateLabel: string;
  recipientName: string;
  country: string | null;
  town: string | null;
  deliveryAddress: string;
  deliveryNotes: string | null;
  riderName: string | null;
  riderPhone: string | null;
  riderCompany: string | null;
  riderVehicleDescription: string | null;
  /** The goods it carries, no prices (absent from an older server). */
  goods?: Array<{ name: string; detail: string | null; quantity: string }>;
  /** Riders going out with the main one, in full (absent from an older server). */
  otherRiderDetails?: Array<{ name: string; phone: string | null; company: string | null; vehicleDescription: string | null }>;
  isDelivered: boolean;
  deliveredAt: string | null;
};

export type SharedStatementInvoiceLine = {
  id: string;
  invoiceNumber: string | null;
  invoiceDate: string | null;
  dueDate: string | null;
  grandTotalCents: number;
  amountPaidCents: number;
  balanceDueCents: number;
  paymentStatus: string;
};

/** Mirrors SERVER's SharedStatementResult — every invoice a customer hasn't fully paid off yet,
 * recomputed live, no table of its own. Not tied to one storefront (a customer's invoices can span
 * several), so businessName/etc. are always the tenant-wide default. */
export type SharedStatement = {
  documentKind: "statement";
  businessName: string;
  physicalAddress: string | null;
  primaryPhone: string | null;
  currency: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  creditLimitCents: number | null;
  generatedAt: string;
  invoices: SharedStatementInvoiceLine[];
  totalInvoicedCents: number;
  totalPaidCents: number;
  totalOutstandingCents: number;
};

/** Mirrors SERVER's SharedCreditNoteResult (share-service.ts). */
export type SharedCreditNote = {
  documentKind: "credit_note";
  businessName: string;
  physicalAddress: string | null;
  primaryPhone: string | null;
  currency: string;
  creditNoteNumber: string;
  issuedAt: string;
  againstKind: "invoice" | "receipt";
  againstNumber: string | null;
  customerName: string | null;
  reason: string;
  approvedByName: string | null;
  items: Array<{ name: string; quantity: number; unitPriceCents: number; lineTotalCents: number }>;
  totalCents: number;
  balanceReductionCents: number;
  refundCents: number;
  invoiceBalanceCents: number | null;
};

/** Every shared document also carries the business's custom profiles (lib/custom-profiles.ts), so the
 * page shows the business's own wording for its labels (never for the document's data). */
type WithProfiles = { customProfiles?: string[] };

export type SharedResult = (SharedDocument | SharedDeliveryNote | SharedStatement | SharedCreditNote) & WithProfiles;
