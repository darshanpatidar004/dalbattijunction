import React from "react";
import { Badge, Button } from "./ui";

interface HeroProps {
  imageUrl?: string;
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
}

export default function Hero({ imageUrl = "/uploads/home-top-bg.jpg", eyebrow, title, subtitle, children }: HeroProps) {
  return (
    <section className="dbj-hero">
      <img src={imageUrl} alt="Hero background" className="dbj-hero-image" />
      <div className="dbj-hero-shade" />
      <div className="dbj-container dbj-hero-content">
        {eyebrow ? <Badge className="dbj-eyebrow">{eyebrow}</Badge> : null}
        {title ? <h1>{title}</h1> : null}
        {subtitle ? <p>{subtitle}</p> : null}
        {children}
      </div>
    </section>
  );
}
