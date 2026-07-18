export function formatPrice(price: number): string {
  return `₹${price.toFixed(2)}`;
}

export interface Totals {
  subtotal: number;
  tax: number;
  serviceCharge: number;
  grandTotal: number;
}

export function calculateTotals(items: { price: number; quantity: number }[], discount: number): Totals {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.05; // 5% GST
  const serviceCharge = subtotal * 0.05; // 5% Service Charge
  const grandTotal = Math.max(subtotal + tax + serviceCharge - discount, 0);
  
  return {
    subtotal,
    tax,
    serviceCharge,
    grandTotal
  };
}
