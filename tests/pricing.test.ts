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

test("TC-01: student with a campus email gets 25% off", () => {
  const result = calculateQuote({
    basePrice: 200_000,
    quantity: 1,
    email: "made@unud.ac.id",
    promoCode: "STUDENT_BALI",
  });

  assert.equal(result.finalPrice, 150_000);
  assert.equal(result.status, "VALID");
  assert.equal(result.appliedPromo, "STUDENT_BALI");
});

test("TC-02: buyer with a regular email pays full price", () => {
  const result = calculateQuote({
    basePrice: 200_000,
    quantity: 1,
    email: "alex@gmail.com",
    promoCode: "STUDENT_BALI",
  });

  assert.equal(result.finalPrice, 200_000);
  assert.equal(result.status, "REJECTED_EMAIL");
  assert.equal(result.appliedPromo, null);
});

test("TC-03: campus email in capital letters still works", () => {
  const result = calculateQuote({
    basePrice: 200_000,
    quantity: 2,
    email: "KADEK@UNUD.AC.ID",
    promoCode: "STUDENT_BALI",
  });

  assert.equal(result.finalPrice, 300_000);
  assert.equal(result.status, "VALID");
  assert.equal(result.appliedPromo, "STUDENT_BALI");
});

test("TC-04: lookalike campus email is rejected", () => {
  const result = calculateQuote({
    basePrice: 200_000,
    quantity: 1,
    email: "sari@unud.ac.id.example.com",
    promoCode: "STUDENT_BALI",
  });

  assert.equal(result.finalPrice, 200_000);
  assert.equal(result.status, "REJECTED_EMAIL");
  assert.equal(result.appliedPromo, null);
});

test("TC-05: group of 4 gets 15% off every ticket", () => {
  const result = calculateQuote({
    basePrice: 200_000,
    quantity: 4,
    email: "komang@dev.id",
    promoCode: "COMMUNITY_GROUP",
  });

  assert.equal(result.finalPrice, 680_000);
  assert.equal(result.status, "VALID");
  assert.equal(result.appliedPromo, "COMMUNITY_GROUP");
});

test("TC-06: group of 2 is too small and pays full price", () => {
  const result = calculateQuote({
    basePrice: 200_000,
    quantity: 2,
    email: "komang@dev.id",
    promoCode: "COMMUNITY_GROUP",
  });

  assert.equal(result.finalPrice, 400_000);
  assert.equal(result.status, "REJECTED_MIN_QTY");
  assert.equal(result.appliedPromo, null);
});

test("TC-07: group of 6 gets the discount on 5 tickets only", () => {
  const result = calculateQuote({
    basePrice: 200_000,
    quantity: 6,
    email: "komang@dev.id",
    promoCode: "COMMUNITY_GROUP",
  });

  assert.equal(result.finalPrice, 1_050_000);
  assert.equal(result.status, "CAPPED_AT_5");
  assert.equal(result.appliedPromo, "COMMUNITY_GROUP");
});

test("TC-08: two promo codes together are rejected", () => {
  const result = calculateQuote({
    basePrice: 200_000,
    quantity: 3,
    email: "made@unud.ac.id",
    promoCodes: ["STUDENT_BALI", "COMMUNITY_GROUP"],
  });

  assert.equal(result.finalPrice, 600_000);
  assert.equal(result.status, "REJECTED_STACKING");
  assert.equal(result.appliedPromo, null);
});

test("Boundary: group of 3 gets the discount", () => {
  const result = calculateQuote({
    basePrice: 200_000,
    quantity: 3,
    email: "komang@dev.id",
    promoCode: "COMMUNITY_GROUP",
  });

  assert.equal(result.finalPrice, 510_000);
  assert.equal(result.status, "VALID");
  assert.equal(result.appliedPromo, "COMMUNITY_GROUP");
});

test("Boundary: group of 5 gets the discount without the cap", () => {
  const result = calculateQuote({
    basePrice: 200_000,
    quantity: 5,
    email: "komang@dev.id",
    promoCode: "COMMUNITY_GROUP",
  });

  assert.equal(result.finalPrice, 850_000);
  assert.equal(result.status, "VALID");
  assert.equal(result.appliedPromo, "COMMUNITY_GROUP");
});
