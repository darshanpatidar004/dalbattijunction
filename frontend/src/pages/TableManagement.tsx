import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../api/client";
import { Button, Card, CardContent, Badge, useToast, Dialog, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Input } from "../components/ui";
import { Plus, Edit, Trash, HelpCircle, Layers } from "lucide-react";

export default function TableManagement() {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<any>(null);
  const [tableNumber, setTableNumber] = useState("");
  const [tableCapacity, setTableCapacity] = useState("");
  const [tableStatus, setTableStatus] = useState("Available");

  // Fetch Tables
  const { data: tables = [], isLoading } = useQuery({
    queryKey: ["admin-tables"],
    queryFn: async () => {
      const res = await apiClient.get("/tables");
      return res.data;
    },
  });

  const saveTableMutation = useMutation({
    mutationFn: async (payload: any) => {
      if (editingTable) {
        return apiClient.put(`/tables/${editingTable.id}`, payload);
      }
      return apiClient.post("/tables", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-tables"] });
      setIsOpen(false);
      setEditingTable(null);
      setTableNumber("");
      setTableCapacity("");
      setTableStatus("Available");
      toast.success("Table saved successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.detail || "Error saving table configuration");
    },
  });

  const deleteTableMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiClient.delete(`/tables/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-tables"] });
      toast.success("Table deleted successfully!");
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      return apiClient.put(`/tables/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-tables"] });
      toast.success("Table status updated!");
    },
  });

  const handleOpen = (table: any = null) => {
    setEditingTable(table);
    setTableNumber(table ? table.number : "");
    setTableCapacity(table ? String(table.capacity) : "");
    setTableStatus(table ? table.status : "Available");
    setIsOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveTableMutation.mutate({
      number: tableNumber,
      capacity: parseInt(tableCapacity),
      status: tableStatus,
    });
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "Available":
        return "success";
      case "Occupied":
        return "danger";
      case "Reserved":
        return "primary";
      case "Cleaning":
        return "warning";
      default:
        return "secondary";
    }
  };

  return (
    <div className="p-6 space-y-8">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Table Layout</h1>
          <p className="text-muted-foreground text-sm">Create and modify dining tables, monitor seat availability, and assign statuses.</p>
        </div>
        <Button className="gap-1 text-xs" onClick={() => handleOpen()}>
          <Plus className="h-4 w-4" /> Add New Table
        </Button>
      </div>

      {/* Grid: Graphical Table Layout Mockup */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
        {tables.map((t: any) => (
          <Card key={t.id} className="hover:shadow-md transition border border-border/80 flex flex-col justify-between h-40">
            <div className="p-5 space-y-2">
              <div className="flex justify-between items-start">
                <span className="font-extrabold text-lg text-foreground">{t.number}</span>
                <Badge variant={getStatusBadgeVariant(t.status)}>{t.status}</Badge>
              </div>
              <p className="text-xs text-muted-foreground font-semibold">👤 Seats: {t.capacity}</p>
            </div>
            
            <div className="p-3 border-t border-border/50 bg-muted/15 flex gap-2 justify-between items-center">
              {/* Quick Status Toggle */}
              <select
                value={t.status}
                onChange={(e) => updateStatusMutation.mutate({ id: t.id, status: e.target.value })}
                className="bg-transparent border-0 text-xs font-semibold cursor-pointer text-muted-foreground focus:outline-none focus:ring-0 max-w-[95px]"
              >
                <option value="Available">Available</option>
                <option value="Occupied">Occupied</option>
                <option value="Reserved">Reserved</option>
                <option value="Cleaning">Cleaning</option>
              </select>

              <div className="space-x-1.5 shrink-0 flex items-center">
                <button 
                  onClick={() => handleOpen(t)} 
                  className="text-primary hover:text-primary/80 p-1.5 rounded-full hover:bg-muted cursor-pointer inline-flex items-center justify-center border border-border/40"
                  title="Edit Table"
                >
                  <Edit className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Remove '${t.number}'?`)) {
                      deleteTableMutation.mutate(t.id);
                    }
                  }}
                  className="text-red-500 hover:text-red-700 p-1.5 rounded-full hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer inline-flex items-center justify-center border border-red-100 dark:border-red-950/40"
                  title="Delete Table"
                >
                  <Trash className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </Card>
        ))}

        {tables.length === 0 && (
          <div className="col-span-full text-center py-12 space-y-3 bg-card border border-dashed border-border rounded-xl">
            <Layers className="h-10 w-10 text-muted-foreground/40 mx-auto" />
            <p className="text-sm font-semibold text-muted-foreground">No dining tables created yet.</p>
          </div>
        )}
      </div>

      {/* Table Editor Modal */}
      <Dialog isOpen={isOpen} onClose={() => setIsOpen(false)} title={editingTable ? "Edit Table Details" : "Create Table"}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Table Designation / Number *</label>
            <Input
              required
              placeholder="e.g. Table 6, Royal Cabin 1"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Seating Capacity *</label>
            <Input
              required
              type="number"
              min="1"
              placeholder="e.g. 4"
              value={tableCapacity}
              onChange={(e) => setTableCapacity(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Initial Status</label>
            <select
              value={tableStatus}
              onChange={(e) => setTableStatus(e.target.value)}
              className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none"
            >
              <option value="Available">Available</option>
              <option value="Occupied">Occupied</option>
              <option value="Reserved">Reserved</option>
              <option value="Cleaning">Cleaning</option>
            </select>
          </div>

          <Button type="submit" className="w-full font-bold shadow-md pt-2" isLoading={saveTableMutation.isPending}>
            Save Table
          </Button>
        </form>
      </Dialog>
    </div>
  );
}
