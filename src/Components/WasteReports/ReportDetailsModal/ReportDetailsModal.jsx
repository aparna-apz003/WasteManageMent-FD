import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, MapPin, ShieldCheck, AlertCircle, Layers, Brain,
  Image as ImageIcon, User, Clock, ExternalLink,
  Leaf, Upload, CheckCircle2, Loader2, Star,
  AlertTriangle, Trash2, Info,
} from "lucide-react";
import { useAuth } from "../../Context/UserContext/UserContext";
import toast from "react-hot-toast";
import api from "../../../Api/APi";

/* ─── Status styles ──────────────────────────────────────────────── */
const statusMeta = (status) => {
  const styles = {
    RESOLVED:    {
      label: "Resolved",
      chip: "bg-emerald-600 text-white",
      bar: "bg-emerald-600",
      dot: "bg-emerald-500",
      icon: <ShieldCheck size={12} />,
    },
    IN_PROGRESS: {
      label: "In Progress",
      chip: "bg-emerald-100 text-emerald-800",
      bar: "bg-emerald-400",
      dot: "bg-emerald-400 animate-pulse",
      icon: <Clock size={12} />,
    },
    REJECTED: {
      label: "Rejected",
      chip: "bg-red-50 text-red-600 ring-1 ring-red-200",
      bar: "bg-red-400",
      dot: "bg-red-400",
      icon: <X size={12} />,
    },
    default: {
      label: "Pending",
      chip: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
      bar: "bg-amber-400",
      dot: "bg-amber-400 animate-pulse",
      icon: <AlertCircle size={12} />,
    },
  };
  // Always return a valid object
  return styles[status] || styles.default;
};

