import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../api/client";
import { Button, Card, CardContent, Badge, useToast, Dialog, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, Input, Textarea, Select } from "../components/ui";
import { Plus, Edit, Trash, ToggleLeft, ToggleRight, Sparkles, Filter } from "lucide-react";

export default function MenuManagement() {
  const queryClient = useQueryClient();
  const toast = useToast();

  // Selected Category filter state
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  // States for Category Dialog
  const [isCatOpen, setIsCatOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<any>(null);
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  // States for Item Dialog
  const [isItemOpen, setIsItemOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [itemCategoryId, setItemCategoryId] = useState("");
  const [itemName, setItemName] = useState("");
  const [itemDesc, setItemDesc] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [itemImg, setItemImg] = useState("");
  const [itemVeg, setItemVeg] = useState(true);
  const [itemAvail, setItemAvail] = useState(true);
  const [itemFeatured, setItemFeatured] = useState(false);
  const [itemBest, setItemBest] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Fetch Categories
  const { data: categories = [] } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const res = await apiClient.get("/categories");
      return res.data;
    },
  });

  // Fetch Menu Items
  const { data: items = [] } = useQuery({
    queryKey: ["admin-menu-items"],
    queryFn: async () => {
      const res = await apiClient.get("/menu");
      return res.data;
    },
  });

  // Category filter computation
  const filteredItems = selectedCategory
    ? items.filter((item: any) => item.category_id === selectedCategory)
    : items;

  // Image Upload handler
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setIsUploading(true);
    try {
      const res = await apiClient.post("/menu/upload-image", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setItemImg(res.data.image_url);
      toast.success("Image uploaded successfully!");
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Image upload failed. Allowed formats: PNG, JPG, JPEG, WEBP (Max 5MB)");
    } finally {
      setIsUploading(false);
    }
  };

  // CATEGORY MUTATIONS
  const saveCategoryMutation = useMutation({
    mutationFn: async (payload: any) => {
      if (editingCat) {
        return apiClient.put(`/categories/${editingCat.id}`, payload);
      }
      return apiClient.post("/categories", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      setIsCatOpen(false);
      setEditingCat(null);
      setCatName("");
      setCatDesc("");
      toast.success("Category saved successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.detail || "Error saving category");
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiClient.delete(`/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      toast.success("Category deleted successfully!");
    },
  });

  // MENU ITEM MUTATIONS
  const saveItemMutation = useMutation({
    mutationFn: async (payload: any) => {
      if (editingItem) {
        return apiClient.put(`/menu/${editingItem.id}`, payload);
      }
      return apiClient.post("/menu", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-menu-items"] });
      setIsItemOpen(false);
      setEditingItem(null);
      setItemCategoryId("");
      setItemName("");
      setItemDesc("");
      setItemPrice("");
      setItemImg("");
      setItemVeg(true);
      setItemAvail(true);
      setItemFeatured(false);
      setItemBest(false);
      toast.success("Menu item saved successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.detail || "Error saving menu item");
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiClient.delete(`/menu/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-menu-items"] });
      toast.success("Menu item deleted successfully!");
    },
  });

  const toggleAvailabilityMutation = useMutation({
    mutationFn: async ({ id, is_available }: { id: number; is_available: boolean }) => {
      return apiClient.put(`/menu/${id}`, { is_available });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-menu-items"] });
      toast.success("Availability status toggled!");
    },
  });

  // Open Handlers
  const handleOpenCat = (cat: any = null) => {
    setEditingCat(cat);
    setCatName(cat ? cat.name : "");
    setCatDesc(cat ? cat.description : "");
    setIsCatOpen(true);
  };

  const handleOpenItem = (item: any = null) => {
    setEditingItem(item);
    setItemCategoryId(item ? String(item.category_id) : "");
    setItemName(item ? item.name : "");
    setItemDesc(item ? item.description : "");
    setItemPrice(item ? String(item.price) : "");
    setItemImg(item ? item.image_url || "" : "");
    setItemVeg(item ? item.is_veg : true);
    setItemAvail(item ? item.is_available : true);
    setItemFeatured(item ? item.is_featured : false);
    setItemBest(item ? item.is_best_seller : false);
    setIsItemOpen(true);
  };

  const handleSaveCat = (e: React.FormEvent) => {
    e.preventDefault();
    saveCategoryMutation.mutate({ name: catName, description: catDesc });
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemCategoryId) {
      toast.warning("Please select a category");
      return;
    }
    saveItemMutation.mutate({
      category_id: parseInt(itemCategoryId),
      name: itemName,
      description: itemDesc,
      price: parseFloat(itemPrice),
      image_url: itemImg || null,
      is_veg: itemVeg,
      is_available: itemAvail,
      is_featured: itemFeatured,
      is_best_seller: itemBest,
    });
  };

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Menu & Categories</h1>
          <p className="text-muted-foreground text-sm">Configure dishes, pricing, categories, and availability on the flyers.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-1 text-xs" onClick={() => handleOpenCat()}>
            <Plus className="h-4 w-4" /> Add Category
          </Button>
          <Button className="gap-1 text-xs" onClick={() => handleOpenItem()}>
            <Plus className="h-4 w-4" /> Add Menu Item
          </Button>
        </div>
      </div>

      {/* Grid: Left - Categories Table, Right - Menu Items Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Categories Section (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="text-lg font-bold text-foreground">Menu Categories</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="py-2">Name</TableHead>
                <TableHead className="py-2 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((cat: any) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <TableRow 
                    key={cat.id}
                    onClick={() => setSelectedCategory(isSelected ? null : cat.id)}
                    className={`cursor-pointer transition-colors ${isSelected ? "bg-primary/10 hover:bg-primary/15 border-l-4 border-l-primary" : ""}`}
                  >
                    <TableCell className="font-semibold py-2.5">
                      {cat.name}
                    </TableCell>
                    <TableCell className="text-right space-x-1.5 py-2.5" onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => handleOpenCat(cat)} className="text-primary hover:text-primary/80 text-xs font-semibold cursor-pointer">
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete Category '${cat.name}'? This will delete all associated items.`)) {
                            deleteCategoryMutation.mutate(cat.id);
                          }
                        }}
                        className="text-red-500 hover:text-red-700 text-xs font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })}

              {categories.length === 0 && (
                <TableRow>
                  <TableCell colSpan={2} className="text-center py-6 text-xs text-muted-foreground">
                    No categories found. Create one.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Menu Items Section (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-foreground">
              Menu Items {selectedCategory && `(${categories.find((c: any) => c.id === selectedCategory)?.name})`}
            </h3>
            {selectedCategory && (
              <button 
                onClick={() => setSelectedCategory(null)} 
                className="text-xs text-primary hover:underline font-bold cursor-pointer"
              >
                Clear Filter (Show All)
              </button>
            )}
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Dish</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead className="text-center">Veg</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-muted rounded-md overflow-hidden shrink-0 border border-border">
                        {item.image_url ? (
                          <img src={item.image_url} alt={item.name} className="h-full w-full object-cover" />
                        ) : (
                          <span className="h-full w-full flex items-center justify-center text-xs">📷</span>
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-sm text-foreground">{item.name}</span>
                          {item.is_featured && <Badge variant="primary" className="text-[9px] px-1 py-0 scale-90">Featured</Badge>}
                          {item.is_best_seller && <Badge variant="warning" className="text-[9px] px-1 py-0 scale-90">Best Seller</Badge>}
                        </div>
                        <p className="text-[10px] text-muted-foreground line-clamp-1 max-w-[200px]">{item.description}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs font-semibold">{item.category_name}</TableCell>
                  <TableCell className="font-extrabold text-sm text-primary">₹{item.price}</TableCell>
                  <TableCell className="text-center">
                    <span className="inline-flex justify-center items-center">
                      {item.is_veg ? (
                        <span className="inline-block h-2.5 w-2.5 rounded-full bg-green-500 border border-green-600" title="Veg" />
                      ) : (
                        <span className="inline-block h-2.5 w-2.5 rounded-full bg-red-500 border border-red-600" title="Non-Veg" />
                      )}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <button
                      onClick={() => toggleAvailabilityMutation.mutate({ id: item.id, is_available: !item.is_available })}
                      className="cursor-pointer focus:outline-none"
                    >
                      {item.is_available ? (
                        <Badge variant="success" className="gap-1 flex items-center w-fit mx-auto cursor-pointer">
                          Available
                        </Badge>
                      ) : (
                        <Badge variant="danger" className="gap-1 flex items-center w-fit mx-auto cursor-pointer">
                          Unavailable
                        </Badge>
                      )}
                    </button>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <button 
                      onClick={() => handleOpenItem(item)} 
                      className="text-primary hover:text-primary/80 p-1.5 rounded-full hover:bg-muted cursor-pointer inline-flex items-center justify-center border border-border/40"
                      title="Edit Item"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete menu item '${item.name}'?`)) {
                          deleteItemMutation.mutate(item.id);
                        }
                      }}
                      className="text-red-500 hover:text-red-700 p-1.5 rounded-full hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer inline-flex items-center justify-center border border-red-100 dark:border-red-950/40"
                      title="Delete Item"
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}

              {filteredItems.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-xs text-muted-foreground">
                    No dishes loaded. Add new menu items to list them.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Category Modal */}
      <Dialog isOpen={isCatOpen} onClose={() => setIsCatOpen(false)} title={editingCat ? "Edit Category" : "Add New Category"}>
        <form onSubmit={handleSaveCat} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Category Name *</label>
            <Input
              required
              placeholder="e.g. Starters, Main Course, Breads"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Description</label>
            <Textarea
              placeholder="Provide a brief description of what this category contains..."
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full font-bold shadow-md" isLoading={saveCategoryMutation.isPending}>
            Save Category
          </Button>
        </form>
      </Dialog>

      {/* Menu Item Modal */}
      <Dialog isOpen={isItemOpen} onClose={() => setIsItemOpen(false)} title={editingItem ? "Edit Menu Item" : "Add New Menu Item"}>
        <form onSubmit={handleSaveItem} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Category *</label>
              <Select
                required
                value={itemCategoryId}
                onChange={(e) => setItemCategoryId(e.target.value)}
              >
                <option value="">-- Choose Category --</option>
                {categories.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Item Price (₹) *</label>
              <Input
                required
                type="number"
                step="0.01"
                min="0"
                placeholder="250.00"
                value={itemPrice}
                onChange={(e) => setItemPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Item Name *</label>
            <Input
              required
              placeholder="e.g. Garlic Batti"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Description</label>
            <Textarea
              placeholder="Describe the dish ingredients, spice level, or how it is served..."
              value={itemDesc}
              onChange={(e) => setItemDesc(e.target.value)}
            />
          </div>

          <div className="space-y-1.5 border-t border-border pt-3">
            <label className="text-xs font-semibold text-muted-foreground">Menu Item Image</label>
            <div className="flex gap-4 items-center mt-1">
              <div className="h-16 w-16 bg-muted border rounded-md overflow-hidden flex items-center justify-center shrink-0">
                {itemImg ? (
                  <img src={itemImg} alt="Uploaded menu preview" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-xs text-muted-foreground">No image</span>
                )}
              </div>
              <div className="flex-1 space-y-1.5">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="text-xs cursor-pointer block w-full text-muted-foreground"
                />
                <p className="text-[10px] text-muted-foreground">Max upload size is 5MB. PNG, JPG, JPEG, WEBP supported.</p>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-3 space-y-3">
            <label className="text-xs font-semibold text-muted-foreground">Item Configurations</label>
            
            <div className="grid grid-cols-2 gap-4">
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={itemVeg}
                  onChange={(e) => setItemVeg(e.target.checked)}
                  className="accent-primary h-4 w-4 border-border rounded"
                />
                Is Vegetarian (Veg Only)
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={itemAvail}
                  onChange={(e) => setItemAvail(e.target.checked)}
                  className="accent-primary h-4 w-4 border-border rounded"
                />
                Is Available In Stock
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={itemFeatured}
                  onChange={(e) => setItemFeatured(e.target.checked)}
                  className="accent-primary h-4 w-4 border-border rounded"
                />
                Featured (Banner list)
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={itemBest}
                  onChange={(e) => setItemBest(e.target.checked)}
                  className="accent-primary h-4 w-4 border-border rounded"
                />
                Best Seller Dish
              </label>
            </div>
          </div>

          <Button type="submit" className="w-full font-bold shadow-md pt-2" isLoading={saveItemMutation.isPending || isUploading}>
            Save Menu Item
          </Button>
        </form>
      </Dialog>
    </div>
  );
}
