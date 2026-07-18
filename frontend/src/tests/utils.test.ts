import { describe, test, expect } from "vitest";
import { formatPrice, calculateTotals } from "../utils/format";

describe("Frontend Math & Format Utilities", () => {
  test("formatPrice formats number to Indian Rupee representation", () => {
    expect(formatPrice(100)).toBe("₹100.00");
    expect(formatPrice(250.5)).toBe("₹250.50");
    expect(formatPrice(0)).toBe("₹0.00");
  });

  test("calculateTotals computes subtotal, 5% GST, 5% service charge, and flat discount", () => {
    const items = [
      { price: 100, quantity: 2 }, // 200
      { price: 50, quantity: 1 }   // 50
    ];
    
    // subtotal = 250
    // tax = 12.5 (5%)
    // serviceCharge = 12.5 (5%)
    // grandTotal = 250 + 12.5 + 12.5 - 20 = 255
    const totals = calculateTotals(items, 20);
    
    expect(totals.subtotal).toBe(250);
    expect(totals.tax).toBe(12.5);
    expect(totals.serviceCharge).toBe(12.5);
    expect(totals.grandTotal).toBe(255);
  });

  test("calculateTotals prevents negative grand totals", () => {
    const items = [{ price: 50, quantity: 1 }];
    const totals = calculateTotals(items, 100); // Discount exceeds total
    expect(totals.grandTotal).toBe(0);
  });
});
