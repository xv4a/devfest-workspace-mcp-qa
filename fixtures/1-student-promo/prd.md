# PRD: Student Promo

- **Product:** Bali Tech Pass, ticket pricing (`src/pricing.ts`)
- **Release:** v2.0
- **Status:** Approved for engineering

## 1. Goal

University students in Indonesia can claim a ticket discount automatically at checkout.

## 2. Requirements

### 2.1 `STUDENT_BALI` promo

- **Discount:** 25% off the order subtotal, rounded to the nearest rupiah.
- **Who can use it:** buyers whose email ends with `.ac.id`. Ignore surrounding spaces and letter case.
- **When it applies:** `appliedPromo` is `STUDENT_BALI` and `status` is `VALID`.
- **When the email is not eligible:** charge the full price, with `appliedPromo` set to `null` and `status` set to `REJECTED_EMAIL`.

### 2.2 Keep what already works

- No promo code: full price, `NO_PROMO`.
- `EARLYBIRD`: 10% off, `VALID`.
- Unknown promo code: full price, `INVALID_PROMO`.

## 3. Acceptance

- All existing tests still pass.
- Every test case in the **Test Cases: Student Promo** Sheet has a passing unit test.
