export type PricingStatus =
  | "VALID"
  | "NO_PROMO"
  | "INVALID_PROMO"
  | "REJECTED_EMAIL"
  | "REJECTED_MIN_QTY"
  | "REJECTED_STACKING"
  | "CAPPED_AT_5";

export interface QuoteInput {
  basePrice: number;
  quantity: number;
  email: string;
  promoCode?: string;
  promoCodes?: string[];
}

export interface QuoteResult {
  subtotal: number;
  discountAmount: number;
  finalPrice: number;
  appliedPromo: string | null;
  status: PricingStatus;
}

function normalizePromoCodes(input: QuoteInput): string[] {
  const raw = input.promoCodes ?? (input.promoCode ? [input.promoCode] : []);
  return raw.map((code) => code.trim().toUpperCase()).filter(Boolean);
}

export function calculateQuote(input: QuoteInput): QuoteResult {
  if (!Number.isInteger(input.quantity) || input.quantity < 1) {
    throw new RangeError("quantity must be a positive integer");
  }
  if (!Number.isFinite(input.basePrice) || input.basePrice < 0) {
    throw new RangeError("basePrice must be a non-negative number");
  }

  const subtotal = input.basePrice * input.quantity;
  const codes = normalizePromoCodes(input);

  if (codes.length === 0) {
    return {
      subtotal,
      discountAmount: 0,
      finalPrice: subtotal,
      appliedPromo: null,
      status: "NO_PROMO",
    };
  }

  if (codes.length > 1) {
    return {
      subtotal,
      discountAmount: 0,
      finalPrice: subtotal,
      appliedPromo: null,
      status: "REJECTED_STACKING",
    };
  }

  const [code] = codes;

  if (code === "EARLYBIRD") {
    const discountAmount = Math.round(subtotal * 0.1);
    return {
      subtotal,
      discountAmount,
      finalPrice: subtotal - discountAmount,
      appliedPromo: "EARLYBIRD",
      status: "VALID",
    };
  }

  if (code === "STUDENT_BALI") {
    if (!input.email.trim().toLowerCase().endsWith(".ac.id")) {
      return {
        subtotal,
        discountAmount: 0,
        finalPrice: subtotal,
        appliedPromo: null,
        status: "REJECTED_EMAIL",
      };
    }
    const discountAmount = Math.round(subtotal * 0.25);
    return {
      subtotal,
      discountAmount,
      finalPrice: subtotal - discountAmount,
      appliedPromo: "STUDENT_BALI",
      status: "VALID",
    };
  }

  if (code === "COMMUNITY_GROUP") {
    if (input.quantity < 3) {
      return {
        subtotal,
        discountAmount: 0,
        finalPrice: subtotal,
        appliedPromo: null,
        status: "REJECTED_MIN_QTY",
      };
    }
    const discountedTickets = Math.min(input.quantity, 5);
    const discountAmount = Math.round(discountedTickets * input.basePrice * 0.15);
    return {
      subtotal,
      discountAmount,
      finalPrice: subtotal - discountAmount,
      appliedPromo: "COMMUNITY_GROUP",
      status: input.quantity > 5 ? "CAPPED_AT_5" : "VALID",
    };
  }

  return {
    subtotal,
    discountAmount: 0,
    finalPrice: subtotal,
    appliedPromo: null,
    status: "INVALID_PROMO",
  };
}
