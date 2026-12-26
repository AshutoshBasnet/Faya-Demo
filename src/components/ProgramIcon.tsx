import React from "react";
import {
  GraduationCap,
  HeartPulse,
  Scale,
  ShieldAlert,
  Sprout,
  Compass,
} from "lucide-react";

export function ProgramIcon({
  name,
  className = "w-5 h-5",
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case "graduation-cap":
      return <GraduationCap className={className} />;
    case "heart-pulse":
      return <HeartPulse className={className} />;
    case "scale":
      return <Scale className={className} />;
    case "sprout":
      return <Sprout className={className} />;
    case "shield-alert":
      return <ShieldAlert className={className} />;
    default:
      return <Compass className={className} />;
  }
}
