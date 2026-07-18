import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../api/client";
import { Button, Card, CardContent, Badge, useToast, Dialog, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Input, Select } from "../components/ui";
import { Plus, Edit, Trash, Lock, Shield } from "lucide-react";

export default function UserManagement() {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Cashier");
  const [isActive, setIsActive] = useState(true);

  // Fetch Users
  const { data: users = [], error } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const res = await apiClient.get("/auth/users");
      return res.data;
    },
    // Fail silently if not Super Admin (handled by UI checks, but API returns 403)
  });

  const saveUserMutation = useMutation({
    mutationFn: async (payload: any) => {
      if (editingUser) {
        return apiClient.put(`/auth/users/${editingUser.id}`, payload);
      }
      return apiClient.post("/auth/users", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setIsOpen(false);
      setEditingUser(null);
      setName("");
      setEmail("");
      setPassword("");
      setRole("Cashier");
      setIsActive(true);
      toast.success("User profile saved successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.detail || "Error saving user profile");
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiClient.delete(`/auth/users/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("User successfully deleted!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.detail || "Failed to delete user");
    },
  });

  const handleOpen = (user: any = null) => {
    setEditingUser(user);
    setName(user ? user.name : "");
    setEmail(user ? user.email : "");
    setRole(user ? user.role : "Cashier");
    setIsActive(user ? user.is_active : true);
    setPassword(""); // Always clear password input
    setIsOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = {
      name,
      email,
      role,
      is_active: isActive,
    };
    if (password) {
      payload.password = password;
    } else if (!editingUser) {
      toast.warning("Password is required for new users");
      return;
    }
    saveUserMutation.mutate(payload);
  };

  const currentRole = localStorage.getItem("user_role");
  if (currentRole !== "Super Admin" || error) {
    return (
      <div className="p-6">
        <Card className="p-6 border-red-500/20 bg-red-500/5 text-red-800 dark:text-red-300">
          <h2 className="text-xl font-bold flex items-center gap-2">⚠️ Access Denied</h2>
          <p className="text-sm mt-1">Only users with the 'Super Admin' role have permissions to view, create, or modify user accounts. Contact your system administrator.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">System Users & Roles</h1>
          <p className="text-muted-foreground text-sm">Register new staff members, assign security roles, and toggle user active states.</p>
        </div>
        <Button className="gap-1 text-xs" onClick={() => handleOpen()}>
          <Plus className="h-4 w-4" /> Add Staff User
        </Button>
      </div>

      {/* Users Table */}
      <Card className="border border-border/80 shadow-md bg-card">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>System Role</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user: any) => (
                <TableRow key={user.id}>
                  <TableCell className="font-bold py-3.5">👤 {user.name}</TableCell>
                  <TableCell className="text-xs font-semibold">{user.email}</TableCell>
                  <TableCell className="py-3">
                    <Badge variant={user.role === "Super Admin" ? "primary" : user.role === "Manager" ? "warning" : "secondary"}>
                      🛡️ {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    {user.is_active ? (
                      <Badge variant="success">Active</Badge>
                    ) : (
                      <Badge variant="danger">Deactivated</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <button 
                      onClick={() => handleOpen(user)} 
                      className="text-primary hover:text-primary/80 p-1.5 rounded-full hover:bg-muted cursor-pointer inline-flex items-center justify-center border border-border/40"
                      title="Edit User"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Remove staff user '${user.name}'?`)) {
                          deleteUserMutation.mutate(user.id);
                        }
                      }}
                      className="text-red-500 hover:text-red-700 p-1.5 rounded-full hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer inline-flex items-center justify-center border border-red-100 dark:border-red-950/40"
                      title="Delete User"
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* User Form Dialog */}
      <Dialog isOpen={isOpen} onClose={() => setIsOpen(false)} title={editingUser ? "Edit Staff Account" : "Add Staff Account"}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Full Name *</label>
            <Input required placeholder="e.g. Ramesh Chandra" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Email Address *</label>
            <Input required type="email" placeholder="ramesh@dalbatti.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">
              Password {editingUser ? "(Leave blank to keep existing)" : "*"}
            </label>
            <Input
              type="password"
              required={!editingUser}
              placeholder={editingUser ? "••••••••" : "Enter secure password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">System Role *</label>
              <Select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="Cashier">Cashier</option>
                <option value="Manager">Manager</option>
                <option value="Super Admin">Super Admin</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Account Status *</label>
              <Select value={isActive ? "true" : "false"} onChange={(e) => setIsActive(e.target.value === "true")}>
                <option value="true">Active</option>
                <option value="false">Deactivated</option>
              </Select>
            </div>
          </div>

          <Button type="submit" className="w-full font-bold shadow-md pt-2" isLoading={saveUserMutation.isPending}>
            Save Account Profile
          </Button>
        </form>
      </Dialog>
    </div>
  );
}
