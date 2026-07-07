import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  MapPin,
  ShieldCheck,
  AlertCircle,
  Brain,
  Image as ImageIcon,
  User,
  Clock,
  ExternalLink,
  Layers,
  CheckCircle,
  XCircle,
  Loader,
  Calendar,
} from "lucide-react";
import { Typography } from "../../../@All/Tags/Tags";

/* ─── Status config ──────────────────────────────────────────────── */
const statusMeta = (status) => {
  switch (status) {
    case "RESOLVED":
      return {
        label: "Resolved",
        bg: "bg-emerald-500/10 text-emerald-700",
        bar: "bg-emerald-500",
        glow: "shadow-emerald-100",
        icon: <CheckCircle size={14} />,
      };
    case "IN_PROGRESS":
      return {
        label: "In Progress",
        bg: "bg-amber-500/10 text-amber-700",
        bar: "bg-amber-400",
        glow: "shadow-amber-100",
        icon: (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
          >
            <Loader size={14} />
          </motion.div>
        ),
      };
    case "REJECTED":
      return {
        label: "Rejected",
        bg: "bg-slate-100 text-slate-500",
        bar: "bg-slate-400",
        glow: "shadow-slate-100",
        icon: <XCircle size={14} />,
      };
    default:
      return {
        label: "Pending",
        bg: "bg-rose-500/10 text-rose-600",
        bar: "bg-rose-500",
        glow: "shadow-rose-100",
        icon: <AlertCircle size={14} />,
      };
  }
};

