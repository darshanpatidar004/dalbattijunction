import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../api/client";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Badge, Button, Dialog, useToast, Input } from "../components/ui";
import { Calendar, Search, Phone, Mail, Clock, Grid3X3, Trash2, Crown, Sparkles, Utensils, User } from "lucide-react";

export default function Reservations() {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [searchQuery, setSearchQuery] = useState("");

  // Table direct reservation state (from floor plan or header button)
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState<any>(null);
  const [bookTableNumber, setBookTableNumber] = useState("");
  const [bookMembers, setBookMembers] = useState(2);
  const [bookName, setBookName] = useState("");
  const [bookPhone, setBookPhone] = useState("");
  const [bookDateTime, setBookDateTime] = useState("");
  const [isReserving, setIsReserving] = useState(false);

  // Assign Table state for inquiries
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [assigningReservation, setAssigningReservation] = useState<any>(null);
  const [selectedAssignTableNumber, setSelectedAssignTableNumber] = useState("");
  const [selectedAssignDateTime, setSelectedAssignDateTime] = useState("");
  const [assignName, setAssignName] = useState("");
  const [assignPhone, setAssignPhone] = useState("");
  const [assignEmail, setAssignEmail] = useState("");
  const [assignMessage, setAssignMessage] = useState("");
  const [assignMembers, setAssignMembers] = useState(1);
  const [isAssigning, setIsAssigning] = useState(false);

  // Clicked reserved table details state
  const [isTableDetailModalOpen, setIsTableDetailModalOpen] = useState(false);
  const [clickedReservedReservation, setClickedReservedReservation] = useState<any>(null);

  // Fetch reservations query
  const { data: reservations = [], isLoading } = useQuery({
    queryKey: ["admin-reservations"],
    queryFn: async () => {
      const res = await apiClient.get("/reservations");
      return res.data;
    },
  });

  // Fetch Tables list
  const { data: tables = [], isLoading: isTablesLoading } = useQuery({
    queryKey: ["admin-tables"],
    queryFn: async () => {
      const res = await apiClient.get("/tables");
      return res.data;
    },
  });

  // Cancel/delete reservation mutation
  const cancelMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(`/reservations/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-reservations"] });
      toast.success("Reservation cancelled successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.detail || "Failed to cancel reservation.");
    }
  });

  // Handle table booking submit (direct from floor plan or header button)
  const handleBookTableSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetTableNumber = selectedTable ? selectedTable.number : bookTableNumber;
    if (!targetTableNumber) {
      toast.error("Please specify a dining table.");
      return;
    }

    // Phone validation (exactly 10 digits)
    const phoneDigits = bookPhone.trim();
    if (!/^\d{10}$/.test(phoneDigits)) {
      toast.error("Phone number must be exactly 10 digits.");
      return;
    }

    // Future validation
    const selectedDate = new Date(bookDateTime);
    const currentDate = new Date();
    if (selectedDate <= currentDate) {
      toast.error("Reservation time must be in the future.");
      return;
    }

    setIsReserving(true);
    try {
      const payload = {
        name: bookName,
        email: "admin-booking@dalbattijunction.com",
        phone: phoneDigits,
        subject: targetTableNumber, // Stored as table number e.g. "Table 1"
        message: `Admin/Manager reserved ${targetTableNumber} directly from Reservations floor plan.`,
        reservation_time: bookDateTime,
        members: bookMembers
      };

      await apiClient.post("/reservations", payload);
      queryClient.invalidateQueries({ queryKey: ["admin-reservations"] });
      toast.success(`${targetTableNumber} successfully reserved!`);
      
      // Reset form states
      setIsBookModalOpen(false);
      setSelectedTable(null);
      setBookName("");
      setBookPhone("");
      setBookDateTime("");
      setBookTableNumber("");
      setBookMembers(2);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to reserve table.");
    } finally {
      setIsReserving(false);
    }
  };

  // Handle assigning a table to an existing inquiry
  const handleAssignTableSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigningReservation || !selectedAssignTableNumber) return;

    // Validate phone
    const phoneDigits = assignPhone.trim();
    if (!/^\d{10}$/.test(phoneDigits)) {
      toast.error("Phone number must be exactly 10 digits.");
      return;
    }

    if (!selectedAssignDateTime) {
      toast.error("Please specify a reservation date and time.");
      return;
    }

    // Future validation
    const selectedDate = new Date(selectedAssignDateTime);
    const currentDate = new Date();
    if (selectedDate <= currentDate) {
      toast.error("Reservation time must be in the future.");
      return;
    }

    setIsAssigning(true);
    try {
      const payload = {
        name: assignName,
        email: assignEmail,
        phone: phoneDigits,
        subject: selectedAssignTableNumber, // Assign table
        message: assignMessage,
        reservation_time: selectedAssignDateTime,
        members: assignMembers
      };

      await apiClient.put(`/reservations/${assigningReservation.id}`, payload);
      queryClient.invalidateQueries({ queryKey: ["admin-reservations"] });
      toast.success(`Assigned ${selectedAssignTableNumber} to ${assignName}!`);
      
      // Reset
      setIsAssignModalOpen(false);
      setAssigningReservation(null);
      setSelectedAssignTableNumber("");
      setSelectedAssignDateTime("");
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to assign table.");
    } finally {
      setIsAssigning(false);
    }
  };

  // Unreserve / release an assigned table manually
  const handleUnreserveTable = async (res: any) => {
    if (!confirm(`Are you sure you want to release / unreserve the table for ${res.name}?`)) {
      return;
    }

    try {
      const payload = {
        name: res.name,
        email: res.email,
        phone: res.phone,
        subject: "Table Reservation Inquiry", // Set back to general subject
        message: res.message,
        reservation_time: res.reservation_time,
        members: res.members || 1
      };

      await apiClient.put(`/reservations/${res.id}`, payload);
      queryClient.invalidateQueries({ queryKey: ["admin-reservations"] });
      toast.success(`Successfully released table booking for ${res.name}.`);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to release table.");
    }
  };

  // Mark a reservation completed (releases table and updates status label)
  const handleMarkCompleted = async (res: any) => {
    try {
      const payload = {
        name: res.name,
        email: res.email,
        phone: res.phone,
        subject: "Completed", // Freed table
        message: `${res.message}\n[Status: Completed]`,
        reservation_time: res.reservation_time,
        members: res.members || 1
      };

      await apiClient.put(`/reservations/${res.id}`, payload);
      queryClient.invalidateQueries({ queryKey: ["admin-reservations"] });
      toast.success(`Successfully marked reservation for ${res.name} as Completed.`);
      setIsTableDetailModalOpen(false);
      setClickedReservedReservation(null);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to mark reservation as completed.");
    }
  };

  // Open assign table modal and pre-fill details from inquiry
  const handleOpenAssignModal = (res: any) => {
    setAssigningReservation(res);
    setSelectedAssignTableNumber(tables[0]?.number || "");
    setSelectedAssignDateTime(res.reservation_time || "");
    setAssignName(res.name || "");
    setAssignPhone(res.phone || "");
    setAssignEmail(res.email || "");
    setAssignMessage(res.message || "");
    setAssignMembers(res.members || 2);
    setIsAssignModalOpen(true);
  };

  // Release table inside detail modal
  const handleReleaseTableInsideDetail = async (res: any) => {
    await handleUnreserveTable(res);
    setIsTableDetailModalOpen(false);
    setClickedReservedReservation(null);
  };

  // Modify reservation inside detail modal
  const handleModifyReservationInsideDetail = (res: any) => {
    setIsTableDetailModalOpen(false);
    setClickedReservedReservation(null);
    handleOpenAssignModal(res);
  };

  // Compute live table status based on reservations database (reserves for 1 hour only)
  const getTableStatus = (tableNumber: string, dbStatus: string) => {
    const now = new Date().getTime();
    const duration = 1 * 60 * 60 * 1000; // 1 hour active booking window
    
    // Find active reservation matching this table
    const activeRes = reservations.find((r: any) => {
      if (!r.reservation_time || r.subject !== tableNumber) return false;
      const resTime = new Date(r.reservation_time).getTime();
      return now >= resTime && now <= (resTime + duration);
    });

    if (activeRes) {
      return { status: "Reserved", guestName: activeRes.name, time: activeRes.reservation_time, reservation: activeRes };
    }

    return { status: dbStatus, guestName: null, time: null, reservation: null };
  };

  // Get current local ISO string for datetime input "min" attribute (e.g. YYYY-MM-DDTHH:MM)
  const getCurrentLocalDateTimeString = () => {
    const tzOffset = new Date().getTimezoneOffset() * 60000;
    const localISOTime = new Date(Date.now() - tzOffset).toISOString().slice(0, 16);
    return localISOTime;
  };

  // Filter based on search input
  const filtered = reservations.filter((r: any) =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.phone.includes(searchQuery) ||
    r.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Customer Reservations</h1>
          <p className="text-sm text-muted-foreground">Manage and view table booking inquiries and guest feedback.</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by guest name, phone, or table..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-background border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
          />
        </div>
      </div>

      {/* 1. Floor Plan Layout Card */}
      <Card className="border border-border/80 shadow-lg bg-card">
        <CardHeader className="border-b border-border/40 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-xl font-bold flex items-center gap-2 text-foreground">
              <Grid3X3 className="h-5 w-5 text-primary" /> Live Table Floor Plan
            </CardTitle>
            <CardDescription>
              Restaurant dining room layout. Click any active table to view booking details or reserve.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex flex-wrap gap-3 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-full bg-green-500/10 border border-green-500 inline-block"></span> 
                Available
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-full bg-orange-500/15 border border-orange-500 inline-block"></span> 
                Reserved
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-full bg-red-500/10 border border-red-500 inline-block"></span> 
                Occupied
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-full bg-blue-500/10 border border-blue-500 inline-block"></span> 
                Cleaning
              </span>
            </div>
            
            <Button 
              size="sm" 
              onClick={() => {
                setSelectedTable(null);
                setBookTableNumber(tables[0]?.number || "");
                setBookMembers(2);
                setIsBookModalOpen(true);
              }}
              className="font-bold flex items-center gap-1.5"
            >
              <Calendar className="h-4 w-4" /> Add Booking
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {/* Visual Dining Area Container */}
          <div className="border-2 border-dashed border-border/60 rounded-2xl p-6 bg-muted/15 relative overflow-hidden">
            {/* Stage/Kitchen Header label */}
            <div className="w-full text-center py-2 bg-muted/60 border-b border-border rounded-t-xl font-bold text-[10px] text-muted-foreground uppercase tracking-widest mb-8 flex items-center justify-center gap-1.5">
              <Utensils className="h-3.5 w-3.5" /> Main Kitchen & Billing Counter
            </div>

            {isTablesLoading ? (
              <div className="py-12 text-center animate-pulse text-xs text-muted-foreground">Loading restaurant floor plan...</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-6">
                {tables.map((t: any) => {
                  const info = getTableStatus(t.number, t.status);
                  const isReserved = info.status === "Reserved";
                  
                  let statusColor = "bg-green-500/10 border-green-300 text-green-700 hover:border-green-400";
                  if (info.status === "Occupied") statusColor = "bg-red-500/10 border-red-300 text-red-700 hover:border-red-400";
                  else if (info.status === "Cleaning") statusColor = "bg-blue-500/10 border-blue-300 text-blue-700 hover:border-blue-400";
                  else if (isReserved) statusColor = "bg-orange-500/15 border-orange-400 text-orange-800 hover:border-orange-500";

                  return (
                    <div
                      key={t.id}
                      onClick={() => {
                        if (isReserved) {
                          setClickedReservedReservation(info.reservation);
                          setIsTableDetailModalOpen(true);
                          return;
                        }
                        if (info.status === "Occupied") {
                          toast.error(`${t.number} is currently occupied by active diners.`);
                          return;
                        }
                        if (info.status === "Cleaning") {
                          toast.error(`${t.number} is currently being cleaned.`);
                          return;
                        }
                        setSelectedTable(t);
                        setBookTableNumber(t.number);
                        setBookMembers(t.capacity);
                        setIsBookModalOpen(true);
                      }}
                      className={`border-2 rounded-2xl p-4 flex flex-col justify-between items-center text-center cursor-pointer transition-all hover:scale-[1.03] hover:shadow-md select-none h-44 ${statusColor}`}
                    >
                      <div className="space-y-1">
                        <Utensils className="h-6 w-6 text-muted-foreground/60 mx-auto" />
                        <h4 className="font-extrabold text-sm">{t.number}</h4>
                        <p className="text-[10px] opacity-75 font-semibold">Capacity: {t.capacity} Seats</p>
                      </div>

                      <div className="space-y-1.5 w-full">
                        <Badge 
                          variant={isReserved ? "warning" : info.status === "Occupied" ? "danger" : info.status === "Cleaning" ? "secondary" : "success"}
                          className="text-[9px] font-bold py-0.5 px-2"
                        >
                          {info.status}
                        </Badge>
                        
                        {isReserved && (
                          <div className="text-[9px] leading-tight font-medium opacity-90 line-clamp-2">
                            Guest: {info.guestName} <br />
                            Time: {new Date(info.time!).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Entrance Footer label */}
            <div className="w-full text-center py-2 bg-muted/30 border-t border-border rounded-b-xl font-bold text-[10px] text-muted-foreground uppercase tracking-widest mt-8 flex items-center justify-center gap-1.5">
              <Crown className="h-3.5 w-3.5" /> Main Entrance & Waiting Lounge
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Reservations List */}
      <Card className="border border-border/80 shadow-md bg-card">
        <CardHeader className="border-b border-border/40 pb-4">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" /> Active Inquiries & Bookings
          </CardTitle>
          <CardDescription>
            Total submissions: {filtered.length} {searchQuery && `(filtered from ${reservations.length})`}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-12 text-center animate-pulse space-y-3">
              <div className="h-4 bg-muted rounded w-2/3 mx-auto" />
              <div className="h-4 bg-muted rounded w-1/2 mx-auto" />
            </div>
          ) : filtered.length > 0 ? (
            <div className="divide-y divide-border/40">
              {filtered.map((res: any) => {
                const isCompleted = res.subject === "Completed";
                const isTableAssigned = tables.some((t: any) => t.number === res.subject);

                return (
                  <div key={res.id} className="p-6 hover:bg-muted/15 transition flex flex-col md:flex-row justify-between gap-6">
                    {/* Guest details */}
                    <div className="space-y-3 md:w-1/3">
                      <div className="space-y-1">
                        <h3 className="font-extrabold text-base text-foreground flex items-center gap-2">
                          {res.name}
                        </h3>
                        <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" />
                          <span>Submitted: {new Date(res.created_at).toLocaleString()}</span>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Phone className="h-3.5 w-3.5 text-primary/75" />
                          <span className="font-medium text-foreground">{res.phone}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail className="h-3.5 w-3.5 text-primary/75" />
                          <span className="hover:underline">{res.email}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="h-3.5 w-3.5 text-primary/75" />
                          <span className="font-bold text-foreground">Guests: {res.members || 1}</span>
                        </div>
                      </div>
                    </div>

                    {/* Inquiry details */}
                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {isCompleted ? (
                            <Badge variant="success" className="text-[10px] uppercase font-bold py-0.5 px-2">
                              Completed
                            </Badge>
                          ) : (
                            <Badge variant={isTableAssigned ? "warning" : "primary"} className="text-[10px] uppercase font-bold py-0.5 px-2">
                              {isTableAssigned ? `Assigned: ${res.subject}` : (res.subject || "Table Reservation")}
                            </Badge>
                          )}
                          {res.reservation_time && (
                            <Badge variant="success" className="text-[10px] font-bold py-0.5 px-2 flex items-center gap-1">
                              <Calendar className="h-3 w-3" /> Booking Time: {new Date(res.reservation_time).toLocaleString()}
                            </Badge>
                          )}
                        </div>

                        {/* Actions group */}
                        <div className="flex items-center gap-2">
                          {isTableAssigned && !isCompleted && (
                            <>
                              <button
                                onClick={() => handleMarkCompleted(res)}
                                className="text-green-600 hover:text-green-800 p-1.5 px-3 rounded-md hover:bg-green-50 dark:hover:bg-green-950/20 cursor-pointer border border-green-200 dark:border-green-950/40 flex items-center gap-1.5 text-[11px] font-bold"
                                title="Mark Booking Completed"
                              >
                                Mark Completed
                              </button>
                              <button
                                onClick={() => handleUnreserveTable(res)}
                                className="text-orange-600 hover:text-orange-800 p-1.5 px-3 rounded-md hover:bg-orange-50 dark:hover:bg-orange-950/20 cursor-pointer border border-orange-200 dark:border-orange-950/40 flex items-center gap-1.5 text-[11px] font-bold"
                                title="Unreserve / Release Table"
                              >
                                Unreserve
                              </button>
                            </>
                          )}
                          
                          {!isTableAssigned && !isCompleted && (
                            <button
                              onClick={() => handleOpenAssignModal(res)}
                              className="text-green-600 hover:text-green-800 p-1.5 px-3 rounded-md hover:bg-green-50 dark:hover:bg-green-950/20 cursor-pointer border border-green-200 dark:border-green-950/40 flex items-center gap-1.5 text-[11px] font-bold"
                              title="Assign Table"
                            >
                              Reserve Table
                            </button>
                          )}

                          <button
                            onClick={() => {
                              if (confirm(`Cancel and delete table reservation for ${res.name}?`)) {
                                cancelMutation.mutate(res.id);
                              }
                            }}
                            className="text-red-500 hover:text-red-700 p-1.5 px-3 rounded-md hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer border border-red-200 dark:border-red-950/40 flex items-center gap-1.5 text-[11px] font-bold"
                            title="Cancel Booking"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Cancel Booking
                          </button>
                        </div>
                      </div>
                      <div className="p-3 bg-muted/40 border border-border/50 rounded-lg text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed shadow-inner">
                        {res.message}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 space-y-3 bg-muted/5">
              <Calendar className="h-10 w-10 text-muted-foreground/40 mx-auto" />
              <p className="font-semibold text-muted-foreground text-sm">No reservations or inquiries found.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Book Table Dialog Modal (direct booking) */}
      <Dialog 
        isOpen={isBookModalOpen} 
        onClose={() => { setIsBookModalOpen(false); setSelectedTable(null); }} 
        title={selectedTable ? `New Booking - ${selectedTable?.number}` : "Create New Booking"}
      >
        <form onSubmit={handleBookTableSubmit} className="space-y-4">
          {selectedTable ? (
            <div className="text-xs text-muted-foreground border-b pb-2">
              <strong>Table Number:</strong> {selectedTable?.number} | <strong>Capacity:</strong> {selectedTable?.capacity} Seats
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Select Table *</label>
              <select
                required
                value={bookTableNumber}
                onChange={(e) => setBookTableNumber(e.target.value)}
                className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">-- Choose Seating Table --</option>
                {tables.map((t: any) => (
                  <option key={t.id} value={t.number}>
                    {t.number} ({t.capacity} Seats) - {t.status}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Guest Name *</label>
              <Input 
                required 
                placeholder="e.g. Rahul Sharma" 
                value={bookName} 
                onChange={(e) => setBookName(e.target.value)} 
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Contact Phone * (10 Digits)</label>
              <Input 
                required 
                type="tel" 
                maxLength={10} 
                placeholder="e.g. 9876543210" 
                value={bookPhone} 
                onChange={(e) => setBookPhone(e.target.value)} 
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Reservation Date & Time *</label>
              <Input 
                required 
                type="datetime-local" 
                min={getCurrentLocalDateTimeString()}
                value={bookDateTime} 
                onChange={(e) => setBookDateTime(e.target.value)} 
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Number of Guests *</label>
              <Input 
                required 
                type="number"
                min={1}
                value={bookMembers} 
                onChange={(e) => setBookMembers(parseInt(e.target.value) || 2)} 
              />
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full font-bold shadow-md animate-fade-in" 
            isLoading={isReserving}
          >
            Confirm Reservation
          </Button>
        </form>
      </Dialog>

      {/* Assign Table Dialog Modal (from Inquiry list - Editable fields) */}
      <Dialog 
        isOpen={isAssignModalOpen} 
        onClose={() => { setIsAssignModalOpen(false); setAssigningReservation(null); }} 
        title={`Assign Table & Confirm Details - ${assignName}`}
      >
        <form onSubmit={handleAssignTableSubmit} className="space-y-4">
          <div className="text-xs text-muted-foreground border-b pb-2">
            Confirm or change the reservation details, then assign the dining table.
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Guest Name *</label>
              <Input 
                required 
                value={assignName} 
                onChange={(e) => setAssignName(e.target.value)} 
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Phone Number *</label>
              <Input 
                required 
                maxLength={10}
                value={assignPhone} 
                onChange={(e) => setAssignPhone(e.target.value)} 
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Guest Email</label>
              <Input 
                type="email"
                value={assignEmail} 
                onChange={(e) => setAssignEmail(e.target.value)} 
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Number of Guests *</label>
              <Input 
                required 
                type="number"
                min={1}
                value={assignMembers} 
                onChange={(e) => setAssignMembers(parseInt(e.target.value) || 1)} 
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Select Table *</label>
              <select
                required
                value={selectedAssignTableNumber}
                onChange={(e) => setSelectedAssignTableNumber(e.target.value)}
                className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus:ring-1 focus:ring-primary"
              >
                {tables.map((t: any) => (
                  <option key={t.id} value={t.number}>
                    {t.number} ({t.capacity} Seats) - {t.status}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Reservation Timing *</label>
              <Input 
                required 
                type="datetime-local" 
                min={getCurrentLocalDateTimeString()}
                value={selectedAssignDateTime} 
                onChange={(e) => setSelectedAssignDateTime(e.target.value)} 
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Special Request / Message</label>
            <textarea
              value={assignMessage}
              onChange={(e) => setAssignMessage(e.target.value)}
              className="flex min-h-[60px] w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full font-bold shadow-md" 
            isLoading={isAssigning}
          >
            Confirm Reservation & Table Assignment
          </Button>
        </form>
      </Dialog>

      {/* Reserved Table Details Dialog Modal */}
      <Dialog
        isOpen={isTableDetailModalOpen}
        onClose={() => { setIsTableDetailModalOpen(false); setClickedReservedReservation(null); }}
        title={`Reserved Table Details - ${clickedReservedReservation?.subject}`}
      >
        {clickedReservedReservation && (
          <div className="space-y-4">
            <div className="text-xs text-muted-foreground border-b pb-2 flex items-center justify-between">
              <span><strong>Assigned Table:</strong> {clickedReservedReservation.subject}</span>
              <Badge variant="warning">Reserved Seating</Badge>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground block">Guest Name</span>
                <span className="font-bold flex items-center gap-1.5 text-foreground">
                  <User className="h-4 w-4 text-primary" /> {clickedReservedReservation.name}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground block">Contact Phone</span>
                <span className="font-bold flex items-center gap-1.5 text-foreground">
                  <Phone className="h-4 w-4 text-primary" /> {clickedReservedReservation.phone}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground block">Booking Date & Time</span>
                <span className="font-bold flex items-center gap-1.5 text-foreground">
                  <Calendar className="h-4 w-4 text-primary" /> {new Date(clickedReservedReservation.reservation_time).toLocaleString()}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground block">Guests Count</span>
                <span className="font-bold flex items-center gap-1.5 text-foreground">
                  <User className="h-4 w-4 text-primary" /> {clickedReservedReservation.members || 1} Guests
                </span>
              </div>
            </div>

            <div className="space-y-1 text-sm">
              <span className="text-xs text-muted-foreground block">Special Request / Message</span>
              <div className="p-3 bg-muted/40 border border-border/50 rounded-lg text-foreground/90 whitespace-pre-wrap leading-relaxed shadow-inner">
                {clickedReservedReservation.message || "No special requests noted."}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t">
              <Button 
                variant="outline" 
                onClick={() => handleModifyReservationInsideDetail(clickedReservedReservation)}
                className="font-bold text-xs"
              >
                Modify
              </Button>
              <Button 
                variant="outline" 
                onClick={() => handleReleaseTableInsideDetail(clickedReservedReservation)}
                className="font-bold text-xs text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950/10 border-orange-200 dark:border-orange-950/40"
              >
                Unreserve
              </Button>
              <Button 
                onClick={() => handleMarkCompleted(clickedReservedReservation)}
                className="font-bold text-xs bg-green-600 hover:bg-green-700 text-white"
              >
                Complete
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
