import React, { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { motion, AnimatePresence } from "framer-motion";
import {
  Leaf,
  GraduationCap,
  ShieldCheck,
  ArrowLeft,
  Mail,
  RefreshCw,
  CheckCircle2,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { TextController, Typography } from "../../@All/Tags/Tags";
import api from "../../Api/APi";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

/* ─── OTP Input Component ─── */
const OTPInput = ({ value, onChange, hasError }) => {
  const inputsRef = useRef([]);
  const digits = (value || "").split("").concat(Array(6).fill("")).slice(0, 6);

  // Auto-focus first box when OTP step mounts
  useEffect(() => {
    setTimeout(() => inputsRef.current[0]?.focus(), 120);
  }, []);

  const handleKey = (e, idx) => {
    if (e.key === "Backspace") {
      const next = [...digits];
      if (next[idx]) {
        next[idx] = "";
        onChange(next.join(""));
      } else if (idx > 0) {
        next[idx - 1] = "";
        onChange(next.join(""));
        inputsRef.current[idx - 1]?.focus();
      }
    }
  };

  const handleChange = (e, idx) => {
    const char = e.target.value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[idx] = char;
    onChange(next.join(""));
    if (char && idx < 5) inputsRef.current[idx + 1]?.focus();
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    onChange(pasted.padEnd(6, "").slice(0, 6));
    inputsRef.current[Math.min(pasted.length, 5)]?.focus();
    e.preventDefault();
  };

  return (
    <div className="flex gap-3 justify-center">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => (inputsRef.current[i] = el)}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={d}
          onChange={(e) => handleChange(e, i)}
          onKeyDown={(e) => handleKey(e, i)}
          onPaste={handlePaste}
          className={`w-11 h-13 text-center text-xl font-bold rounded-xl border-2 transition-all focus:outline-none
            ${hasError
              ? "border-red-300 bg-red-50"
              : d
              ? "border-emerald-400 bg-emerald-50 text-emerald-700"
              : "border-gray-200 bg-gray-50 text-gray-800"
            }
            focus:border-emerald-500 focus:bg-white`}
        />
      ))}
    </div>
  );
};