/* ─── Image Gallery ──────────────────────────────────────────────── */
const Gallery = ({ images }) => {
  const [active, setActive] = useState(0);
  useEffect(() => setActive(0), [images]);

  if (!images.length) {
    return (
      <div className="aspect-[4/3] rounded-2xl bg-slate-100 flex flex-col items-center justify-center text-slate-300 border border-slate-200">
        <ImageIcon size={40} strokeWidth={1.2} />
        <p className="text-xs font-medium mt-2">No images</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 shadow-sm">
        <AnimatePresence mode="wait">
          <motion.img
            key={active}
            src={images[active]}
            alt="Report"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="w-full h-full object-cover"
          />
        </AnimatePresence>
        <a
          href={images[active]}
          target="_blank"
          rel="noreferrer"
          className="absolute bottom-3 right-3 p-2 bg-white/90 backdrop-blur rounded-xl shadow text-slate-600 hover:bg-white transition-colors"
        >
          <ExternalLink size={15} />
        </a>
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 transition-all ${
                active === i
                  ? "border-slate-900 scale-105"
                  : "border-transparent opacity-50 hover:opacity-80"
              }`}
            >
              <img src={img} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/* ─── Info Row ───────────────────────────────────────────────────── */
const InfoRow = ({ icon, label, value, sub }) => (
  <div className="flex items-start gap-3">
    <div className="mt-0.5 p-2 rounded-lg bg-slate-100 text-slate-500 shrink-0">{icon}</div>
    <div>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
      <p className="text-sm font-semibold text-slate-800 mt-0.5">{value || "—"}</p>
      {sub && <p className="text-[11px] text-slate-400 font-medium mt-0.5 italic">{sub}</p>}
    </div>
  </div>
);

/* ─── Main Modal ─────────────────────────────────────────────────── */
const TeacherReportDetailsModal = ({ isOpen, onClose, report }) => {
  const images = useMemo(
    () => (Array.isArray(report?.wasteImage) ? report.wasteImage : []),
    [report]
  );

  const proofImages = useMemo(
    () => (Array.isArray(report?.verificationImages) ? report.verificationImages : []),
    [report]
  );

  const topAI = useMemo(() => {
    if (!report?.aiDistribution) return [];
    return [...report.aiDistribution]
      .sort((a, b) => (b?.confidence ?? 0) - (a?.confidence ?? 0))
      .slice(0, 4);
  }, [report]);

  const meta = statusMeta(report?.status);

  if (!report) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 24 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
          >
            {/* Status top bar */}
            <div className={`h-1.5 w-full ${meta.bar}`} />

            {/* Header */}
            <div className="flex items-center justify-between px-7 py-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold ${meta.bg}`}>
                  {meta.icon}
                  {meta.label}
                </span>
                <span className="text-[11px] font-mono text-slate-400 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-lg">
                  #{report._id?.slice(-8).toUpperCase()}
                </span>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div className="overflow-y-auto flex-1">
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-0 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">

                {/* LEFT — Images */}
                <div className="lg:col-span-2 p-6 space-y-5 bg-slate-50/60">
                  <Gallery images={images} />

                  {/* Category + Qty tags */}
                  <div className="flex flex-wrap gap-2">
                    {report.wasteCategory && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white text-[10px] font-bold rounded-lg uppercase tracking-wider">
                        <Layers size={11} />
                        {report.wasteCategory}
                      </span>
                    )}
                    {report.wasteQty && (
                      <span className="px-3 py-1.5 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-lg uppercase tracking-wider border border-slate-200">
                        Qty: {report.wasteQty}
                      </span>
                    )}
                  </div>

                  {/* Verification proof */}
                  {proofImages.length > 0 && (
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                        <ShieldCheck size={12} /> Verification Proof
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {proofImages.map((img, i) => (
                          <a
                            key={i}
                            href={img}
                            target="_blank"
                            rel="noreferrer"
                            className="w-14 h-14 rounded-xl overflow-hidden border border-slate-200 hover:ring-2 ring-slate-400 ring-offset-2 transition-all block"
                          >
                            <img src={img} className="w-full h-full object-cover" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* RIGHT — Details */}
                <div className="lg:col-span-3 p-7 space-y-7">

                  {/* Description */}
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                      Description
                    </p>
                    <p className="text-slate-700 text-sm leading-relaxed font-medium">
                      {report.description || "No description was provided for this report."}
                    </p>
                  </div>

                  {/* Info grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <InfoRow
                      icon={<MapPin size={14} />}
                      label="Location"
                      value={
                        report.wasteLocation === "OTHERS"
                          ? "Custom Location"
                          : report.wasteLocation
                      }
                      sub={report.landmark ? `Near ${report.landmark}` : null}
                    />
                    <InfoRow
                      icon={<User size={14} />}
                      label="Reported By"
                      value={report.userId?.fullName || "Anonymous"}
                      sub={`Platform: ${report.userModel || "Web"}`}
                    />
                    <InfoRow
                      icon={<Calendar size={14} />}
                      label="Date Reported"
                      value={new Date(report.createdAt).toLocaleDateString(undefined, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                      sub={new Date(report.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    />
                    {report.wasteLocation && (
                      <InfoRow
                        icon={<Layers size={14} />}
                        label="Category"
                        value={report.wasteCategory || "General"}
                      />
                    )}
                  </div>

                  
                 

                  {/* Resolved banner */}
                  {report.status === "RESOLVED" && (
                    <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 rounded-2xl px-5 py-4">
                      <CheckCircle size={18} className="text-emerald-600 shrink-0" />
                      <div>
                        <p className="text-sm font-black text-emerald-800">
                          This report has been resolved
                        </p>
                        {report.selfCleanedBy && (
                          <p className="text-[11px] text-emerald-500 font-medium mt-0.5">
                            Cleaned by a community volunteer
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Rejected banner */}
                  {report.status === "REJECTED" && (
                    <div className="flex items-center gap-3 bg-slate-100 border border-slate-200 rounded-2xl px-5 py-4">
                      <XCircle size={18} className="text-slate-500 shrink-0" />
                      <p className="text-sm font-bold text-slate-600">
                        This report was reviewed and rejected
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer — close only */}
            <div className="px-7 py-5 border-t border-slate-100 bg-slate-50/60 flex justify-end">
              <button
                onClick={onClose}
                className="px-8 py-2.5 rounded-xl bg-slate-900 text-white text-[11px] font-bold uppercase tracking-widest hover:bg-slate-700 transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TeacherReportDetailsModal;