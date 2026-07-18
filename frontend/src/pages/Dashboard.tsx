import React from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "../api/client";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Badge, Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../components/ui";
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, ShoppingBag, Calendar, Users, Clock, Sparkles } from "lucide-react";

const COLORS = ["#f97316", "#3b82f6", "#22c55e", "#eab308", "#a855f7", "#ec4899"];

export default function Dashboard() {
  const { data: stats = {}, isLoading } = useQuery({
    queryKey: ["analytics-summary"],
    queryFn: async () => {
      const res = await apiClient.get("/analytics/summary");
      return res.data;
    },
    refetchInterval: 30000, // Auto refresh every 30s
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-pulse">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="h-28 bg-muted" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
          <Card className="h-80 bg-muted" />
          <Card className="h-80 bg-muted" />
        </div>
      </div>
    );
  }

  // Fallbacks
  const todayRevenue = stats.today_revenue || 0;
  const todayOrders = stats.today_orders || 0;
  const weeklyRevenue = stats.weekly_revenue || 0;
  const monthlyRevenue = stats.monthly_revenue || 0;
  const popularDishes = stats.popular_dishes || [];
  const revenueChart = stats.revenue_chart || [];
  const peakHours = stats.peak_hours || [];
  const topCustomers = stats.top_customers || [];
  const orderStatuses = stats.order_statuses || [];

  return (
    <div className="p-6 space-y-8">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Analytics Dashboard</h1>
          <p className="text-muted-foreground text-sm">Real-time performance metrics and sales trends of Dal Batti Junction.</p>
        </div>
        <Badge variant="success" className="px-3 py-1 animate-pulse">
          ● Live Tracking
        </Badge>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="hover:border-primary/30 transition shadow-sm bg-card">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Today's Revenue</span>
              <h3 className="text-2xl font-black text-foreground">₹{Number(todayRevenue).toFixed(2)}</h3>
              <p className="text-[10px] text-green-600 font-semibold">↑ Spicing up today</p>
            </div>
            <div className="p-3 rounded-full bg-primary/10 text-primary">
              <TrendingUp className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:border-primary/30 transition shadow-sm bg-card">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Today's Orders</span>
              <h3 className="text-2xl font-black text-foreground">{todayOrders}</h3>
              <p className="text-[10px] text-muted-foreground">Kitchen is cooking</p>
            </div>
            <div className="p-3 rounded-full bg-blue-500/10 text-blue-500">
              <ShoppingBag className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:border-primary/30 transition shadow-sm bg-card">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Weekly Revenue (7d)</span>
              <h3 className="text-2xl font-black text-foreground">₹{Number(weeklyRevenue).toFixed(2)}</h3>
              <p className="text-[10px] text-muted-foreground">Past 7 days aggregated</p>
            </div>
            <div className="p-3 rounded-full bg-green-500/10 text-green-500">
              <Calendar className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:border-primary/30 transition shadow-sm bg-card">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Monthly Revenue (30d)</span>
              <h3 className="text-2xl font-black text-foreground">₹{Number(monthlyRevenue).toFixed(2)}</h3>
              <p className="text-[10px] text-muted-foreground">Monthly rolling summary</p>
            </div>
            <div className="p-3 rounded-full bg-purple-500/10 text-purple-500">
              <Users className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts section 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Daily Revenue Chart */}
        <Card className="bg-card border border-border/80">
          <CardHeader>
            <CardTitle>Sales Trend</CardTitle>
            <CardDescription>Daily revenue and order volumes over the past 7 days</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueChart}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="date" stroke="currentColor" fontSize={11} opacity={0.6} />
                <YAxis yAxisId="left" stroke="currentColor" fontSize={11} opacity={0.6} />
                <YAxis yAxisId="right" orientation="right" stroke="currentColor" fontSize={11} opacity={0.6} />
                <Tooltip contentStyle={{ backgroundColor: "var(--color-card)", borderColor: "var(--color-border)" }} />
                <Legend verticalAlign="top" height={36} />
                <Line yAxisId="left" type="monotone" dataKey="revenue" name="Revenue (₹)" stroke="#f97316" strokeWidth={3} activeDot={{ r: 8 }} />
                <Line yAxisId="right" type="monotone" dataKey="orders" name="Orders (qty)" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* 2. Popular Dishes */}
        <Card className="bg-card border border-border/80">
          <CardHeader>
            <CardTitle>Best Selling Items</CardTitle>
            <CardDescription>Top 5 dishes based on sales volume</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={popularDishes}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="name" stroke="currentColor" fontSize={10} opacity={0.6} />
                <YAxis stroke="currentColor" fontSize={11} opacity={0.6} />
                <Tooltip contentStyle={{ backgroundColor: "var(--color-card)", borderColor: "var(--color-border)" }} />
                <Legend verticalAlign="top" height={36} />
                <Bar dataKey="quantity" name="Quantity Sold" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts section 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Peak Hours Area Chart (2 Cols) */}
        <Card className="lg:col-span-2 bg-card border border-border/80">
          <CardHeader>
            <CardTitle>Peak Dining Hours</CardTitle>
            <CardDescription>Hourly analysis of orders to identify rush times</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {peakHours.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={peakHours}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="hour" stroke="currentColor" fontSize={11} opacity={0.6} />
                  <YAxis stroke="currentColor" fontSize={11} opacity={0.6} />
                  <Tooltip contentStyle={{ backgroundColor: "var(--color-card)", borderColor: "var(--color-border)" }} />
                  <Area type="monotone" dataKey="orders" name="Order count" stroke="#22c55e" fill="rgba(34, 197, 94, 0.2)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                No orders registered yet to map peak hours.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order Status Distribution Pie Chart (1 Col) */}
        <Card className="bg-card border border-border/80">
          <CardHeader>
            <CardTitle>Order Status Ratio</CardTitle>
            <CardDescription>Current preparation distribution</CardDescription>
          </CardHeader>
          <CardContent className="h-72 flex justify-center items-center relative">
            {orderStatuses.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={orderStatuses}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={70}
                    label={({ name, percent }: any) => `${name || ""} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {orderStatuses.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-muted-foreground">No orders tracked today.</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom section: Top Customers */}
      <Card className="bg-card border border-border/80 shadow-md">
        <CardHeader>
          <CardTitle>Top Customers & Loyalty Club</CardTitle>
          <CardDescription>Valued diners with the highest spending records and loyalty points accumulated.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer Name</TableHead>
                <TableHead>Contact Phone</TableHead>
                <TableHead className="text-right">Total Amount Spent</TableHead>
                <TableHead className="text-right">Loyalty Points Balance</TableHead>
                <TableHead className="text-center">Member Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topCustomers.map((cust: any, i: number) => (
                <TableRow key={i}>
                  <TableCell className="font-bold flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground inline mr-1.5" /> {cust.name}
                  </TableCell>
                  <TableCell>{cust.phone}</TableCell>
                  <TableCell className="text-right font-semibold text-primary">₹{Number(cust.spend || 0).toFixed(2)}</TableCell>
                  <TableCell className="text-right font-semibold text-green-600">{cust.points} pts</TableCell>
                  <TableCell className="text-center">
                    <Badge variant={cust.spend >= 1000 ? "primary" : "secondary"}>
                      {cust.spend >= 1500 ? "Royal Elite" : cust.spend >= 800 ? "Gold Member" : "Silver Member"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}

              {topCustomers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-6 text-xs text-muted-foreground">
                    No customer loyalty profiles generated yet. Complete orders to seed customers.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
