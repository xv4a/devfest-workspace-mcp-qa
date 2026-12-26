# PRD: Community Group Promo

- **Product:** Bali Tech Pass, ticket pricing (`src/pricing.ts`)
- **Release:** v2.1
- **Status:** Approved for engineering

## 1. Goal

Local developer communities can buy tickets together and get a group discount automatically at checkout.

## 2. Requirements

### 2.1 `COMMUNITY_GROUP` promo

- **Discount:** 15% off, rounded to the nearest rupiah.
- **Minimum:** 3 tickets. With fewer, charge the full price, with `appliedPromo` set to `null` and `status` set to `REJECTED_MIN_QTY`.
- **3 to 5 tickets:** discount every ticket. `appliedPromo` is `COMMUNITY_GROUP` and `status` is `VALID`.
- **More than 5 tickets:** discount only the first 5 and charge full price for the rest. `appliedPromo` is `COMMUNITY_GROUP` and `status` is `CAPPED_AT_5`.

### 2.2 One promo per order

- If an order has more than one promo code, charge the full price, with `appliedPromo` set to `null` and `status` set to `REJECTED_STACKING`.

### 2.3 Keep what already works

- `STUDENT_BALI`, `EARLYBIRD`, unknown codes, and orders with no promo code behave as they do today.

## 3. Acceptance

- All existing tests still pass.
- Every test case in the **Test Cases: Community Group Promo** Sheet has a passing unit test.
