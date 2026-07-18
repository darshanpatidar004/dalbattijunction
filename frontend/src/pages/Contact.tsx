import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "../api/client";
import { Button, Card, CardContent, useToast } from "../components/ui";
import Hero from "../components/Hero";
import { MapPin, Phone, Mail, Clock, Send, Calendar } from "lucide-react";

export default function Contact() {
  const toast = useToast();
  const [formData, setFormData] = useState({ 
    name: "", 
    email: "", 
    phone: "", 
    subject: "", 
    message: "",
    reservation_time: "",
    members: "2"
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch website configurations
  const { data: kv = {} } = useQuery({
    queryKey: ["website-kv"],
    queryFn: async () => {
      const res = await apiClient.get("/website/key-value");
      return res.data;
    },
  });

  const phone = kv.contact_phone || "+91 98765 43210";
  const email = kv.contact_email || "info@dalbattijunction.com";
  const address = kv.contact_address || "101, Royal Palace Road, Jaipur, Rajasthan, India";
  const hours = kv.opening_hours || "Mon - Sun: 11:00 AM - 11:00 PM";

  // Get current local ISO string for datetime input "min" attribute (e.g. YYYY-MM-DDTHH:MM)
  const getCurrentLocalDateTimeString = () => {
    const tzOffset = new Date().getTimezoneOffset() * 60000;
    const localISOTime = new Date(Date.now() - tzOffset).toISOString().slice(0, 16);
    return localISOTime;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Phone number validation (exactly 10 digits)
    const phoneDigits = formData.phone.trim();
    if (!/^\d{10}$/.test(phoneDigits)) {
      toast.error("Phone number must be exactly 10 digits (e.g. 9876543210).");
      return;
    }

    // 2. Future time validation
    if (formData.reservation_time) {
      const selectedDate = new Date(formData.reservation_time);
      const currentDate = new Date();
      if (selectedDate <= currentDate) {
        toast.error("Reservation date and time must be in the future.");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        phone: phoneDigits,
        subject: formData.subject,
        message: formData.message,
        reservation_time: formData.reservation_time,
        members: parseInt(formData.members || "2")
      };
      await apiClient.post("/reservations", payload);
      toast.success("Your table reservation request has been submitted successfully! We will contact you soon.");
      setFormData({ name: "", email: "", phone: "", subject: "", message: "", reservation_time: "", members: "2" });
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to submit reservation. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-[92vw] mx-auto px-4 py-8 space-y-16">
      <Hero imageUrl="/uploads/dbj-mascot.jpeg" eyebrow={"Contact Us"} title={<>Get In Touch</>} subtitle={"Have queries about catering, table bookings, or feedback? Send us a message."} />

      {/* 2. Main Content */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Contact Info and Details */}
        <div className="space-y-8">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Contact Details</h2>
            <p className="text-muted-foreground">Feel free to contact us by phone or email, or visit our restaurant directly at the address below.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Card className="p-5 space-y-3 bg-muted/20">
              <MapPin className="h-6 w-6 text-primary" />
              <h4 className="font-bold text-sm">Our Location</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">{address}</p>
            </Card>

            <Card className="p-5 space-y-3 bg-muted/20">
              <Phone className="h-6 w-6 text-primary" />
              <h4 className="font-bold text-sm">Call Us</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Direct Outlet: {phone}<br />
                Catering: +91 99999 88888
              </p>
            </Card>

            <Card className="p-5 space-y-3 bg-muted/20">
              <Mail className="h-6 w-6 text-primary" />
              <h4 className="font-bold text-sm">Email Info</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Inquiries: {email}<br />
                Careers: jobs@dalbattijunction.com
              </p>
            </Card>

            <Card className="p-5 space-y-3 bg-muted/20">
              <Clock className="h-6 w-6 text-primary" />
              <h4 className="font-bold text-sm">Opening Hours</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">{hours}</p>
            </Card>
          </div>

          {/* Interactive Google Map embed */}
          <div className="h-72 rounded-xl border border-border overflow-hidden relative shadow-lg bg-card">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14234.673898565345!2d75.79515904838612!3d26.912433604921644!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x396db406a0c5c7bb%3A0xf6f69324ca957b44!2sJaipur%2C%20Rajasthan%2C%20India!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Dal Batti Junction Map Location"
              className="w-full h-full"
            ></iframe>
          </div>
        </div>

        {/* Contact Form */}
        <Card className="p-6 md:p-8 shadow-lg border border-border/80 bg-card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="text-xl font-bold mb-4">Send Us a Direct Message</h3>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-muted-foreground">Full Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Rahul Sharma"
                className="w-full h-10 border border-border bg-background rounded-md px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-muted-foreground">Email Address</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@example.com"
                  className="w-full h-10 border border-border bg-background rounded-md px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-muted-foreground">Phone Number (10 Digits)</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="e.g. 9876543210"
                  maxLength={10}
                  className="w-full h-10 border border-border bg-background rounded-md px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-muted-foreground">Subject</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="How can we help you?"
                  className="w-full h-10 border border-border bg-background rounded-md px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-muted-foreground">Number of Guests</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={formData.members}
                  onChange={(e) => setFormData({ ...formData, members: e.target.value })}
                  className="w-full h-10 border border-border bg-background rounded-md px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-muted-foreground">Booking Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={formData.reservation_time}
                  min={getCurrentLocalDateTimeString()}
                  onChange={(e) => setFormData({ ...formData, reservation_time: e.target.value })}
                  className="w-full h-10 border border-border bg-background rounded-md px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-muted-foreground">Message</label>
              <textarea
                required
                rows={4}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Write your feedback, booking request details, or message here..."
                className="w-full p-3 border border-border bg-background rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary text-foreground min-h-[100px]"
              />
            </div>

            <Button type="submit" className="w-full flex items-center justify-center gap-2" isLoading={isSubmitting}>
              <Send className="h-4 w-4" /> Send Message
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
