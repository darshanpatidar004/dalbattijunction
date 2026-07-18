import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../api/client";
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, useToast, Input, Textarea, Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui";
import { Save, Globe, Eye, MessageSquare, Info } from "lucide-react";

export default function WebsiteContentManagement() {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [form, setForm] = useState<Record<string, string>>({
    hero_title: "",
    hero_subtitle: "",
    restaurant_story: "",
    contact_address: "",
    contact_phone: "",
    contact_email: "",
    opening_hours: "",
    seo_title: "",
    seo_description: "",
  });

  // Fetch Website Content key-values
  const { data: kv = {}, isLoading } = useQuery({
    queryKey: ["admin-website-kv"],
    queryFn: async () => {
      const res = await apiClient.get("/website/key-value");
      return res.data;
    },
  });

  // Prepopulate form when data loads
  useEffect(() => {
    if (Object.keys(kv).length > 0) {
      setForm({
        hero_title: kv.hero_title || "",
        hero_subtitle: kv.hero_subtitle || "",
        restaurant_story: kv.restaurant_story || "",
        contact_address: kv.contact_address || "",
        contact_phone: kv.contact_phone || "",
        contact_email: kv.contact_email || "",
        opening_hours: kv.opening_hours || "",
        seo_title: kv.seo_title || "",
        seo_description: kv.seo_description || "",
      });
    }
  }, [kv]);

  const saveMutation = useMutation({
    mutationFn: async (payload: any) => {
      return apiClient.post("/website/batch", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-website-kv"] });
      queryClient.invalidateQueries({ queryKey: ["website-kv"] });
      toast.success("Website contents updated successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.detail || "Failed to update website content");
    },
  });

  const handleChange = (key: string, val: string) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(form);
  };

  if (isLoading) {
    return <div className="p-6 text-xs text-muted-foreground animate-pulse">Loading website copy configurations...</div>;
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Website Customizer</h1>
          <p className="text-muted-foreground text-sm">Update landing page banner copy, opening hours, contact details, and SEO tags without code.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
        <Tabs defaultValue="hero">
          <TabsList className="grid grid-cols-4 w-fit gap-2">
            <TabsTrigger value="hero">Hero Banner</TabsTrigger>
            <TabsTrigger value="about">Story & History</TabsTrigger>
            <TabsTrigger value="contact">Contact & Hours</TabsTrigger>
            <TabsTrigger value="seo">SEO Metadata</TabsTrigger>
          </TabsList>

          {/* Hero tab */}
          <TabsContent value="hero">
            <Card className="border border-border/80 shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Eye className="h-5 w-5 text-primary" /> Hero Welcome Banner
                </CardTitle>
                <CardDescription>Configure key landing text that visitors see immediately upon landing on the homepage.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground">Hero Welcome Title</label>
                  <Input
                    value={form.hero_title}
                    onChange={(e) => handleChange("hero_title", e.target.value)}
                    placeholder="Welcome to Dal Batti Junction"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground">Hero Subtitle</label>
                  <Input
                    value={form.hero_subtitle}
                    onChange={(e) => handleChange("hero_subtitle", e.target.value)}
                    placeholder="Authentic Rajasthani Taste & Royal Hospitality"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* About story tab */}
          <TabsContent value="about">
            <Card className="border border-border/80 shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Info className="h-5 w-5 text-primary" /> Story Text
                </CardTitle>
                <CardDescription>Adjust the paragraph detailing the history, ghee quality, and kitchen heritage.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground">Restaurant Story Paragraph</label>
                  <Textarea
                    rows={6}
                    value={form.restaurant_story}
                    onChange={(e) => handleChange("restaurant_story", e.target.value)}
                    placeholder="Describe how Dal Batti Junction was founded..."
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Contact tab */}
          <TabsContent value="contact">
            <Card className="border border-border/80 shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <MessageSquare className="h-5 w-5 text-primary" /> Contact Details & Hours
                </CardTitle>
                <CardDescription>Ensure that physical location, customer numbers, and emails are accurate.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground">Contact Phone</label>
                    <Input
                      value={form.contact_phone}
                      onChange={(e) => handleChange("contact_phone", e.target.value)}
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground">Contact Email</label>
                    <Input
                      value={form.contact_email}
                      onChange={(e) => handleChange("contact_email", e.target.value)}
                      placeholder="info@dalbattijunction.com"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground">Opening Hours Text</label>
                  <Input
                    value={form.opening_hours}
                    onChange={(e) => handleChange("opening_hours", e.target.value)}
                    placeholder="Mon - Sun: 11:00 AM - 11:00 PM"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground">Physical Address</label>
                  <Textarea
                    rows={3}
                    value={form.contact_address}
                    onChange={(e) => handleChange("contact_address", e.target.value)}
                    placeholder="e.g. 101, Royal Palace Road, Jaipur..."
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* SEO Metadata tab */}
          <TabsContent value="seo">
            <Card className="border border-border/80 shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Globe className="h-5 w-5 text-primary" /> SEO Search Metadata
                </CardTitle>
                <CardDescription>Update page headers and search summaries to improve ranking on Google search index.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground">SEO Page Title Tag</label>
                  <Input
                    value={form.seo_title}
                    onChange={(e) => handleChange("seo_title", e.target.value)}
                    placeholder="Dal Batti Junction | Best Rajasthani Restaurant"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground">SEO Meta Description</label>
                  <Textarea
                    rows={4}
                    value={form.seo_description}
                    onChange={(e) => handleChange("seo_description", e.target.value)}
                    placeholder="Enter meta description that summarizes the restaurant offerings..."
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Button type="submit" className="gap-2 font-bold shadow-lg h-11 px-6 w-full sm:w-auto" isLoading={saveMutation.isPending}>
          <Save className="h-4 w-4" /> Save Website Configurations
        </Button>
      </form>
    </div>
  );
}
