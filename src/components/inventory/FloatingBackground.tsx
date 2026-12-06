import React from "react";
import bgImage from "@/assets/background.jpg";

const FloatingBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {/* Static backdrop image to avoid heavy full-viewport scroll repaints */}
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      />

      {/* Gradient overlay for crisp card contrast */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/75 via-background/60 to-background/85" />

      {/* Decorative pastel orbs */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-primary/15 rounded-full blur-3xl animate-float" />
      <div
        className="absolute top-40 right-20 w-40 h-40 bg-secondary/25 rounded-full blur-3xl animate-float-slow"
        style={{ animationDelay: "1s" }}
      />
      <div
        className="absolute bottom-40 left-1/4 w-24 h-24 bg-accent/15 rounded-full blur-2xl animate-float"
        style={{ animationDelay: "2s" }}
      />
      <div
        className="absolute bottom-20 right-10 w-36 h-36 bg-kawaii-blue/25 rounded-full blur-3xl animate-float-slow"
        style={{ animationDelay: "0.5s" }}
      />
    </div>
  );
};

export default FloatingBackground;
