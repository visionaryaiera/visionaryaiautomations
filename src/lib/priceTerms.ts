// Price clarity lines shown under the pricing cards. Owner-decided business rules only:
// leave a value null until the owner confirms it – a null line is simply not shown.
export const PRICE_TERMS: { gst: string | null; payment: string | null } = {
  /** e.g. "Prices exclude GST (18% added on the invoice)." – owner to confirm */
  gst: null,
  /** e.g. "Payment: 50% advance to start, 50% at go-live." – owner to confirm */
  payment: null,
};
