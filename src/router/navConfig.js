import { BarChart2, LineChart, Heart, Dumbbell, Apple, Brain, User, Scale } from "lucide-react";

// Single source of truth for navigation — used by both the desktop sidebar
// and the mobile bottom tab bar so they never drift out of sync.
export const navItems = [
  { id: "dashboard", path: "/", label: "Overview", icon: BarChart2 },
  { id: "heart-rate", path: "/heart-rate", label: "Heart Rate", icon: Heart },
  { id: "fitness", path: "/fitness", label: "Fitness", icon: Dumbbell },
  { id: "nutrition", path: "/nutrition", label: "Nutrition", icon: Apple },
  { id: "weight-goal", path: "/weight-goal", label: "Weight Goal", icon: Scale },
  { id: "analytics", path: "/analytics", label: "Analytics", icon: LineChart },
  { id: "ai", path: "/ai-coach", label: "AI Coach", icon: Brain },
  { id: "profile", path: "/profile", label: "Profile", icon: User },
];

// On mobile, only the first 4 get a permanent tab slot; the rest live in "More".
export const MOBILE_PRIMARY_COUNT = 4;
