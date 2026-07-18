import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "../api/client";
import { Card, Badge, Dialog, useToast, Button } from "../components/ui";
import Hero from "../components/Hero";
import { Search, Heart, ClipboardList, Trash2, Crown, Sparkles } from "lucide-react";

export default function MenuPortal() {
  const toast = useToast();

  // States
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [selectedDish, setSelectedDish] = useState<any>(null);

  // Temporary in-memory selection list. Clears automatically when the page is refreshed or reloaded.
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  // Fetch Categories
  const { data: categories = [] } = useQuery({
    queryKey: ["menu-categories"],
    queryFn: async () => {
      const res = await apiClient.get("/categories");
      return res.data;
    },
  });

  // Fetch Menu Items
  const { data: menuItems = [], isLoading } = useQuery({
    queryKey: ["menu-items", selectedCategory, searchQuery],
    queryFn: async () => {
      let url = "/menu?is_available=true";
      if (selectedCategory) url += `&category_id=${selectedCategory}`;
      if (searchQuery) url += `&query=${encodeURIComponent(searchQuery)}`;
      const res = await apiClient.get(url);
      return res.data;
    },
  });

  // Filter local veg items
  const displayedItems = vegOnly
    ? menuItems.filter((item: any) => item.is_veg)
    : menuItems;

  const toggleWishlist = (e: React.MouseEvent, item: any) => {
    e.stopPropagation(); // Stop click from opening details modal
    const exists = wishlist.some((w) => w.id === item.id);
    let updated;
    if (exists) {
      updated = wishlist.filter((w) => w.id !== item.id);
      toast.success(`Removed "${item.name}" from your selection.`);
    } else {
      updated = [...wishlist, item];
      toast.success(`Added "${item.name}" to your selection.`);
    }
    setWishlist(updated);
  };

  const clearWishlist = () => {
    setWishlist([]);
    toast.success("Your selection list has been cleared.");
  };

  return (
    <div className="max-w-[92vw] mx-auto px-4 py-8 space-y-8 pb-24 relative">
      <Hero imageUrl="/uploads/dalbaflathali.png" eyebrow={<span className="flex items-center gap-1.5"><Crown className="h-3.5 w-3.5" /> Menu</span>} title={<>Our Menu Delicacies</>} subtitle={"Browse through our authentic Rajasthani special dishes. Click the heart icon to shortlist items for your list."} />

      {/* Filter and Search bars */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between bg-card p-4 rounded-xl border border-border shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search dishes by name or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-background border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
          />
        </div>
        <div className="flex gap-3 items-center">
          <button
            onClick={() => setVegOnly(!vegOnly)}
            className={`h-10 px-4 border rounded-md text-sm font-semibold flex items-center gap-2 cursor-pointer transition ${
              vegOnly ? "bg-green-500/10 border-green-500 text-green-600" : "border-border text-foreground hover:bg-muted"
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-green-500 border border-green-600 inline-block"></span> Veg Only
          </button>
        </div>
      </div>

      {/* Categories Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`h-9 px-4 py-1 text-sm font-semibold rounded-full border cursor-pointer transition ${
            selectedCategory === null
              ? "bg-primary text-primary-foreground border-primary"
              : "border-border text-foreground hover:bg-muted"
          }`}
        >
          All Items
        </button>
        {categories.map((cat: any) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`h-9 px-4 py-1 text-sm font-semibold rounded-full border cursor-pointer transition ${
              selectedCategory === cat.id
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-foreground hover:bg-muted"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Dishes List */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="animate-pulse flex h-32 bg-muted" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedItems.map((item: any) => (
            <Card 
              key={item.id} 
              className="flex overflow-hidden border border-border hover:border-primary/10 transition shadow-sm h-36 group relative"
            >
              {/* Image Column */}
              <div className="w-1/3 bg-muted relative overflow-hidden">
                {item.image_url ? (
                  <img 
                    src={item.image_url} 
                    alt={item.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300" 
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      const parent = (e.target as HTMLImageElement).parentElement;
                      if (parent) {
                        const fallback = document.createElement('div');
                        fallback.className = "w-full h-full flex flex-col items-center justify-center bg-muted/65 text-muted-foreground/60 text-[9px] font-bold uppercase tracking-wider p-2 text-center";
                        fallback.innerHTML = `<svg class="h-6 w-6 mb-1 opacity-40 text-primary mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg><span>${item.name}</span>`;
                        parent.appendChild(fallback);
                      }
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">📷</div>
                )}
                {item.is_best_seller && (
                  <Badge variant="warning" className="absolute top-1.5 left-1.5 text-[9px] px-1 py-0 shadow">
                    ⭐ Best Seller
                  </Badge>
                )}

                {/* Wishlist Add Icon */}
                <button
                  onClick={(e) => toggleWishlist(e, item)}
                  className="absolute top-1.5 right-1.5 p-1.5 rounded-full bg-white/90 hover:bg-white text-gray-500 hover:text-red-500 shadow transition-all cursor-pointer z-10"
                  title="Add to my list"
                >
                  <Heart 
                    className={`h-3.5 w-3.5 transition-all ${
                      wishlist.some((w) => w.id === item.id) ? "fill-red-500 text-red-500 scale-110" : "text-gray-400"
                    }`}
                  />
                </button>
              </div>

              {/* Text Column */}
              <div className="w-2/3 p-4 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className={`p-0.5 rounded border flex items-center justify-center ${item.is_veg ? "border-green-500/80 bg-green-500/5" : "border-red-500/80 bg-red-500/5"}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${item.is_veg ? "bg-green-600" : "bg-red-600"}`} />
                    </span>
                    <h3 className="font-extrabold text-sm text-foreground line-clamp-1 group-hover:text-primary transition-colors">{item.name}</h3>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{item.description}</p>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-border/40">
                  <span className="text-xs text-muted-foreground font-semibold">Price:</span>
                  <span className="font-black text-sm text-primary">₹{item.price}</span>
                </div>
              </div>
            </Card>
          ))}

          {displayedItems.length === 0 && (
            <div className="col-span-full text-center py-16 space-y-3 bg-card border border-dashed border-border rounded-xl">
              <ClipboardList className="h-10 w-10 text-muted-foreground/40 mx-auto" />
              <p className="text-sm font-semibold text-muted-foreground">No dishes matching current selection.</p>
            </div>
          )}
        </div>
      )}

      {/* Floating Selected List Badge */}
      {wishlist.length > 0 && (
        <button
          onClick={() => setIsWishlistOpen(true)}
          className="fixed bottom-6 right-6 z-50 bg-primary hover:bg-primary/95 text-primary-foreground font-black px-5 py-3.5 rounded-full shadow-2xl flex items-center gap-2 transition-all hover:scale-105 active:scale-95 animate-bounce"
          style={{ animationDuration: "2.5s" }}
        >
          <ClipboardList className="h-5 w-5" />
          <span>My Selection ({wishlist.length})</span>
        </button>
      )}

      {/* Dish Detail Dialog Popup Removed */}

      {/* Wishlist Dialog */}
      <Dialog isOpen={isWishlistOpen} onClose={() => setIsWishlistOpen(false)} title="My Selected Dishes">
        <div className="space-y-4">
          <p className="text-xs text-muted-foreground leading-relaxed">
            Show this shortlist of your favorite dishes to the waiter when they arrive at your table to take your order!
          </p>

          <div className="max-h-64 overflow-y-auto space-y-2 pr-1 border border-border/30 rounded-lg p-2 bg-muted/5">
            {wishlist.map((item) => (
              <div key={item.id} className="flex items-center justify-between border border-border/60 bg-card p-3 rounded-lg shadow-sm">
                <div className="flex items-center gap-2">
                  <span className={`p-0.5 rounded border flex items-center justify-center ${item.is_veg ? "border-green-500/80 bg-green-500/5" : "border-red-500/80 bg-red-500/5"}`}>
                    <span className={`h-1 w-1 rounded-full ${item.is_veg ? "bg-green-600" : "bg-red-600"}`} />
                  </span>
                  <span className="font-bold text-sm text-foreground line-clamp-1">{item.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-black text-sm text-primary">₹{item.price}</span>
                  <button 
                    onClick={(e) => toggleWishlist(e, item)} 
                    className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-full"
                    title="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Sum calculation removed */}

          <div className="grid grid-cols-2 gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={clearWishlist} className="font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/10">
              Clear List
            </Button>
            <Button size="sm" onClick={() => setIsWishlistOpen(false)} className="font-bold">
              Close List
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
