import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { apiClient } from "../api/client";
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, useToast } from "../components/ui";
import { Lock, Mail, Eye, EyeOff } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useMutation({
    mutationFn: async (credentials: any) => {
      const res = await apiClient.post("/auth/login-json", credentials);
      return res.data;
    },
    onSuccess: (data) => {
      // Save details to LocalStorage
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("refresh_token", data.refresh_token);
      localStorage.setItem("user_role", data.role);
      localStorage.setItem("user_name", data.name);
      localStorage.setItem("user_email", data.email);
      
      toast.success(`Welcome back, ${data.name}!`);

      // Role based routing
      if (data.role === "Cashier") {
        navigate("/pos");
      } else {
        navigate("/admin/dashboard");
      }
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.detail || "Invalid login credentials. Please try again.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ email, password });
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <Card className="max-w-md w-full shadow-xl border-border/80 bg-card">
        <CardHeader className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center text-xl">
            🔒
          </div>
          <CardTitle className="text-2xl font-bold">Staff Login</CardTitle>
          <CardDescription>Enter credentials to access Dal Batti Junction Management Portal</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" /> Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@dalbatti.com"
                className="w-full h-10 border border-border bg-background rounded-md px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5" /> Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 border border-border bg-background pl-3 pr-10 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Button type="submit" className="w-full font-bold shadow-lg" isLoading={loginMutation.isPending}>
                Sign In
              </Button>
              <Button type="button" variant="outline" className="w-full font-semibold" onClick={() => navigate("/")}>
                🏠 Back to Home Page
              </Button>
            </div>
          </form>

          {/* Quick Info Block for Demo/Testing */}
          <div className="mt-6 p-4 rounded-lg bg-muted/40 border text-xs space-y-2">
            <h5 className="font-bold text-foreground">Fast Access Logins (Seeded):</h5>
            <ul className="space-y-1.5 text-muted-foreground">
              <li>• <strong className="text-foreground">Super Admin:</strong> admin@dalbatti.com / admin123</li>
              <li>• <strong className="text-foreground">Manager:</strong> manager@dalbatti.com / manager123</li>
              <li>• <strong className="text-foreground">Cashier:</strong> cashier@dalbatti.com / cashier123</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
