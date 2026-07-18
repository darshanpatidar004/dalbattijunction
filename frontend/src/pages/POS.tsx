import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiClient } from "../api/client";
import { Button, Card, CardContent, Badge, useToast, Dialog, Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../components/ui";
import { Search, Plus, Minus, Trash, ShoppingCart, User, Phone, Printer, CheckCircle, CreditCard, Layers } from "lucide-react";

interface POSItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

export default function POS() {
  const toast = useToast();

  // Search & Filter
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [clickedItemId, setClickedItemId] = useState<number | null>(null);
  const [mobileView, setMobileView] = useState<"menu" | "cart">("menu");
  const [billingItems, setBillingItems] = useState<POSItem[]>([]);

  // Quick keyboard entry billing
  const [quickSearchText, setQuickSearchText] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const quickInputRef = React.useRef<HTMLInputElement>(null);
  const [tableId, setTableId] = useState<string>("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [checkoutResult, setCheckoutResult] = useState<any>(null);

  // Fetch Tables
  const { data: tables = [] } = useQuery({
    queryKey: ["pos-tables"],
    queryFn: async () => {
      const res = await apiClient.get("/tables");
      return res.data;
    },
  });

  // Fetch Categories
  const { data: categories = [] } = useQuery({
    queryKey: ["pos-categories"],
    queryFn: async () => {
      const res = await apiClient.get("/categories");
      return res.data;
    },
  });

  // Fetch Menu Items
  const { data: menuItems = [] } = useQuery({
    queryKey: ["pos-menu-items", selectedCategory, searchQuery],
    queryFn: async () => {
      let url = "/menu?is_available=true";
      if (selectedCategory) url += `&category_id=${selectedCategory}`;
      if (searchQuery) url += `&query=${encodeURIComponent(searchQuery)}`;
      const res = await apiClient.get(url);
      return res.data;
    },
  });

  // Add Item
  const addItem = (item: any) => {
    setClickedItemId(item.id);
    setTimeout(() => {
      setClickedItemId(null);
    }, 200);

    setBillingItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { id: item.id, name: item.name, price: item.price, quantity: 1 }];
    });
  };

  const handleSelectSuggestion = (item: any) => {
    addItem(item);
    setQuickSearchText("");
    setSuggestions([]);
    setTimeout(() => {
      quickInputRef.current?.focus();
    }, 50);
  };

  // Adjust quantities
  const updateQty = (id: number, amount: number) => {
    setBillingItems((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + amount } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id: number) => {
    setBillingItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Financial Calculations
  const subtotal = billingItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.05; // 5% GST
  const serviceCharge = subtotal * 0.05; // 5% Service Charge
  const grandTotal = Math.max(subtotal + tax + serviceCharge - discountAmount, 0);

  // Mutation to complete Billing Check
  const createBillingMutation = useMutation({
    mutationFn: async (orderData: any) => {
      const res = await apiClient.post("/orders", orderData);
      return res.data;
    },
    onSuccess: (data) => {
      setCheckoutResult(data);
      setBillingItems([]);
      setTableId("");
      setCustomerName("");
      setCustomerPhone("");
      setCustomerEmail("");
      setDiscountAmount(0);
      toast.success("Order and invoice generated successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.detail || "Billing checkout failed");
    },
  });

  const handleCheckout = () => {
    if (billingItems.length === 0) {
      toast.warning("Billing list is empty");
      return;
    }

    // Phone validation (exactly 10 digits if provided)
    if (customerPhone && !/^\d{10}$/.test(customerPhone.trim())) {
      toast.error("Customer phone number must be exactly 10 digits (e.g. 9876543210).");
      return;
    }
    
    // Construct items payload
    const items = billingItems.map((i) => ({
      menu_item_id: i.id,
      quantity: i.quantity,
      notes: "",
    }));

    createBillingMutation.mutate({
      table_id: tableId ? parseInt(tableId) : null,
      customer_name: customerName || "Counter Customer",
      customer_phone: customerPhone || "0000000000",
      customer_email: customerEmail || null,
      payment_method: paymentMethod,
      discount_amount: discountAmount,
      items: items,
    });
  };

  const triggerPrint = () => {
    window.print();
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 py-4 flex flex-col md:grid md:grid-cols-12 gap-6 md:h-[calc(100vh-100px)] md:overflow-hidden overflow-y-auto">
      {/* Mobile Tab Switcher */}
      <div className="md:hidden flex bg-muted/60 p-1 rounded-xl border border-border/40 shrink-0 mb-2">
        <button
          onClick={() => setMobileView("menu")}
          className={`flex-1 py-2 text-center text-xs font-black rounded-lg transition-all cursor-pointer ${
            mobileView === "menu" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Food Menu
        </button>
        <button
          onClick={() => setMobileView("cart")}
          className={`flex-1 py-2 text-center text-xs font-black rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            mobileView === "cart" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Invoice Bill
          {billingItems.length > 0 && (
            <span className="bg-primary text-primary-foreground px-2 py-0.5 rounded-full text-[9px] font-black leading-none">
              {billingItems.reduce((acc, curr) => acc + curr.quantity, 0)}
            </span>
          )}
        </button>
      </div>

      {/* 1. Menu and Categories (7 Cols) */}
      <div className={`md:col-span-7 flex flex-col space-y-4 md:h-full md:overflow-hidden ${mobileView === "menu" ? "flex" : "hidden md:flex"}`}>
        {/* Header / Search */}
        <div className="bg-card border border-border p-4 rounded-xl shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" /> POS Counter
          </h2>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search food by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-9 pr-4 bg-background border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
            />
          </div>
        </div>

        {/* Categories Carousel */}
        <div className="flex gap-2 overflow-x-auto pb-1 shrink-0">
          <Button
            size="sm"
            variant={selectedCategory === null ? "primary" : "outline"}
            onClick={() => setSelectedCategory(null)}
            className="rounded-full shrink-0"
          >
            All Items
          </Button>
          {categories.map((c: any) => (
            <Button
              key={c.id}
              size="sm"
              variant={selectedCategory === c.id ? "primary" : "outline"}
              onClick={() => setSelectedCategory(c.id)}
              className="rounded-full shrink-0"
            >
              {c.name}
            </Button>
          ))}
        </div>

        {/* Menu Grid */}
        <div className="flex-1 md:overflow-y-auto pr-1">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {menuItems.map((item: any) => (
              <Card
                key={item.id}
                onClick={() => addItem(item)}
                className={`hover:border-primary/50 cursor-pointer select-none bg-card hover:shadow-md flex flex-col justify-between transition-all transform ${
                  clickedItemId === item.id 
                    ? "scale-95 border-green-500 bg-green-500/10 ring-2 ring-green-500/40 duration-100" 
                    : "duration-300"
                }`}
              >
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-1.5">
                    <span className={`p-0.5 rounded border flex items-center justify-center ${item.is_veg ? "border-green-500/80 bg-green-500/5" : "border-red-500/80 bg-red-500/5"}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${item.is_veg ? "bg-green-600" : "bg-red-600"}`} />
                    </span>
                    <h4 className="font-bold text-sm text-foreground line-clamp-1">{item.name}</h4>
                  </div>
                  <p className="text-[11px] text-muted-foreground line-clamp-2">{item.description}</p>
                </div>
                <div className="px-4 py-3 border-t border-border/50 bg-muted/15 flex justify-between items-center">
                  <span className="text-xs text-muted-foreground font-semibold">Price:</span>
                  <span className="font-extrabold text-sm text-primary">₹{item.price}</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Billing Summary, Customer info and Actions (5 Cols) */}
      <div className={`md:col-span-5 flex flex-col space-y-4 md:h-full md:overflow-hidden min-h-[500px] ${mobileView === "cart" ? "flex" : "hidden md:flex"}`}>
        <Card className="flex-1 flex flex-col md:overflow-hidden border border-border/80 shadow-md">
          {/* Order Details header */}
          <div className="p-4 border-b border-border/60 bg-muted/20 flex justify-between items-center">
            <h3 className="font-bold text-base flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-primary" /> Invoice Billing
            </h3>
            <Badge variant="outline">{billingItems.length} items</Badge>
          </div>

          {/* Scrollable Container (Items, Quick Add, and Form) */}
          <div className="flex-1 md:overflow-y-auto p-4 space-y-4">
            {/* Billing items list */}
            <div className="space-y-3">
              {billingItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between border-b border-border/40 pb-3">
                  <div className="space-y-0.5">
                    <span className="font-semibold text-sm">{item.name}</span>
                    <div className="text-xs text-muted-foreground">₹{item.price} × {item.quantity}</div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1 border border-border rounded-full p-1 bg-muted/30">
                      <button className="h-6 w-6 rounded-full hover:bg-muted flex items-center justify-center text-xs" onClick={() => updateQty(item.id, -1)}>
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="font-bold text-xs w-4 text-center">{item.quantity}</span>
                      <button className="h-6 w-6 rounded-full hover:bg-muted flex items-center justify-center text-xs" onClick={() => updateQty(item.id, 1)}>
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <button className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50 dark:hover:bg-red-950/20" onClick={() => removeItem(item.id)}>
                      <Trash className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}

              {billingItems.length === 0 && (
                <div className="text-center py-12 space-y-3">
                  <ShoppingCart className="h-10 w-10 text-muted-foreground/30 mx-auto" />
                  <p className="text-sm font-semibold text-muted-foreground">Select food from grid to charge bill.</p>
                </div>
              )}
            </div>

            {/* Keyboard Quick Add Row (next line) */}
            <div className="flex items-center justify-between border-t border-border/30 pt-3 relative shrink-0">
              <div className="flex-1 mr-4">
                <div className="relative">
                  <input
                    ref={quickInputRef}
                    type="text"
                    placeholder="Type name to add next item..."
                    value={quickSearchText}
                    onChange={(e) => {
                      setQuickSearchText(e.target.value);
                      if (e.target.value.trim().length > 0) {
                        // Filter from all menu items
                        const matches = menuItems.filter((m: any) =>
                          m.name.toLowerCase().includes(e.target.value.toLowerCase())
                        );
                        setSuggestions(matches);
                      } else {
                        setSuggestions([]);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && suggestions.length > 0) {
                        e.preventDefault();
                        handleSelectSuggestion(suggestions[0]);
                      }
                    }}
                    className="w-full h-8 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none border-b border-border/80 focus:border-primary px-1"
                  />
                  {/* Suggestion list overlaying above the input */}
                  {suggestions.length > 0 && (
                    <div className="absolute left-0 right-0 bottom-full mb-1 bg-card border border-border rounded-lg shadow-xl z-50 max-h-40 overflow-y-auto divide-y divide-border/40">
                      {suggestions.map((s: any) => (
                        <div
                          key={s.id}
                          onClick={() => handleSelectSuggestion(s)}
                          className="p-2 text-xs hover:bg-muted cursor-pointer flex justify-between items-center text-foreground"
                        >
                          <span className="font-bold flex items-center gap-1.5">
                            <span className={`p-0.5 rounded border flex items-center justify-center ${s.is_veg ? "border-green-500/80 bg-green-500/5" : "border-red-500/80 bg-red-500/5"}`}>
                              <span className={`h-1 w-1 rounded-full ${s.is_veg ? "bg-green-600" : "bg-red-600"}`} />
                            </span>
                            {s.name}
                          </span>
                          <span className="text-primary font-black">₹{s.price}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider shrink-0 bg-muted/60 px-2 py-1 rounded">
                Next Line
              </div>
            </div>

            {/* Customer & Billing options form */}
            <div className="border-t border-border/30 pt-4 space-y-3">
              {/* Table & Discount & Payment Method */}
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground">Assign Table</label>
                  <select
                    value={tableId}
                    onChange={(e) => setTableId(e.target.value)}
                    className="w-full h-8 mt-1 border border-border bg-background rounded-md px-1.5 text-xs text-foreground focus:outline-none"
                  >
                    <option value="">None (Takeaway)</option>
                    {tables.map((t: any) => (
                      <option key={t.id} value={t.id}>
                        {t.number} ({t.status})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground">Discount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(Number(e.target.value))}
                    className="w-full h-8 mt-1 border border-border bg-background rounded-md px-2 text-xs text-foreground focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground">Payment Mode</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full h-8 mt-1 border border-border bg-background rounded-md px-1.5 text-xs text-foreground focus:outline-none"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                    <option value="UPI">UPI</option>
                    <option value="Online">Online</option>
                    <option value="Split">Split</option>
                  </select>
                </div>
              </div>

              {/* Customer phone and Name */}
              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-border/30">
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground">Customer Phone</label>
                  <input
                    type="text"
                    placeholder="9876543210"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    maxLength={10}
                    className="w-full h-8 mt-1 border border-border bg-background rounded-md px-2 text-xs text-foreground focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground">Customer Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Rahul"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full h-8 mt-1 border border-border bg-background rounded-md px-2 text-xs text-foreground focus:outline-none"
                  />
                </div>
              </div>

              {/* Price Calculations details */}
              <div className="space-y-1.5 pt-3 border-t border-border/30 text-xs text-muted-foreground">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-semibold text-foreground">₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST Tax (5%):</span>
                  <span className="font-semibold text-foreground">₹{tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Service Charge (5%):</span>
                  <span className="font-semibold text-foreground">₹{serviceCharge.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-red-500 font-semibold">
                    <span>Discount Applied:</span>
                    <span>-₹{discountAmount.toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sticky Total & Action Button Footer */}
          <div className="p-4 border-t border-border/60 bg-muted/20 space-y-3 shrink-0">
            <div className="flex justify-between items-center font-bold text-sm text-foreground">
              <span>Grand Total:</span>
              <span className="text-primary text-xl">₹{grandTotal.toFixed(2)}</span>
            </div>

            <Button
              className="w-full font-bold shadow-lg h-11"
              onClick={handleCheckout}
              isLoading={createBillingMutation.isPending}
            >
              Generate Bill & Complete Payment
            </Button>
          </div>
        </Card>
      </div>

      {/* Invoice Receipt Modal */}
      <Dialog isOpen={checkoutResult !== null} onClose={() => setCheckoutResult(null)} title="Order Billing Invoice">
        <div className="space-y-6">
          <div className="text-center py-4 border-b border-border/60 space-y-1">
            <h2 className="text-xl font-black text-primary tracking-wide">DAL BATTI JUNCTION</h2>
            <p className="text-[10px] text-muted-foreground">Authentic Rajasthani Cuisine</p>
            <p className="text-[10px] text-muted-foreground">101, Royal Palace Road, Jaipur, Rajasthan</p>
            <p className="text-[10px] text-muted-foreground">GSTIN: 08AAPCS8860L1Z9</p>
          </div>

          <div className="text-xs space-y-1.5 grid grid-cols-2 text-muted-foreground">
            <div>
              <strong>Invoice #:</strong> {checkoutResult?.invoice_number}
            </div>
            <div className="text-right">
              <strong>Date:</strong> {checkoutResult ? new Date(checkoutResult.created_at).toLocaleDateString() : ""}
            </div>
            <div>
              <strong>Table:</strong> {checkoutResult?.table_number || "Takeaway"}
            </div>
            <div className="text-right">
              <strong>Time:</strong> {checkoutResult ? new Date(checkoutResult.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
            </div>
            <div>
              <strong>Customer:</strong> {checkoutResult?.customer_name}
            </div>
            <div className="text-right">
              <strong>Staff Cashier:</strong> Counter Admin
            </div>
            <div>
              <strong>Phone:</strong> {checkoutResult?.customer_phone}
            </div>
          </div>

          {/* Items Table */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs py-2">Item Name</TableHead>
                <TableHead className="text-xs py-2 text-center">Qty</TableHead>
                <TableHead className="text-xs py-2 text-right">Price</TableHead>
                <TableHead className="text-xs py-2 text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {checkoutResult?.items.map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell className="text-xs py-2">{item.menu_item_name}</TableCell>
                  <TableCell className="text-xs py-2 text-center">{item.quantity}</TableCell>
                  <TableCell className="text-xs py-2 text-right">₹{item.unit_price?.toFixed(2)}</TableCell>
                  <TableCell className="text-xs py-2 text-right">₹{item.total_price?.toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Summary calculations */}
          <div className="text-xs space-y-1.5 border-t border-border pt-4 w-60 ml-auto text-muted-foreground">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-semibold text-foreground">₹{checkoutResult?.total_amount?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>CGST (2.5%) + SGST (2.5%):</span>
              <span className="font-semibold text-foreground">₹{checkoutResult?.tax_amount?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Service Charge (5%):</span>
              <span className="font-semibold text-foreground">₹{checkoutResult?.service_charge?.toFixed(2)}</span>
            </div>
            {checkoutResult?.discount_amount > 0 && (
              <div className="flex justify-between text-red-500 font-semibold">
                <span>Discount Applied:</span>
                <span>-₹{checkoutResult?.discount_amount?.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-border pt-1.5 font-bold text-sm text-foreground">
              <span>Grand Total:</span>
              <span className="text-primary text-base">₹{checkoutResult?.grand_total?.toFixed(2)}</span>
            </div>
          </div>

          {/* Clean thank you message - QR code removed */}
          <div className="p-4 text-center border-t border-dashed border-border mt-4">
            <p className="font-bold text-xs text-foreground">Thank you for dining with us!</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Please visit us again at Dal Batti Junction.</p>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1 gap-2 text-xs" onClick={triggerPrint}>
              <Printer className="h-4 w-4" /> Print Receipt
            </Button>
            <Button className="flex-1 text-xs" onClick={() => setCheckoutResult(null)}>
              Close Invoice
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
