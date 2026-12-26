"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useFayaStore } from "@/context/FayaStoreContext";

export function ToastContainer() {
  const { toasts, dismissToast } = useFayaStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-50 flex flex-col gap-2 pointer-events-none"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const styles =
          toast.variant === "success"
            ? "bg-white border-emerald-200 text-slate-800"
            : toast.variant === "warning"
            ? "bg-white border-amber-200 text-slate-800"
            : toast.variant === "error"
            ? "bg-white border-rose-200 text-slate-800"
            : "bg-white border-slate-200 text-slate-800";

        const Icon =
          toast.variant === "success"
            ? CheckCircle2
            : toast.variant === "warning"
            ? AlertTriangle
            : toast.variant === "error"
            ? XCircle
            : Info;

        const iconColor =
          toast.variant === "success"
            ? "text-emerald-600"
            : toast.variant === "warning"
            ? "text-amber-600"
            : toast.variant === "error"
            ? "text-rose-600"
            : "text-sky-600";

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg ${styles}`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-slate-700 p-0.5 rounded-md shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
