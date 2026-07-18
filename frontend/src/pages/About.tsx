import React from "react";
import { Badge, Card, CardContent } from "../components/ui";
import Hero from "../components/Hero";
import { Award, ShieldAlert, Heart, Star, Users } from "lucide-react";

export default function About() {
  const highlights = [
    { title: "Best Heritage Cuisine", desc: "Awarded by Rajasthan Tourism Board in 2024 for preserving authentic culinary methods.", icon: Award },
    { title: "Pure Ingredients Only", desc: "Every batch of Dal, Batti, and Halwa is cooked in 100% pure organic Desi Ghee.", icon: Heart },
    { title: "Highly Experienced Chefs", desc: "Our head chef has over 25 years of expertise in wood-fired kitchen baking.", icon: Users },
  ];

  return (
    <div className="max-w-[92vw] mx-auto px-4 py-8 space-y-16">
      <Hero imageUrl="/uploads/restaurant_front.png" eyebrow={"Our Story"} title={<>Royal Flavors, Humble Roots</>} subtitle={"Discover the journey, heritage, and values that drive Dal Batti Junction."} />

      {/* 2. History */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">The Culinary Heritage</h2>
          <p className="text-muted-foreground leading-relaxed">
            Dal Batti Junction was founded in Jaipur with a simple yet passionate mission: to create a dedicated space where local families and global travelers could experience the authentic, unadulterated flavors of royal Rajasthan.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            Our specialty is the iconic **Dal Batti Churma**, prepared following legacy recipes passed down through generations. Instead of using modern commercial ovens, our Battis are slow-baked over cow dung cake (traditional *kanda*) ash heat, giving them their characteristic smoky aroma, soft crumb, and crispy crust.
          </p>
          <div className="border-l-4 border-primary pl-4 py-2 italic text-muted-foreground bg-muted/30">
            "We do not compromise on Ghee, spice quality, or cooking time. Authentic Rajasthani food requires patience, fire, and love."
          </div>
        </div>
        <div className="relative h-80 rounded-xl overflow-hidden border border-border shadow-lg group">
          <img 
            src="/uploads/restaurant_front.png" 
            alt="Dal Batti Junction Storefront" 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-6">
            <div className="space-y-1 text-white">
              <h3 className="font-extrabold text-xl">Established 2018</h3>
              <p className="text-xs opacity-90">From a single 4-table shop to a beloved dining destination.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Mission & Vision */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-8 space-y-4">
            <h3 className="text-xl font-bold text-primary">Our Mission</h3>
            <p className="text-muted-foreground leading-relaxed">
              To preserve and popularize traditional Rajasthani cooking styles. We strive to offer our guests a dining experience that is not only rich in flavor but also reflective of the royal hospitality (*Athithi Devo Bhava*) that defines our culture.
            </p>
          </CardContent>
        </Card>
        <Card className="bg-secondary/10 border-secondary-foreground/20">
          <CardContent className="p-8 space-y-4">
            <h3 className="text-xl font-bold text-secondary-foreground">Our Vision</h3>
            <p className="text-muted-foreground leading-relaxed">
              To be the global benchmark for authentic ethnic dining, taking the signature taste of Rajasthani thali to food lovers across major metros, while maintaining zero deviation from standard preparation recipes.
            </p>
          </CardContent>
        </Card>
      </section>

      {/* 4. Chef Information */}
      <section className="space-y-8">
        <h2 className="text-3xl font-bold text-center">Meet Our Master Chef</h2>
        <div className="max-w-3xl mx-auto bg-card border border-border rounded-xl p-8 flex flex-col md:flex-row gap-8 items-center shadow-lg">
          <div className="w-32 h-32 rounded-full bg-muted shrink-0 border-2 border-primary flex items-center justify-center">
            <Users className="h-12 w-12 text-primary" />
          </div>
          <div className="space-y-3 text-center md:text-left">
            <div className="flex flex-wrap items-center gap-2 justify-center md:justify-start">
              <h3 className="text-xl font-bold">Chef Mahendra Singh</h3>
              <Badge variant="success">Head Chef</Badge>
            </div>
            <p className="text-xs text-muted-foreground font-semibold">25+ Years of Traditional Rajasthani Kitchen Experience</p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Chef Mahendra hails from Mewar, Rajasthan. He grew up learning culinary arts in local royal kitchens. He manages the recipes, spice blends, and fire quality at Dal Batti Junction, ensuring that the flavor remains identical, day after day.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Awards & Highlights */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {highlights.map((h, i) => {
          const Icon = h.icon;
          return (
            <Card key={i} className="p-6 space-y-4 bg-muted/20 hover:border-primary/30 transition">
              <div className="p-3 rounded-full bg-primary/10 text-primary w-fit">
                <Icon className="h-6 w-6" />
              </div>
              <h4 className="font-bold text-lg">{h.title}</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">{h.desc}</p>
            </Card>
          );
        })}
      </section>
    </div>
  );
}