/* ─── Proof Upload Modal ─────────────────────────────────────────── */
const ProofUploadModal = ({ report, onClose, onCompleted }) => {
  const [files, setFiles]           = useState([]);
  const [previews, setPreviews]     = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef();

  const handleFiles = (e) => {
    const selected = Array.from(e.target.files);
    if (files.length + selected.length > 4) { toast.error("Maximum 4 proof images"); return; }
    setFiles((p) => [...p, ...selected]);
    setPreviews((p) => [...p, ...selected.map((f) => URL.createObjectURL(f))]);
  };

  const removeFile = (i) => {
    URL.revokeObjectURL(previews[i]);
    setFiles((p) => p.filter((_, idx) => idx !== i));
    setPreviews((p) => p.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async () => {
    if (files.length === 0) { toast.error("Upload at least one proof image"); return; }
    try {
      setSubmitting(true);
      const fd = new FormData();
      files.forEach((f) => fd.append("verificationImages", f));
      const res = await api.patch(`/self-clean/complete/${report._id}`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success(res.data.msg || "Cleaning verified! +100 points 🌿");
      onCompleted(res.data.report);
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.msg || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-emerald-950/40 backdrop-blur-sm px-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl p-7 max-w-sm w-full shadow-2xl shadow-emerald-900/10 border border-emerald-100 space-y-5"
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-600/25">
            <Upload size={18} className="text-white" />
          </div>
          <div>
            <h3 className="font-black text-emerald-950 text-base">Upload Proof</h3>
            <p className="text-[11px] text-emerald-500/70 font-medium">Max 4 images of the cleaned area</p>
          </div>
        </div>

        <div
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-emerald-200 hover:border-emerald-500 rounded-2xl p-6 text-center cursor-pointer transition-all group bg-emerald-50/40 hover:bg-emerald-50"
        >
          <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center mx-auto mb-3 group-hover:bg-emerald-600 transition-colors">
            <Upload size={18} className="text-emerald-600 group-hover:text-white transition-colors" />
          </div>
          <p className="text-sm font-bold text-emerald-700">Click to select images</p>
          <p className="text-[10px] text-emerald-400 mt-1">{files.length}/4 selected</p>
        </div>

        {previews.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {previews.map((src, i) => (
              <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden border border-emerald-100 group shadow-sm">
                <img src={src} alt={`proof-${i}`} className="w-full h-full object-cover" />
                <button onClick={() => removeFile(i)}
                  className="absolute inset-0 bg-emerald-950/60 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2.5 bg-amber-50 border border-amber-100 rounded-2xl px-4 py-3">
          <Star size={13} className="text-amber-500 shrink-0" />
          <p className="text-[11px] font-black text-amber-700">+100 reward points on submission</p>
        </div>

        <div className="flex gap-3">
          <button onClick={onClose} disabled={submitting}
            className="flex-1 py-3 rounded-2xl border-2 border-emerald-100 text-emerald-700 font-bold text-sm hover:bg-emerald-50 disabled:opacity-50 transition-all">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={submitting || files.length === 0}
            className="flex-1 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-emerald-600/25">
            {submitting ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
            {submitting ? "Submitting…" : "Submit Proof"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ─── Informative Modal for Starting Self‑Cleaning ──────────────── */
const StartCleanInfoModal = ({ onConfirm, onCancel }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-emerald-950/40 backdrop-blur-sm px-4"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.92, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl shadow-emerald-900/20 border border-emerald-100"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center">
            <Info size={22} className="text-emerald-600" />
          </div>
          <div>
            <h3 className="font-black text-emerald-950 text-base">Start Self‑Cleaning</h3>
            <p className="text-[11px] text-emerald-500 font-medium">Important information</p>
          </div>
        </div>

        <div className="space-y-4 text-sm text-emerald-700/80">
          <p>After you finish cleaning, <strong className="font-bold text-emerald-800">you must upload proof images</strong> to receive the reward.</p>
          <div className="bg-emerald-50 rounded-2xl p-3">
            <p className="font-bold text-emerald-700 text-xs flex items-center gap-2">
              <Leaf size={12} /> How it works
            </p>
            <p className="text-xs text-emerald-600/90 mt-1">
              1. You clean the waste.<br />
              2. Take clear photos of the cleaned area.<br />
              3. Upload them here – you'll get <strong className="text-emerald-800">+100 reward points</strong>.
            </p>
          </div>
          <div className="bg-amber-50 rounded-xl p-3 border border-amber-100">
            <p className="font-bold text-amber-700 text-xs flex items-center gap-2">
              <AlertCircle size={12} /> Note
            </p>
            <p className="text-xs text-amber-700/90 mt-1">
              If you cancel or forget to upload proof, you will <strong>not receive any points</strong>.
            </p>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl border border-emerald-200 text-emerald-600 font-bold text-sm hover:bg-emerald-50 transition-all">
            Cancel
          </button>
          <button onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20">
            <Leaf size={14} /> Proceed to Clean
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ─── Custom Cancel Confirmation Modal ────────────────────────────── */
const CancelCleanModal = ({ onConfirm, onCancel }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-emerald-950/40 backdrop-blur-sm px-4"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.92, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl shadow-emerald-900/20 border border-red-100"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center">
            <Trash2 size={22} className="text-red-600" />
          </div>
          <div>
            <h3 className="font-black text-emerald-950 text-base">Cancel Self‑Cleaning?</h3>
            <p className="text-[11px] text-red-500 font-medium">This action cannot be undone</p>
          </div>
        </div>

        <p className="text-sm text-emerald-700/80 mb-4">
          If you cancel now, you will <strong>not receive any reward points</strong> for this cleaning. The report will return to <strong>Pending</strong> status.
        </p>

        <div className="flex gap-3">
          <button onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl border border-emerald-200 text-emerald-600 font-bold text-sm hover:bg-emerald-50 transition-all">
            Keep Cleaning
          </button>
          <button onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-red-600/20">
            <X size={14} /> Yes, Cancel
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ─── Main Modal ─────────────────────────────────────────────────── */
const ReportDetailsModal = ({ isOpen, onClose, report: initialReport, onCancelReport, onReportUpdated }) => {
  const [activeImg, setActiveImg]           = useState(0);
  const [report, setReport]                 = useState(initialReport);
  const [starting, setStarting]             = useState(false);
  const [cancelling, setCancelling]         = useState(false);
  const [showProofModal, setShowProofModal] = useState(false);
  const [showStartInfo, setShowStartInfo]   = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const { user } = useAuth();

  useEffect(() => { setReport(initialReport); }, [initialReport]);
  useEffect(() => { if (isOpen) setActiveImg(0); }, [isOpen]);

  const images      = useMemo(() => Array.isArray(report?.wasteImage) ? report.wasteImage : [], [report]);
  const proofImages = useMemo(() => Array.isArray(report?.verificationImages) ? report.verificationImages : [], [report]);
  const topAI       = useMemo(() => {
    if (!report?.aiDistribution) return [];
    return [...report.aiDistribution].sort((a, b) => (b?.confidence ?? 0) - (a?.confidence ?? 0)).slice(0, 4);
  }, [report]);

  const meta = statusMeta(report?.status);

  const isMyClean         = report?.selfCleanedBy?.toString() === user?.id?.toString() ||
                            report?.selfCleanedBy?._id?.toString() === user?.id?.toString();
  const isSelfCleanActive = report?.status === "IN_PROGRESS" && report?.selfCleanedBy;
  const canStartClean     = !["RESOLVED", "REJECTED"].includes(report?.status) && !isSelfCleanActive;
  const canUploadProof    = isSelfCleanActive && isMyClean;
  const canCancelClean    = isSelfCleanActive && isMyClean;

  const handleStartClean = async () => {
    try {
      setStarting(true);
      const res = await api.patch(`/self-clean/start/${report._id}`);
      toast.success("Self-cleaning started! Upload proof when done.");
      setReport(res.data.report);
      onReportUpdated?.(res.data.report);
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.msg || "Could not start cleaning");
    } finally {
      setStarting(false);
      setShowStartInfo(false);
    }
  };

  const handleCancelClean = async () => {
    try {
      setCancelling(true);
      const res = await api.patch(`/self-clean/cancel/${report._id}`);
      toast.success(res.data.msg || "Self-cleaning cancelled successfully.");
      setReport(res.data.report);
      onReportUpdated?.(res.data.report);
      setShowCancelModal(false);
    } catch (err) {
      toast.error(err?.response?.data?.msg || "Could not cancel cleaning");
    } finally {
      setCancelling(false);
    }
  };

  const handleCompleted = (updatedReport) => {
    setReport(updatedReport);
    onReportUpdated?.(updatedReport);
  };

  const handleStartClick = () => {
    setShowStartInfo(true);
  };

  const handleCancelClick = () => {
    setShowCancelModal(true);
  };

  return (
    <>
      {/* Informative Modal for Start Cleaning */}
      <AnimatePresence>
        {showStartInfo && (
          <StartCleanInfoModal
            onConfirm={handleStartClean}
            onCancel={() => setShowStartInfo(false)}
          />
        )}
      </AnimatePresence>

      {/* Cancel Confirmation Modal */}
      <AnimatePresence>
        {showCancelModal && (
          <CancelCleanModal
            onConfirm={handleCancelClean}
            onCancel={() => setShowCancelModal(false)}
          />
        )}
      </AnimatePresence>

      {/* Proof Upload Modal */}
      <AnimatePresence>
        {showProofModal && (
          <ProofUploadModal
            report={report}
            onClose={() => setShowProofModal(false)}
            onCompleted={handleCompleted}
          />
        )}
      </AnimatePresence>

      {/* Main Modal */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={onClose}
              className="absolute inset-0 bg-emerald-950/50 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 24 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className="relative w-full max-w-5xl bg-white rounded-[2rem] shadow-2xl shadow-emerald-900/20 overflow-hidden flex flex-col max-h-[90vh] border border-emerald-100"
            >
              {/* Status top bar – now safe with optional chaining */}
              <div className={`h-1.5 w-full ${meta?.bar || 'bg-amber-400'}`} />

              {/* Header */}
              <div className="flex items-center justify-between px-8 py-5 border-b border-emerald-50 bg-white sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shadow-md shadow-emerald-600/20">
                    <Leaf size={16} className="text-white" />
                  </div>
                  <div>
                    <p className="text-base font-black text-emerald-950 leading-none">Report Review</p>
                    <p className="text-[10px] font-mono text-emerald-400 mt-0.5 uppercase tracking-widest">
                      ID · {report?._id?.slice(-8).toUpperCase() || "N/A"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold ${meta?.chip || 'bg-amber-50 text-amber-700'}`}>
                    {meta?.icon || <AlertCircle size={12} />} {meta?.label || "Pending"}
                  </span>
                  <button onClick={onClose}
                    className="p-2 rounded-xl text-emerald-400 hover:text-emerald-700 hover:bg-emerald-50 transition-colors">
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="overflow-y-auto flex-1">
                <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-emerald-50">

                  {/* Left: Images */}
                  <div className="lg:col-span-5 p-6 space-y-4 bg-emerald-50/40">
                    <div className="relative aspect-square rounded-2xl overflow-hidden bg-white border border-emerald-100 shadow-sm">
                      {images[activeImg] ? (
                        <motion.img
                          key={activeImg}
                          src={images[activeImg]}
                          alt="Waste"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.2 }}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-emerald-200">
                          <ImageIcon size={44} strokeWidth={1.2} />
                          <p className="text-xs font-medium mt-2 text-emerald-300">No Visual Data</p>
                        </div>
                      )}
                      {images[activeImg] && (
                        <a href={images[activeImg]} target="_blank" rel="noreferrer"
                          className="absolute bottom-3 right-3 p-2 bg-white/90 backdrop-blur text-emerald-600 hover:bg-white rounded-xl shadow border border-emerald-100 transition-all">
                          <ExternalLink size={15} />
                        </a>
                      )}
                    </div>

                    {images.length > 1 && (
                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {images.map((img, i) => (
                          <button key={i} onClick={() => setActiveImg(i)}
                            className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                              activeImg === i
                                ? "border-emerald-600 scale-105 shadow-md shadow-emerald-200"
                                : "border-transparent opacity-45 hover:opacity-75"
                            }`}>
                            <img src={img} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white text-[10px] font-bold rounded-lg uppercase tracking-wider shadow-sm shadow-emerald-600/20">
                        <Layers size={11} /> {report?.wasteCategory || "General"}
                      </span>
                      {report?.wasteQty && (
                        <span className="px-3 py-1.5 bg-white text-emerald-700 border border-emerald-200 text-[10px] font-bold rounded-lg uppercase tracking-wider">
                          Qty: {report.wasteQty}
                        </span>
                      )}
                    </div>

                    <div>
                      <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                        <ShieldCheck size={12} /> Verification Evidence
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {proofImages.length ? (
                          proofImages.map((img, i) => (
                            <a key={i} href={img} target="_blank" rel="noreferrer"
                              className="w-14 h-14 rounded-xl border border-emerald-100 overflow-hidden hover:ring-2 ring-emerald-500 ring-offset-2 transition-all block shadow-sm">
                              <img src={img} className="w-full h-full object-cover" />
                            </a>
                          ))
                        ) : (
                          <div className="w-full p-4 rounded-2xl border-2 border-dashed border-emerald-100 text-center bg-white">
                            <p className="text-xs font-medium text-emerald-300 italic">
                              {isSelfCleanActive && isMyClean ? "Upload your proof below" : "Pending disposal proof"}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {isSelfCleanActive && !isMyClean && (
                      <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3">
                        <Leaf size={12} className="text-emerald-500 shrink-0" />
                        <p className="text-[11px] font-bold text-emerald-700">Someone is already cleaning this report</p>
                      </div>
                    )}
                  </div>

                  {/* Right: Details */}
                  <div className="lg:col-span-7 p-8 space-y-7 bg-white">
                    <section>
                      <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-2">Description</p>
                      <p className="text-emerald-950/75 leading-relaxed font-medium text-sm">
                        {report?.description || "The reporter did not provide a text description for this item."}
                      </p>
                    </section>

                    <div className="grid grid-cols-1 gap-4">
                      <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 space-y-1">
                        <div className="flex items-center gap-1.5 text-emerald-400">
                          <MapPin size={12} />
                          <p className="text-[10px] font-bold uppercase tracking-widest">Location</p>
                        </div>
                        <p className="text-sm font-bold text-emerald-950">{report?.wasteLocation || "N/A"}</p>
                        {report?.landmark && (
                          <p className="text-[11px] text-emerald-500 font-medium italic">{report.landmark}</p>
                        )}
                      </div>

                      <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 space-y-1">
                        <div className="flex items-center gap-1.5 text-emerald-400">
                          <User size={12} />
                          <p className="text-[10px] font-bold uppercase tracking-widest">Reporter</p>
                        </div>
                        <p className="text-sm font-bold text-emerald-950 truncate">{report?.userId?.fullName || "Anonymous"}</p>
                        <p className="text-[10px] text-emerald-400 font-medium">Platform: {report?.userModel || "Web"}</p>
                      </div>
                    </div>

                  

                    {/* Resolved badge */}
                    {report?.status === "RESOLVED" && (
                      <div className="flex items-center gap-3 bg-emerald-600 rounded-2xl px-5 py-4 shadow-lg shadow-emerald-600/20">
                        <CheckCircle2 size={18} className="text-white shrink-0" />
                        <div>
                          <p className="text-sm font-black text-white">Report Resolved</p>
                          {report.selfCleanedBy && (
                            <p className="text-[10px] text-emerald-200 font-medium mt-0.5">
                              Self-cleaned · +100 reward points awarded
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-8 py-5 border-t border-emerald-50 bg-white flex flex-col sm:flex-row gap-3">
                <button onClick={onClose}
                  className="flex-1 px-6 py-3 rounded-2xl border-2 border-emerald-100 text-emerald-600 font-bold text-xs uppercase tracking-widest hover:bg-emerald-50 transition-all">
                  Close
                </button>

                {canCancelClean && (
                  <button onClick={handleCancelClick} disabled={cancelling}
                    className="flex-1 px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-amber-500/20">
                    {cancelling ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                    {cancelling ? "Cancelling…" : "Cancel Cleaning"}
                  </button>
                )}

                {canStartClean && (
                  <button onClick={handleStartClick} disabled={starting}
                    className="flex-1 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-emerald-600/25">
                    {starting ? <Loader2 size={13} className="animate-spin" /> : <Leaf size={13} />}
                    {starting ? "Starting…" : "Self Cleaning"}
                  </button>
                )}

                {canUploadProof && (
                  <button onClick={() => setShowProofModal(true)}
                    className="flex-1 px-6 py-3 rounded-2xl bg-emerald-950 hover:bg-emerald-800 text-white font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/20">
                    <Upload size={13} /> Upload Proof
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ReportDetailsModal;