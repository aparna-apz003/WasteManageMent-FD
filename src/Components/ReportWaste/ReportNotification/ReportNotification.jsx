import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Typography } from "../../../@All/Tags/Tags";
import { CheckCircle2, Leaf, ArrowRight, ShieldCheck } from "lucide-react";

const ReportNotification = ({ showModal, closeModal }) => {
  // Auto-close after 5 seconds
  useEffect(() => {
    if (showModal) {
      const timer = setTimeout(closeModal, 9000);
      return () => clearTimeout(timer);
    }
  }, [showModal, closeModal]);

  return (
    <AnimatePresence>
      {showModal && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-emerald-950/40 backdrop-blur-md">
          {/* Backdrop Blur Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            className="absolute inset-0"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative bg-white rounded-[3rem] p-8 md:p-12 max-w-sm w-full text-center shadow-[0_32px_64px_-15px_rgba(5,46,22,0.3)] overflow-hidden"
          >
            {/* Floating Leaf Particles (Replaces generic circles) */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute text-emerald-500/20"
                  animate={{
                    y: [-20, 120],
                    rotate: [0, 360],
                    x: [0, (i % 2 === 0 ? 30 : -30)],
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    delay: i * 0.6,
                    ease: "easeInOut"
                  }}
                  style={{ left: `${i * 25}%`, top: "-10%" }}
                >
                  <Leaf size={16} fill="currentColor" />
                </motion.div>
              ))}
            </div>

            {/* Icon Section - Greener Treatment */}
            <div className="relative w-32 h-32 mx-auto mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute inset-0 bg-emerald-50 rounded-full"
              />
              <motion.div
                animate={{ scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] }}
                transition={{ repeat: Infinity, duration: 4 }}
                className="absolute inset-4 bg-emerald-500/10 rounded-3xl" // Squircle shape for organic feel
              />
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="absolute inset-0 flex items-center justify-center text-emerald-600"
              >
                <ShieldCheck size={72} strokeWidth={1.5} />
              </motion.div>
            </div>

            {/* Content Section */}
            <div className="space-y-3 mb-10 relative">
              <div className="flex items-center justify-center gap-2 mb-1">
                 <Typography className="text-[10px] font-black text-emerald-700/60 uppercase tracking-[0.3em]">
                    Campus Contribution
                 </Typography>
              </div>

              <div className="flex flex-col gap-2">
                   <Typography className="text-3xl font-bold text-emerald-950 leading-tight">
                Report Logged <br /> 
                <span className="text-emerald-500">For a Greener Future</span>
              </Typography>
                 <Typography className="text-sm text-slate-500 px-4">
                Thank you for keeping our campus sustainable. Our team will review this shortly.
              </Typography>

              </div>
           
              
           
            </div>

            {/* Action Button - Terminal Style with Green Glow */}
            <motion.button
              whileHover={{ scale: 1.02, boxShadow: "0 20px 25px -5px rgba(16, 185, 129, 0.2)" }}
              whileTap={{ scale: 0.98 }}
              onClick={closeModal}
              className="group relative w-full py-5 cursor-pointer bg-emerald-950 text-emerald-50 rounded-2xl font-bold transition-all flex items-center justify-center gap-3 overflow-hidden"
            >
              <Typography className="uppercase tracking-widest text-xs font-black">
                Return to Terminal
              </Typography>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform text-emerald-400" />
              
              {/* Subtle Scanning Line Effect */}
              <motion.div 
                animate={{ y: ['-100%', '400%'] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                className="absolute inset-x-0 h-[2px] bg-emerald-400/20 blur-[1px]"
              />
            </motion.button>

            {/* Auto-close Progress Bar (Organic Color) */}
            <div className="absolute bottom-0 left-0 w-full h-1.5 bg-emerald-50">
              <motion.div
                initial={{ width: "100%" }}
                animate={{ width: "0%" }}
                transition={{ duration: 5, ease: "linear" }}
                className="h-full bg-emerald-500"
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ReportNotification;