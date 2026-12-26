import assert from "node:assert/strict";
import test from "node:test";
import { calculateQuote } from "../src/pricing.ts";

test("returns full subtotal when no promo code is provided", () => {
  const result = calculateQuote({
    basePrice: 200_000,
    quantity: 2,
    email: "putu@devfestbali.id",
  });

  assert.equal(result.subtotal, 400_000);
  assert.equal(result.discountAmount, 0);
  assert.equal(result.finalPrice, 400_000);
  assert.equal(result.appliedPromo, null);
  assert.equal(result.status, "NO_PROMO");
});

test("applies 10% EARLYBIRD discount across all tickets", () => {
  const result = calculateQuote({
    basePrice: 200_000,
    quantity: 3,
    email: "putu@devfestbali.id",
    promoCode: "earlybird",
  });

  assert.equal(result.subtotal, 600_000);
  assert.equal(result.discountAmount, 60_000);
  assert.equal(result.finalPrice, 540_000);
  assert.equal(result.appliedPromo, "EARLYBIRD");
  assert.equal(result.status, "VALID");
});

test("returns INVALID_PROMO with full price for unrecognized promo codes", () => {
  const result = calculateQuote({
    basePrice: 200_000,
    quantity: 1,
    email: "putu@devfestbali.id",
    promoCode: "UNKNOWN_CODE",
  });

  assert.equal(result.finalPrice, 200_000);
  assert.equal(result.discountAmount, 0);
  assert.equal(result.appliedPromo, null);
  assert.equal(result.status, "INVALID_PROMO");
});
