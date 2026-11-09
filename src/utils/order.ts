// One price and one payment story for every surface: product pages, cards, the
// JSON-LD offer, the Merchant feed, the checkout and the order API.
//
// Owner's decisions, 2026-10-23: minimum order 100 sleeves, $0.30 per sleeve, free US shipping;
// payment by PayPal invoice or bank transfer invoice after the proof is
// approved. Production starts when the invoice is paid. No cards on the site,
// no cash on delivery (the checkout does not offer it).

export const PACK_QTY = 100;
export const PACK_PRICE = 30;
export const MAX_PACKS = 50;
export const money = (n: number) => `$${n.toFixed(2)}`;
/** Per-sleeve entry price shown on product pages instead of a pack total (owner 2026-11-01). */
export const UNIT_PRICE = money(PACK_PRICE / PACK_QTY);
/** "$0.30 per sleeve": the `{unit}` token in page copy (listing pages, owner 2026-11-01). */
export const UNIT_LINE = `${UNIT_PRICE} per sleeve`;
export const UNIT_FROM_LINE = `Starting from ${UNIT_PRICE} per sleeve`;

/** Orders ship to the US only, free (owner 2026-10-02; US-only confirmed 2026-10-31). */
export const SHIP_COUNTRIES = [{ code: 'US', name: 'United States' }];

export type PaymentId = 'paypal' | 'bank';
export const PAYMENT_METHODS: { id: PaymentId; name: string; detail: string }[] = [
  {
    id: 'paypal',
    name: 'PayPal invoice',
    detail:
      'We email a PayPal invoice once you approve your free digital proof. Pay with your PayPal balance or any card PayPal accepts. Production starts when the invoice is paid.',
  },
  {
    id: 'bank',
    name: 'Bank transfer invoice',
    detail:
      'We email an invoice with our bank details once you approve your free digital proof. Production starts when the transfer clears.',
  },
];
