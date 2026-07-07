import React from "react";
import { Typography } from "../../../@All/Tags/Tags";
import { motion } from "framer-motion";
import {
  MapPin,
  Leaf,
  User,
  Clock,
  Navigation,
  CheckCircle,
  Loader,
  XCircle,
  AlertCircle,
} from "lucide-react";

const statusMeta = (status) => {
  switch (status) {
    case "RESOLVED":
      return {
        label: "Resolved",
        bg: "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/20",
        bar: "bg-emerald-500",
        icon: <CheckCircle size={13} />,
      };
    case "IN_PROGRESS":
      return {
        label: "In Progress",
        bg: "bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/20",
        bar: "bg-amber-400",
        icon: (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
          >
            <Loader size={13} />
          </motion.div>
        ),
      };
    case "REJECTED":
      return {
        label: "Rejected",
        bg: "bg-slate-100 text-slate-500 ring-1 ring-slate-200",
        bar: "bg-slate-400",
        icon: <XCircle size={13} />,
      };
    default:
      return {
        label: "Pending",
        bg: "bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/20",
        bar: "bg-rose-500",
        icon: <AlertCircle size={13} />,
      };
  }
};

const StaffReportCard = ({ report, openView }) => {
  const meta = statusMeta(report.status);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
      className="group relative w-full overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200 transition-all duration-300"
    >
      {/* Top accent bar */}
      <div className={`h-1 w-full ${meta.bar} opacity-80`} />

      <div className="flex flex-col lg:flex-row">
        {/* IMAGE */}
        <div className="relative w-full lg:w-52 h-44 lg:h-auto shrink-0 overflow-hidden bg-slate-100">
          <img
            src={report.wasteImage[0]}
            alt="Waste Report"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />

          {/* Category pill */}
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-full">
            <Leaf size={11} className="text-emerald-400" />
            <span className="text-[10px] font-semibold text-white uppercase tracking-wide">
              {report.wasteCategory || "General"}
            </span>
          </div>
        </div>

        {/* CONTENT */}
        <div className="flex-1 flex flex-col p-5 min-w-0">

          {/* Header row */}
          <div className="flex items-start gap-2 flex-wrap">
            {/* Status badge */}
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold ${meta.bg}`}>
              {meta.icon}
              {meta.label}
            </span>
            {/* ID */}
            <span className="text-[10px] font-mono text-slate-400 bg-slate-50 border border-slate-100 px-2 py-1 rounded-md">
              #{report._id.slice(-6).toUpperCase()}
            </span>
          </div>

          {/* Description */}
          <p className="mt-3 text-sm font-semibold text-slate-800 leading-snug line-clamp-2">
            {report.description || "No description provided"}
          </p>

          {/* Meta row */}
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
            {/* Location */}
            <div className="flex items-center gap-1.5 text-slate-500">
              <MapPin size={12} className="text-slate-400 shrink-0" />
              <span className="text-[11px] font-medium truncate max-w-[140px]">
                {report.wasteLocation === "OTHERS"
                  ? report.landmark
                    ? `Near ${report.landmark}`
                    : "Custom Location"
                  : report.wasteLocation}
              </span>
            </div>

            {/* Time */}
            <div className="flex items-center gap-1.5 text-slate-500">
              <Clock size={12} className="text-slate-400 shrink-0" />
              <span className="text-[11px] font-medium">
                {new Date(report.createdAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
                {" · "}
                {new Date(report.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </div>

          {/* Divider */}
          <div className="mt-4 border-t border-slate-100" />

          {/* Footer */}
          <div className="mt-4 flex items-center justify-between gap-3">
            {/* Reporter */}
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center border border-slate-200">
                <User size={13} className="text-slate-500" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-[11px] font-bold text-slate-700">
                  {report?.userId?.fullName || "Unknown Reporter"}
                </span>
                <span className="text-[9px] text-slate-400 mt-0.5 uppercase tracking-wide">
                  Reported by
                </span>
              </div>
            </div>

            {/* View button */}
            <button
              onClick={() => openView(report)}
              className="group/btn flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-[11px] font-bold uppercase tracking-widest hover:bg-slate-700 transition-colors"
            >
              View Details
              <Navigation
                size={11}
                className="group-hover/btn:translate-x-0.5 transition-transform"
              />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default StaffReportCard;