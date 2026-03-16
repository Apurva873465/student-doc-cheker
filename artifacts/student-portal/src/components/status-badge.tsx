import { CheckCircle2, Clock, AlertTriangle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type StatusType = "pending" | "verified" | "suspicious" | "rejected" | string | null | undefined;

export function StatusBadge({ status, className }: { status: StatusType, className?: string }) {
  if (!status) return null;

  const config = {
    pending: {
      icon: Clock,
      label: "Pending Review",
      classes: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800/50"
    },
    verified: {
      icon: CheckCircle2,
      label: "Verified",
      classes: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800/50"
    },
    suspicious: {
      icon: AlertTriangle,
      label: "Needs Attention",
      classes: "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800/50"
    },
    rejected: {
      icon: XCircle,
      label: "Rejected",
      classes: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800/50"
    }
  };

  const current = config[status as keyof typeof config] || {
    icon: Clock,
    label: status,
    classes: "bg-slate-100 text-slate-800 border-slate-200"
  };

  const Icon = current.icon;

  return (
    <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border", current.classes, className)}>
      <Icon className="h-3.5 w-3.5" />
      {current.label}
    </span>
  );
}
