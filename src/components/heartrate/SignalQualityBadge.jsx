import { CheckCircle2, AlertTriangle, XCircle, HelpCircle } from "lucide-react";

const QUALITY_CONFIG = {
  good: { label: "Good signal", icon: CheckCircle2, classes: "bg-emerald-50 text-emerald-600" },
  fair: { label: "Fair signal", icon: AlertTriangle, classes: "bg-amber-50 text-amber-600" },
  poor: { label: "Weak signal", icon: AlertTriangle, classes: "bg-amber-50 text-amber-600" },
  "no-finger": { label: "Place finger on camera", icon: XCircle, classes: "bg-rose-50 text-rose-600" },
  "too-dark": { label: "Cover the camera fully", icon: XCircle, classes: "bg-rose-50 text-rose-600" },
  "no-signal": { label: "Detecting…", icon: HelpCircle, classes: "bg-slate-100 text-slate-500" },
};

export default function SignalQualityBadge({ quality = "no-signal" }) {
  const config = QUALITY_CONFIG[quality] || QUALITY_CONFIG["no-signal"];
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full ${config.classes}`}>
      <Icon size={13} />
      {config.label}
    </span>
  );
}
