import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../api/client";
import { Button, Card, CardContent, Badge, useToast, Dialog, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Input } from "../components/ui";
import { Search, Edit, Trash, Star, Phone, Mail, FileText } from "lucide-react";

export default function CustomerManagement() {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  // Fetch Customers
  const { data: customers = [], isLoading } = useQuery({
    queryKey: ["admin-customers"],
    queryFn: async () => {
      const res = await apiClient.get("/customers");
      return res.data;
    },
  });

  // Fetch Invoices (Orders)
  const { data: orders = [] } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const res = await apiClient.get("/orders");
      return res.data;
    },
  });

  const [invoiceCustomer, setInvoiceCustomer] = useState<any>(null);

  // Filter invoices for selected customer
  const customerInvoices = invoiceCustomer 
    ? orders.filter((o: any) => o.customer_phone === invoiceCustomer.phone)
    : [];

  const formatInvoiceDate = (dateStr: string) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "pm" : "am";
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    const formattedHours = String(hours).padStart(2, "0");
    
    return `${day}/${month}/${year} ${formattedHours}:${minutes} ${ampm}`;
  };

  const saveCustomerMutation = useMutation({
    mutationFn: async (payload: any) => {
      if (editingCustomer) {
        return apiClient.put(`/customers/${editingCustomer.id}`, payload);
      }
      return apiClient.post("/customers", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-customers"] });
      setIsOpen(false);
      setEditingCustomer(null);
      setName("");
      setPhone("");
      setEmail("");
      toast.success("Customer profile updated!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.detail || "Error saving customer");
    },
  });

  const deleteCustomerMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiClient.delete(`/customers/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-customers"] });
      toast.success("Customer removed from directory");
    },
  });

  const handleOpen = (customer: any = null) => {
    setEditingCustomer(customer);
    setName(customer ? customer.name : "");
    setPhone(customer ? customer.phone : "");
    setEmail(customer ? customer.email || "" : "");
    setIsOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    // Phone validation (exactly 10 digits)
    const phoneDigits = phone.trim();
    if (!/^\d{10}$/.test(phoneDigits)) {
      toast.error("Phone number must be exactly 10 digits (e.g. 9876543210).");
      return;
    }

    saveCustomerMutation.mutate({ name, phone: phoneDigits, email: email || null });
  };

  // Filter local customers
  const filteredCustomers = customers.filter(
    (c: any) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery)
  );

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Customer Database</h1>
          <p className="text-muted-foreground text-sm">View purchase statistics and manage customer contacts.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-card border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary text-foreground shadow-sm"
          />
        </div>
      </div>

      {/* Database Table */}
      <Card className="border border-border/80 shadow-md">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Email</TableHead>
                <TableHead className="text-right">Total Purchases</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCustomers.map((c: any) => (
                <TableRow key={c.id}>
                  <TableCell className="font-bold py-3.5">
                    👤 {c.name}
                  </TableCell>
                  <TableCell className="text-xs font-semibold">{c.phone}</TableCell>
                  <TableCell className="text-xs">{c.email || "-"}</TableCell>
                  <TableCell className="text-right font-extrabold text-primary">₹{Number(c.total_spend || 0).toFixed(2)}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <button 
                      onClick={() => setInvoiceCustomer(c)} 
                      className="text-green-600 hover:text-green-800 p-1.5 rounded-full hover:bg-green-50 dark:hover:bg-green-950/20 cursor-pointer inline-flex items-center justify-center border border-green-100 dark:border-green-950/40"
                      title="View Invoices"
                    >
                      <FileText className="h-3.5 w-3.5" />
                    </button>
                    <button 
                      onClick={() => handleOpen(c)} 
                      className="text-primary hover:text-primary/80 p-1.5 rounded-full hover:bg-muted cursor-pointer inline-flex items-center justify-center border border-border/40"
                      title="Edit Customer"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Remove '${c.name}' from customer database?`)) {
                          deleteCustomerMutation.mutate(c.id);
                        }
                      }}
                      className="text-red-500 hover:text-red-700 p-1.5 rounded-full hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer inline-flex items-center justify-center border border-red-100 dark:border-red-950/40"
                      title="Delete Customer"
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}

              {filteredCustomers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-xs text-muted-foreground">
                    No customers found matching the criteria.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Customer Form Modal */}
      <Dialog isOpen={isOpen} onClose={() => setIsOpen(false)} title="Modify Customer Details">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Customer Full Name *</label>
            <Input required placeholder="e.g. Rahul Sharma" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Phone Number *</label>
            <Input required placeholder="e.g. 9876543210" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={10} />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Email Address</label>
            <Input type="email" placeholder="name@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <Button type="submit" className="w-full font-bold shadow-md pt-2" isLoading={saveCustomerMutation.isPending}>
            Update Profile
          </Button>
        </form>
      </Dialog>
      {/* Customer Invoices Detail Modal */}
      <Dialog 
        isOpen={invoiceCustomer !== null} 
        onClose={() => setInvoiceCustomer(null)} 
        title={`Invoice History - ${invoiceCustomer?.name}`}
      >
        <div className="space-y-4">
          <div className="text-xs text-muted-foreground flex justify-between border-b pb-2">
            <span><strong>Phone:</strong> {invoiceCustomer?.phone}</span>
            <span><strong>Total Spend:</strong> ₹{Number(invoiceCustomer?.total_spend || 0).toFixed(2)}</span>
          </div>

          <div className="max-h-[350px] overflow-y-auto space-y-4 pr-1">
            {customerInvoices.length > 0 ? (
              customerInvoices.map((invoice: any) => (
                <div key={invoice.id} className="border border-border rounded-lg p-3 bg-muted/15 shadow-sm space-y-2">
                  <div className="flex justify-between items-start text-xs">
                    <div>
                      <span className="font-extrabold text-foreground">{invoice.invoice_number}</span>
                      <p className="text-muted-foreground text-[10px] mt-0.5">
                        📅 {formatInvoiceDate(invoice.created_at)}
                      </p>
                    </div>
                    <span className="font-black text-primary text-sm">₹{Number(invoice.grand_total).toFixed(2)}</span>
                  </div>

                  {/* Items List */}
                  <div className="text-[11px] space-y-1 bg-card p-2 rounded border border-border/40">
                    {invoice.items?.map((item: any) => (
                      <div key={item.id} className="flex justify-between text-muted-foreground">
                        <span>
                          {item.menu_item_name} <span className="font-bold text-foreground">x{item.quantity}</span>
                        </span>
                        <span>₹{Number(item.total_price).toFixed(2)}</span>
                      </div>
                    ))}
                    
                    <div className="border-t border-dashed border-border/60 pt-1 mt-1 text-[10px] text-right space-x-2">
                      <span>Subtotal: ₹{Number(invoice.total_amount).toFixed(2)}</span>
                      <span>• Tax: ₹{Number(invoice.tax_amount).toFixed(2)}</span>
                      <span>• SC: ₹{Number(invoice.service_charge).toFixed(2)}</span>
                      {invoice.discount_amount > 0 && (
                        <span className="text-red-500">• Discount: -₹{Number(invoice.discount_amount).toFixed(2)}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center py-6 text-xs text-muted-foreground">No invoices found for this customer.</p>
            )}
          </div>

          <Button size="sm" onClick={() => setInvoiceCustomer(null)} className="w-full font-bold">
            Close Invoice History
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