/* ─── Countdown Timer Hook ─── */
const useCountdown = (seconds) => {
  const [count, setCount] = useState(seconds);
  const [active, setActive] = useState(true);

  useEffect(() => {
    if (!active) return;
    if (count <= 0) { setActive(false); return; }
    const t = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [count, active]);

  const reset = () => { setCount(seconds); setActive(true); };
  return { count, canResend: !active, reset };
};

/* ══════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════ */
const Register = () => {
  const navigate = useNavigate();

  const [isAdmin, setIsAdmin]               = useState(false);
  const [step, setStep]                     = useState("form"); // "form" | "otp" | "success"
  const [otp, setOtp]                       = useState("");
  const [otpError, setOtpError]             = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [isLoading, setIsLoading]           = useState(false);

  const { count: countdown, canResend, reset: resetCountdown } = useCountdown(60);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    getValues,
  } = useForm({
    defaultValues: {
      fullName: "",
      email: "",
      admissionNumber: "",
      staffID: "",
      dateOfBirth: "",
    },
  });

  /* ────────────────────────────────────────────
     STEP 1 — Submit form → POST /send-otp
     Backend stores payload + emails OTP
  ──────────────────────────────────────────── */
  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const payload = {
        fullName:    data.fullName,
        email:       data.email,
        dateOfBirth: data.dateOfBirth,
        role:        isAdmin ? "staff" : "student",
        ...(isAdmin
          ? { staffID: data.staffID }
          : { admissionNumber: data.admissionNumber }),
      };

      const res = await api.post("/send-otp", payload);

      if (res.data?.success) {
        toast.success("OTP sent to your email! 📧");
        setSubmittedEmail(data.email);
        setStep("otp");
      }
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to send OTP. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  /* ────────────────────────────────────────────
     STEP 2 — Verify OTP → POST /verify-otp
     Backend validates OTP and creates account
  ──────────────────────────────────────────── */
  const verifyOTP = async () => {
    if (otp.length < 6) {
      setOtpError("Please enter the full 6-digit code.");
      return;
    }
    setOtpError("");
    setIsLoading(true);
    try {
      const res = await api.post("/verify-otp", {
        email: submittedEmail,
        otp,
      });

      if (res.data?.success) {
        toast.success(res.data.msg || "Account created! 🎉");
        setStep("success");
        setTimeout(() => navigate("/login"), 2500);
      }
    } catch (err) {
      const msg = err.response?.data?.msg || "Invalid OTP. Try again.";
      setOtpError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  /* ────────────────────────────────────────────
     RESEND OTP → POST /resend-otp
  ──────────────────────────────────────────── */
  const resendOTP = async () => {
    if (!canResend) return;
    setOtp("");
    setOtpError("");
    try {
      const res = await api.post("/resend-otp", { email: submittedEmail });
      if (res.data?.success) {
        toast.success("New OTP sent! ✉️");
        resetCountdown();
      }
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to resend OTP.");
    }
  };

  const toggleRole = (val) => {
    setIsAdmin(val);
    reset();
    setStep("form");
    setOtp("");
    setOtpError("");
  };

  /* ── Animations ── */
  const fadeUp = {
    hidden:  { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
  };

  const slideIn = {
    hidden:  { opacity: 0, x: 30 },
    visible: { opacity: 1, x: 0,  transition: { duration: 0.4, ease: "easeOut" } },
    exit:    { opacity: 0, x: -30, transition: { duration: 0.25 } },
  };

  /* ══════════════ RENDER ══════════════ */
  return (
    <div className="flex items-center justify-center min-h-screen p-4 md:p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="max-w-5xl w-full bg-white rounded-[2rem] md:rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-full border border-emerald-100"
      >
        {/* ══ LEFT: Branding ══ */}
        <div
          className="md:w-5/12 p-6 md:p-10 lg:p-12 text-white relative flex flex-col justify-between overflow-hidden"
          style={{ background: "var(--eco-gradient, linear-gradient(135deg, #059669 0%, #065f46 100%))" }}
        >
          <div className="z-10 gap-4 flex flex-col">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-2 text-white font-medium hover:opacity-80 transition cursor-pointer w-fit text-sm md:text-base"
            >
              <ArrowLeft size={18} />
              <span>Back to Home</span>
            </button>

            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-12 h-12 md:w-14 md:h-14 bg-white/20 backdrop-blur-md rounded-xl md:rounded-2xl flex items-center justify-center mb-2 md:mb-3 border border-white/10"
            >
              <Leaf size={28} className="text-white md:w-8 md:h-8" />
            </motion.div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${isAdmin}-${step}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <p className="text-2xl md:text-3xl lg:text-4xl font-bold mb-2 tracking-tight leading-tight whitespace-pre-line">
                  {step === "otp"
                    ? "Verify\nYour Email"
                    : step === "success"
                    ? "Welcome\nAboard!"
                    : isAdmin
                    ? "Staff\nOnboarding"
                    : "Student\nRegistration"}
                </p>
                <p className="opacity-90 text-base md:text-lg leading-relaxed max-w-xs mt-2">
                  {step === "otp"
                    ? `We've sent a 6-digit code to ${submittedEmail}. Check your inbox.`
                    : step === "success"
                    ? "Your account is ready. Redirecting to login…"
                    : isAdmin
                    ? "Take charge of campus cleanliness and empower students to contribute effectively"
                    : "Join the movement, take action, and help build a cleaner, smarter campus"}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Progress dots */}
            {step !== "success" && (
              <div className="flex gap-2 mt-4">
                {["form", "otp"].map((s) => (
                  <motion.div
                    key={s}
                    animate={{ width: step === s ? 28 : 8, opacity: step === s ? 1 : 0.4 }}
                    className="h-2 rounded-full bg-white"
                  />
                ))}
              </div>
            )}
          </div>

          <div className="z-10 text-xs font-medium opacity-60 tracking-widest uppercase mt-6 md:mt-0">
            <Typography>© 2026 Green Campus • Secure Portal</Typography>
          </div>

          <motion.div
            animate={{ scale: [1, 1.1, 1], rotate: [0, 5, 0] }}
            transition={{ duration: 10, repeat: Infinity }}
            className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full opacity-20 blur-3xl bg-(--eco-accent,#fbbf24)"
          />
        </div>

        {/* ══ RIGHT: Dynamic Content ══ */}
        <div className="md:w-7/12 p-6 md:p-8 lg:p-10 flex flex-col justify-center bg-white relative">
          <AnimatePresence mode="wait">

            {/* ── STEP: FORM ── */}
            {step === "form" && (
              <motion.div key="form" variants={slideIn} initial="hidden" animate="visible" exit="exit">
                <div className="mb-6">
                  <Typography className="text-2xl md:text-3xl font-bold text-gray-800">Create Account</Typography>
                  <Typography className="text-gray-400 mt-1 font-medium text-sm block">
                    Join the sustainable learning movement.
                  </Typography>
                </div>

                {/* Role Toggle */}
                <div className="relative flex bg-gray-100 p-1.5 rounded-2xl mb-6 w-full max-w-xs">
                  <motion.div
                    className="absolute top-1.5 bottom-1.5 left-1.5 bg-white rounded-xl shadow-sm z-0"
                    animate={{ x: isAdmin ? "100%" : "0%" }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    style={{ width: "calc(50% - 6px)" }}
                  />
                  <button
                    type="button"
                    onClick={() => toggleRole(false)}
                    className={`flex-1 py-2.5 z-10 text-xs font-bold cursor-pointer uppercase tracking-wider transition-colors duration-300 flex items-center justify-center gap-2 ${!isAdmin ? "text-emerald-600" : "text-gray-400"}`}
                  >
                    <GraduationCap size={14} />
                    <Typography>Student</Typography>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleRole(true)}
                    className={`flex-1 py-2.5 z-10 text-xs font-bold uppercase cursor-pointer tracking-wider transition-colors duration-300 flex items-center justify-center gap-2 ${isAdmin ? "text-emerald-600" : "text-gray-400"}`}
                  >
                    <ShieldCheck size={14} />
                    <Typography>Staff</Typography>
                  </button>
                </div>

                {/* Form Fields */}
                <AnimatePresence mode="wait">
                  <motion.form
                    key={isAdmin ? "staff-reg" : "student-reg"}
                    initial="hidden"
                    animate="visible"
                    exit={{ opacity: 0, x: -10 }}
                    variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
                    onSubmit={handleSubmit(onSubmit)}
                    className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-3"
                  >
                    <motion.div variants={fadeUp} className="md:col-span-2">
                      <TextController
                        name="fullName"
                        label="Full Name"
                        placeholder="Enter your full name"
                        control={control}
                        errors={errors}
                        rules={{ required: "Full name is required" }}
                      />
                    </motion.div>

                    <motion.div variants={fadeUp}>
                      <TextController
                        name="email"
                        label="Email"
                        placeholder="name@example.com"
                        type="email"
                        control={control}
                        errors={errors}
                        rules={{
                          required: "Email is required",
                          pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email" },
                        }}
                      />
                    </motion.div>

                    {!isAdmin ? (
                      <>
                        <motion.div variants={fadeUp}>
                          <TextController
                            name="dateOfBirth"
                            label="Date of Birth"
                            placeholder="DD/MM/YYYY"
                            control={control}
                            errors={errors}
                            rules={{ required: "Date of birth is required" }}
                          />
                        </motion.div>
                        <motion.div variants={fadeUp} className="md:col-span-2">
                          <TextController
                            name="admissionNumber"
                            label="Admission Number"
                            placeholder="ADM-2026-XXXX"
                            control={control}
                            errors={errors}
                            rules={{ required: "Admission number is required" }}
                          />
                        </motion.div>
                      </>
                    ) : (
                      <>
                        <motion.div variants={fadeUp}>
                          <TextController
                            name="staffID"
                            label="Staff ID"
                            placeholder="EMP-XXXX"
                            control={control}
                            errors={errors}
                            rules={{ required: "Staff ID is required" }}
                          />
                        </motion.div>
                        <motion.div variants={fadeUp} className="md:col-span-2">
                          <TextController
                            name="dateOfBirth"
                            label="Date of Birth"
                            placeholder="DD/MM/YYYY"
                            control={control}
                            errors={errors}
                            rules={{ required: "Date of birth is required" }}
                          />
                        </motion.div>
                      </>
                    )}

                    <motion.div variants={fadeUp} className="md:col-span-2 mt-4">
                      <motion.button
                        type="submit"
                        disabled={isLoading}
                        whileHover={!isLoading ? { y: -2, boxShadow: "0 15px 30px -10px rgba(5,150,105,0.4)" } : {}}
                        whileTap={{ scale: 0.98 }}
                        className="w-full text-white font-bold py-3.5 md:py-4 cursor-pointer rounded-2xl shadow-xl transition-all uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-2 disabled:opacity-70"
                        style={{ backgroundColor: "var(--main-web-color, #059669)" }}
                      >
                        {isLoading ? (
                          <><Loader2 size={16} className="animate-spin" /><Typography>Sending OTP…</Typography></>
                        ) : (
                          <><Typography>Verify Email & Continue</Typography><ArrowRight size={15} /></>
                        )}
                      </motion.button>
                    </motion.div>
                  </motion.form>
                </AnimatePresence>

                <div className="mt-6 text-center text-xs font-bold uppercase tracking-widest">
                  <Typography className="text-gray-400">Already a member? </Typography>
                  <button
                    onClick={() => navigate("/login")}
                    className="hover:underline transition-all cursor-pointer text-sm"
                    style={{ color: "var(--main-web-color, #059669)" }}
                  >
                    <Typography>Log In</Typography>
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── STEP: OTP ── */}
            {step === "otp" && (
              <motion.div
                key="otp"
                variants={slideIn}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex flex-col items-center text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, delay: 0.1 }}
                  className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-emerald-50 border-2 border-emerald-100 flex items-center justify-center mb-5"
                >
                  <Mail size={28} className="text-emerald-600" />
                </motion.div>

                <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-1">Check your inbox</h2>
                <p className="text-gray-400 text-sm mb-1">We sent a 6-digit verification code to</p>
                <p className="text-emerald-600 font-bold text-sm mb-7 break-all max-w-xs">{submittedEmail}</p>

                <div className="w-full mb-4 overflow-x-auto pb-2">
                  <OTPInput value={otp} onChange={setOtp} hasError={!!otpError} />
                </div>

                <AnimatePresence>
                  {otpError && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-red-400 text-xs font-semibold mb-4"
                    >
                      {otpError}
                    </motion.p>
                  )}
                </AnimatePresence>

                <motion.button
                  type="button"
                  onClick={verifyOTP}
                  disabled={isLoading || otp.length < 6}
                  whileHover={!isLoading && otp.length === 6 ? { y: -2, boxShadow: "0 15px 30px -10px rgba(5,150,105,0.4)" } : {}}
                  whileTap={{ scale: 0.98 }}
                  className="w-full max-w-xs text-white font-bold py-3.5 md:py-4 cursor-pointer rounded-2xl shadow-xl transition-all uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-2 disabled:opacity-50 mb-6"
                  style={{ backgroundColor: "var(--main-web-color, #059669)" }}
                >
                  {isLoading
                    ? <><Loader2 size={16} className="animate-spin" /><Typography>Verifying…</Typography></>
                    : <><CheckCircle2 size={16} /><Typography>Verify & Create Account</Typography></>
                  }
                </motion.button>

                {/* Resend */}
                <div className="flex items-center gap-2 text-sm">
                  {canResend ? (
                    <button
                      onClick={resendOTP}
                      className="flex items-center gap-1.5 text-emerald-600 font-bold hover:underline cursor-pointer"
                    >
                      <RefreshCw size={14} />
                      <Typography>Resend Code</Typography>
                    </button>
                  ) : (
                    <span className="text-gray-400 text-xs font-medium">
                      <Typography>Resend code in </Typography>
                      <span className="text-emerald-600 font-bold tabular-nums">
                        {String(Math.floor(countdown / 60)).padStart(2, "0")}:
                        {String(countdown % 60).padStart(2, "0")}
                      </span>
                    </span>
                  )}
                </div>

                <button
                  onClick={() => { setStep("form"); setOtp(""); setOtpError(""); }}
                  className="mt-5 flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition cursor-pointer"
                >
                  <ArrowLeft size={13} />
                  <Typography>Change email or details</Typography>
                </button>
              </motion.div>
            )}

            {/* ── STEP: SUCCESS ── */}
            {step === "success" && (
              <motion.div
                key="success"
                variants={slideIn}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex flex-col items-center text-center py-8"
              >
                <motion.div
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-emerald-500 flex items-center justify-center mb-6 shadow-lg shadow-emerald-200"
                >
                  <CheckCircle2 size={32} className="text-white md:w-10 md:h-10" />
                </motion.div>

                <motion.h2
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-xl md:text-2xl font-bold text-gray-800 mb-2"
                >
                  <Typography>Account Created!</Typography>
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.35 }}
                  className="text-gray-400 text-sm px-4"
                >
                  <Typography>Welcome to Green Campus. Redirecting you to login…</Typography>
                </motion.p>

                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.5, duration: 2, ease: "linear" }}
                  style={{ originX: 0 }}
                  className="mt-8 h-1 w-48 bg-emerald-500 rounded-full"
                />
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;