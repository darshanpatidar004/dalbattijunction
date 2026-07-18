import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { apiClient } from "../api/client";
import { Button, Badge, useToast } from "../components/ui";
import Hero from "../components/Hero";
import { Award, Calendar, Clock3, Heart, Leaf, MapPin, ShieldCheck, Soup, Truck, Utensils } from "lucide-react";

export default function Home() {
  const toast = useToast();
  const [bookingName, setBookingName] = useState("");
  const [bookingPhone, setBookingPhone] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [bookingMembers, setBookingMembers] = useState("2");
  const [isBookingSubmitting, setIsBookingSubmitting] = useState(false);

  const { data: kv = {} } = useQuery({ queryKey: ["website-kv"], queryFn: async () => (await apiClient.get("/website/key-value")).data });
  const { data: menuItems = [], isLoading } = useQuery({ queryKey: ["homepage-menu-items"], queryFn: async () => (await apiClient.get("/menu?is_available=true")).data });
  const dishes = (menuItems.filter((item: any) => item.is_featured).length ? menuItems.filter((item: any) => item.is_featured) : menuItems).slice(0, 5);
  const phone = kv.contact_phone || "+91 91234 567890";
  const address = kv.contact_address || "Indore, Madhya Pradesh";

  const handleBookingSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^\d{10}$/.test(bookingPhone.trim())) return toast.error("Enter a valid 10-digit phone number.");
    const reservation_time = `${bookingDate}T${bookingTime}`;
    if (new Date(reservation_time) <= new Date()) return toast.error("Please select a future date and time.");
    setIsBookingSubmitting(true);
    try {
      await apiClient.post("/reservations", { name: bookingName, email: "website@dalbattijunction.com", phone: bookingPhone, subject: "Table Reservation", message: `Website booking for ${bookingMembers} guests`, reservation_time, members: Number(bookingMembers) });
      toast.success("Your table request has been received.");
      setBookingName(""); setBookingPhone(""); setBookingDate(""); setBookingTime(""); setBookingMembers("2");
    } catch (error: any) { toast.error(error.response?.data?.detail || "Could not reserve the table."); }
    finally { setIsBookingSubmitting(false); }
  };

  return <div className="dbj-site">
    <Hero imageUrl="/uploads/IMG_1807.JPG.jpeg" eyebrow="Traditional Rajasthani Kitchen" title={<><span>Taste of Rajasthan,</span><br/>Tradition in <em>Every Bite.</em></>} subtitle={"Authentic Rajasthani Dal Bati, Churma, Gatte & more—served with the warmth of our home."}>
      <div className="flex flex-wrap gap-3">
        <a href="#reserve"><Button size="lg" className="dbj-cta"><Calendar className="h-4 w-4" /> Book a Table</Button></a>
        <Link to="/menu"><Button size="lg" variant="outline" className="dbj-outline"><Utensils className="h-4 w-4" /> View Menu</Button></Link>
      </div>
    </Hero>

    <section className="dbj-benefits"><div className="dbj-container grid grid-cols-2 md:grid-cols-4 gap-5">
      {[
        [Soup, "Authentic Taste", "Traditional recipes made with love"],
        [Leaf, "Hygienic Food", "Fresh ingredients, cooked daily"],
        [Truck, "Fast Service", "Quick delivery at your doorstep"],
        [Award, "Best Quality", "Premium flavours at fair prices"],
      ].map(([Icon, title, text]: any) => <div key={title} className="dbj-benefit"><Icon /><div><b>{title}</b><span>{text}</span></div></div>)}
    </div></section>

    <section className="dbj-container dbj-section">
      <div className="dbj-title"><span>—</span><div><p>Handpicked from our kitchen</p><h2>Our Specialities</h2></div><span>—</span></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        {isLoading ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-64 rounded-xl bg-muted animate-pulse" />) : dishes.map((item: any) => <article key={item.id} className="dbj-dish">
          <img src={item.image_url || "/uploads/dal_batti.png"} alt={item.name} />
          <div className="p-3"><h3>{item.name}</h3><p>{item.description}</p><b>₹{item.price}</b></div>
        </article>)}
      </div>
      <div className="text-center mt-8"><Link to="/menu"><Button variant="outline" className="dbj-menu-button">Explore complete menu</Button></Link></div>
    </section>

    <section className="dbj-story"><div className="dbj-container grid md:grid-cols-[.9fr_1.1fr] items-center gap-10">
      <img src="/uploads/dbj-mascot.jpeg" alt="Dal Bati Junction mascot" className="dbj-mascot" />
      <div><p className="dbj-kicker">The Dal Bati Junction promise</p><h2>Made for family dining, parties &amp; celebrations.</h2><p className="dbj-copy">A warm dining room, royal recipes and the unmistakable comfort of food made the Rajasthani way. Come for the dal bati, stay for the hospitality.</p>
        <div className="flex flex-wrap gap-x-6 gap-y-3 mt-6 text-sm font-bold"><span className="flex items-center gap-2"><ShieldCheck className="text-primary h-5 w-5" /> 100% pure ghee</span><span className="flex items-center gap-2"><Heart className="text-primary h-5 w-5" /> Made with care</span></div>
      </div>
    </div></section>

    <section id="reserve" className="dbj-container dbj-section grid md:grid-cols-2 gap-10 items-center scroll-mt-20">
      <div><p className="dbj-kicker">Reserve your table</p><h2 className="dbj-dark-title">A royal meal is waiting.</h2><p className="dbj-copy text-muted-foreground">Plan a family dinner, birthday celebration or office gathering with us. Our team will help you find the perfect table.</p><div className="mt-6 space-y-3 text-sm font-semibold"><p className="flex gap-3"><MapPin className="text-primary h-5 w-5" /> {address}</p><p className="flex gap-3"><Clock3 className="text-primary h-5 w-5" /> Open daily, 11:00 AM – 11:00 PM</p></div></div>
      <form onSubmit={handleBookingSubmit} className="dbj-reservation grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input required value={bookingName} onChange={e => setBookingName(e.target.value)} placeholder="Your name" className="sm:col-span-2" />
        <input required maxLength={10} value={bookingPhone} onChange={e => setBookingPhone(e.target.value)} placeholder="Phone number" />
        <input required min="1" type="number" value={bookingMembers} onChange={e => setBookingMembers(e.target.value)} placeholder="Guests" />
        <input required type="date" min={new Date().toISOString().split("T")[0]} value={bookingDate} onChange={e => setBookingDate(e.target.value)} />
        <input required type="time" value={bookingTime} onChange={e => setBookingTime(e.target.value)} />
        <Button type="submit" isLoading={isBookingSubmitting} className="sm:col-span-2 dbj-cta">Reserve table</Button>
      </form>
    </section>
  </div>;
}
