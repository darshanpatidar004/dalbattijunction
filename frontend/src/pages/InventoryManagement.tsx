import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../api/client";
import { Button, Card, CardContent, Badge, useToast, Dialog, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Input, Select } from "../components/ui";
import { Plus, HelpCircle, ArrowUpRight, ArrowDownLeft, AlertTriangle, History } from "lucide-react";

export default function InventoryManagement() {
  const queryClient = useQueryClient();
  const toast = useToast();

  // Dialog states
  const [isItemOpen, setIsItemOpen] = useState(false);
  const [isTxOpen, setIsTxOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  
  const [selectedItem, setSelectedItem] = useState<any>(null);

  // New Item Fields
  const [itemName, setItemName] = useState("");
  const [itemQty, setItemQty] = useState("");
  const [itemUnit, setItemUnit] = useState("kg");
  const [itemAlert, setItemAlert] = useState("5");
  const [itemSupplier, setItemSupplier] = useState("");
  const [itemContact, setItemContact] = useState("");

  // Transaction Fields
  const [txType, setTxType] = useState("Purchase"); // Purchase, Consumption, Adjustment
  const [txQty, setTxQty] = useState("");
  const [txCost, setTxCost] = useState("0");
  const [txRef, setTxRef] = useState("");

  // Fetch Inventory Items
  const { data: inventory = [] } = useQuery({
    queryKey: ["admin-inventory"],
    queryFn: async () => {
      const res = await apiClient.get("/inventory");
      return res.data;
    },
  });

  // Fetch Low Stock Alerts
  const { data: alerts = [] } = useQuery({
    queryKey: ["admin-inventory-alerts"],
    queryFn: async () => {
      const res = await apiClient.get("/inventory/alerts");
      return res.data;
    },
  });

  // Fetch Transaction History for Selected Item
  const { data: transactions = [], refetch: refetchHistory } = useQuery({
    queryKey: ["admin-inventory-tx", selectedItem?.id],
    queryFn: async () => {
      if (!selectedItem) return [];
      const res = await apiClient.get(`/inventory/${selectedItem.id}/transactions`);
      return res.data;
    },
    enabled: !!selectedItem,
  });

  // Mutations
  const createItemMutation = useMutation({
    mutationFn: async (payload: any) => {
      return apiClient.post("/inventory", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-inventory"] });
      queryClient.invalidateQueries({ queryKey: ["admin-inventory-alerts"] });
      setIsItemOpen(false);
      setItemName("");
      setItemQty("");
      setItemSupplier("");
      setItemContact("");
      toast.success("Inventory item added successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.detail || "Error adding inventory item");
    },
  });

  const recordTxMutation = useMutation({
    mutationFn: async ({ itemId, payload }: { itemId: number; payload: any }) => {
      return apiClient.post(`/inventory/${itemId}/transaction`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-inventory"] });
      queryClient.invalidateQueries({ queryKey: ["admin-inventory-alerts"] });
      setIsTxOpen(false);
      setTxQty("");
      setTxCost("0");
      setTxRef("");
      toast.success("Inventory transaction logged!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.detail || "Failed to log transaction");
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiClient.delete(`/inventory/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-inventory"] });
      queryClient.invalidateQueries({ queryKey: ["admin-inventory-alerts"] });
      toast.success("Inventory item removed");
    },
  });

  const handleCreateItem = (e: React.FormEvent) => {
    e.preventDefault();
    createItemMutation.mutate({
      name: itemName,
      quantity: parseFloat(itemQty),
      unit: itemUnit,
      alert_threshold: parseFloat(itemAlert),
      supplier_name: itemSupplier || null,
      supplier_contact: itemContact || null,
    });
  };

  const handleRecordTx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    recordTxMutation.mutate({
      itemId: selectedItem.id,
      payload: {
        inventory_item_id: selectedItem.id,
        transaction_type: txType,
        quantity: parseFloat(txQty),
        cost: parseFloat(txCost),
        reference: txRef || null,
      },
    });
  };

  const openTxDialog = (item: any) => {
    setSelectedItem(item);
    setIsTxOpen(true);
  };

  const openHistoryDialog = async (item: any) => {
    setSelectedItem(item);
    setIsHistoryOpen(true);
    // Explicitly refetch since selectedItem ID changed
    setTimeout(() => refetchHistory(), 50);
  };

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Inventory & Stock</h1>
          <p className="text-muted-foreground text-sm">Monitor stock levels, track ingredient consumption, and log purchasing records.</p>
        </div>
        <Button className="gap-1 text-xs" onClick={() => setIsItemOpen(true)}>
          <Plus className="h-4 w-4" /> Add Stock Item
        </Button>
      </div>

      {/* Alerts banner */}
      {alerts.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-sm text-red-700">⚠️ Low Inventory Warning</h4>
            <p className="text-xs text-muted-foreground">
              The following ingredients are below their threshold and require restocking:{" "}
              <strong className="text-foreground">
                {alerts.map((a: any) => `${a.name} (${a.quantity} ${a.unit})`).join(", ")}
              </strong>
            </p>
          </div>
        </div>
      )}

      {/* Main Stock Table */}
      <Card className="border border-border/80 shadow-md">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ingredient / Item</TableHead>
                <TableHead className="text-right">Available Stock</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead className="text-right">Alert Threshold</TableHead>
                <TableHead>Supplier Info</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventory.map((item: any) => {
                const isLow = item.quantity <= item.alert_threshold;
                return (
                  <TableRow key={item.id} className={isLow ? "bg-red-500/5 hover:bg-red-500/10" : ""}>
                    <TableCell className="font-bold py-3.5">
                      🌾 {item.name}
                    </TableCell>
                    <TableCell className={`text-right font-extrabold ${isLow ? "text-red-600" : "text-foreground"}`}>
                      {item.quantity}
                    </TableCell>
                    <TableCell className="text-xs font-medium text-muted-foreground">{item.unit}</TableCell>
                    <TableCell className="text-right font-semibold text-muted-foreground">{item.alert_threshold} {item.unit}</TableCell>
                    <TableCell className="text-xs leading-normal">
                      {item.supplier_name ? (
                        <span>
                          {item.supplier_name} <br />
                          <span className="text-[10px] text-muted-foreground">{item.supplier_contact}</span>
                        </span>
                      ) : (
                        <span className="text-muted-foreground italic">None</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {isLow ? (
                        <Badge variant="danger">Low Stock</Badge>
                      ) : (
                        <Badge variant="success">Healthy</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-3">
                      <button onClick={() => openTxDialog(item)} className="text-primary hover:text-primary/80 text-xs font-semibold cursor-pointer">
                        Log Stock Action
                      </button>
                      <button onClick={() => openHistoryDialog(item)} className="text-blue-500 hover:text-blue-700 text-xs font-semibold cursor-pointer">
                        History
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Remove item '${item.name}'?`)) {
                            deleteItemMutation.mutate(item.id);
                          }
                        }}
                        className="text-red-500 hover:text-red-700 text-xs font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })}

              {inventory.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-xs text-muted-foreground">
                    No ingredients in the stock database. Add a stock item.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add New Stock Item Dialog */}
      <Dialog isOpen={isItemOpen} onClose={() => setIsItemOpen(false)} title="Add Ingredient to Stock">
        <form onSubmit={handleCreateItem} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Item Name *</label>
            <Input required placeholder="e.g. Besan (Gram Flour)" value={itemName} onChange={(e) => setItemName(e.target.value)} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Starting Quantity *</label>
              <Input required type="number" step="0.1" min="0" placeholder="e.g. 50" value={itemQty} onChange={(e) => setItemQty(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Stock Unit *</label>
              <Select value={itemUnit} onChange={(e) => setItemUnit(e.target.value)}>
                <option value="kg">kg</option>
                <option value="ltr">ltr</option>
                <option value="pcs">pcs</option>
                <option value="gm">gm</option>
                <option value="box">box</option>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Low Stock Alert Level *</label>
            <Input required type="number" step="0.1" min="0" placeholder="e.g. 5" value={itemAlert} onChange={(e) => setItemAlert(e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Supplier Name</label>
              <Input placeholder="Supplier Inc." value={itemSupplier} onChange={(e) => setItemSupplier(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Supplier Contact</label>
              <Input placeholder="+91 99999 00000" value={itemContact} onChange={(e) => setItemContact(e.target.value)} />
            </div>
          </div>

          <Button type="submit" className="w-full font-bold shadow-md pt-2" isLoading={createItemMutation.isPending}>
            Add Stock Item
          </Button>
        </form>
      </Dialog>

      {/* Record Stock Transaction Dialog */}
      <Dialog isOpen={isTxOpen} onClose={() => setIsTxOpen(false)} title={`Log Stock Action: ${selectedItem?.name}`}>
        <form onSubmit={handleRecordTx} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Transaction Action *</label>
            <Select value={txType} onChange={(e) => setTxType(e.target.value)}>
              <option value="Purchase">Purchase (Increase Quantity)</option>
              <option value="Consumption">Consumption (Decrease Quantity)</option>
              <option value="Adjustment">Adjustment (Force Set Quantity)</option>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">
                Quantity ({selectedItem?.unit}) *
              </label>
              <Input required type="number" step="0.1" min="0.1" placeholder="e.g. 10" value={txQty} onChange={(e) => setTxQty(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Cost / Expense (₹)</label>
              <Input type="number" step="0.1" min="0" value={txCost} onChange={(e) => setTxCost(e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Reference / Notes</label>
            <Input placeholder="e.g. Bill #3389 or Weekly prep" value={txRef} onChange={(e) => setTxRef(e.target.value)} />
          </div>

          <Button type="submit" className="w-full font-bold shadow-md pt-2" isLoading={recordTxMutation.isPending}>
            Record Action
          </Button>
        </form>
      </Dialog>

      {/* Transaction History Dialog */}
      <Dialog isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} title={`Stock Action Logs: ${selectedItem?.name}`}>
        <div className="space-y-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="py-2">Date</TableHead>
                <TableHead className="py-2">Action</TableHead>
                <TableHead className="py-2 text-right">Quantity</TableHead>
                <TableHead className="py-2 text-right">Cost</TableHead>
                <TableHead className="py-2">Reference</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx: any) => {
                const isAdd = tx.transaction_type === "Purchase";
                return (
                  <TableRow key={tx.id}>
                    <TableCell className="text-xs py-2">
                      {new Date(tx.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="py-2">
                      <Badge variant={tx.transaction_type === "Purchase" ? "success" : tx.transaction_type === "Consumption" ? "danger" : "secondary"}>
                        {tx.transaction_type}
                      </Badge>
                    </TableCell>
                    <TableCell className={`text-right font-bold text-xs py-2 ${isAdd ? "text-green-600" : "text-red-500"}`}>
                      {isAdd ? "+" : "-"}{tx.quantity} {selectedItem?.unit}
                    </TableCell>
                    <TableCell className="text-right text-xs py-2 font-semibold">
                      {tx.cost > 0 ? `₹${tx.cost}` : "-"}
                    </TableCell>
                    <TableCell className="text-xs py-2 max-w-[120px] truncate">{tx.reference || "-"}</TableCell>
                  </TableRow>
                );
              })}

              {transactions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-6 text-xs text-muted-foreground">
                    No transactions recorded for this item.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Dialog>
    </div>
  );
}
