import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { motion, AnimatePresence } from "framer-motion";
import { TextController, Typography } from "../../../@All/Tags/Tags";
import {
  GraduationCap,
  ShieldCheck,
  ArrowLeft,
  Loader2,
  Mail,
  CheckCircle2,
  KeyRound,
  Lock,
} from "lucide-react";
import WasteLogo from "../../../assets/WasteLogo.png";
import api from "../../../Api/APi";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../Context/UserContext/UserContext";

const StudentStaffLogin = () => {
  const { setToken } = useAuth();
  const navigate = useNavigate();

  const [isAdmin, setIsAdmin] = useState(false);
  const [view, setView] = useState("login");
  const [isLoading, setIsLoading] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      identifier: "",      // for student: email or admission number
      dob: "",
      staffIdentifier: "", // unified field for staff (ID or email)
      dateOfBirth: "",
    },
  });

  const {
    control: forgotControl,
    handleSubmit: handleForgotSubmit,
    formState: { errors: forgotErrors },
    reset: resetForgot,
  } = useForm({ defaultValues: { forgotEmail: "", forgotRole: "student" } });

  const {
    control: otpControl,
    handleSubmit: handleOtpSubmit,
    formState: { errors: otpErrors },
    reset: resetOtp,
  } = useForm({
    defaultValues: {
      otp: "",
      newDateOfBirth: "",
    },
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      let res;
      if (!isAdmin) {
        // Student login: identifier (email or admission number) + dateOfBirth
        res = await api.post("/login/student", {
          identifier: data.identifier,
          dateOfBirth: data.dob,
        });
      } else {
        // Staff login: determine if input is email or staff ID
        const staffIdentifier = data.staffIdentifier.trim();
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(staffIdentifier);
        const payload = { dateOfBirth: data.dateOfBirth };
        if (isEmail) {
          payload.email = staffIdentifier;
        } else {
          payload.staffID = staffIdentifier;
        }
        res = await api.post("/login/staff", payload);
      }

      if (res.data?.success) {
        setToken(res.data.token);
        localStorage.setItem("token", res.data.token);
        const user = res.data.student || res.data.staff;
        localStorage.setItem("user", JSON.stringify({ role: user.role, fullName: user.fullName }));
        toast.success(res.data.msg);
        navigate("/dashboard");
      }
    } catch (error) {
      toast.error(error.response?.data?.msg || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const onForgotSubmit = async (data) => {
    setIsLoading(true);
    try {
      const res = await api.post("/forgot-dob", {
        email: data.forgotEmail,
        role: isAdmin ? "staff" : "student",
      });

      if (res.data?.success) {
        setForgotEmail(data.forgotEmail);
        setView("verify-otp");
        resetForgot();
        toast.success("OTP sent to your email");
      }
    } catch (error) {
      toast.error(error.response?.data?.msg || "Something went wrong. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const onVerifyOtp = async (data) => {
    setIsLoading(true);
    try {
      const res = await api.post("/verify-dob", {
        otp: data.otp,
        newDateOfBirth: data.newDateOfBirth,
      });

      if (res.data?.success) {
        toast.success(res.data.msg);
        setView("login");
        resetOtp();
        setForgotEmail("");
      }
    } catch (error) {
      toast.error(error.response?.data?.msg || "Invalid OTP or failed to update DOB");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleRole = (val) => {
    setIsAdmin(val);
    reset();
    resetForgot();
    resetOtp();
    setView("login");
  };

  const fadeUp = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  };

  const slideIn = {
    hidden: { opacity: 0, x: 24 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.35, ease: "easeOut" } },
    exit: { opacity: 0, x: -24, transition: { duration: 0.2 } },
  };

  return (
    <div className="flex items-center justify-center p-4 md:p-7 min-h-screen">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="max-w-5xl w-full bg-white rounded-3xl md:rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[600px] md:min-h-[650px] border border-white/20"
      >
        {/* Left Panel - Branding */}
        <div
          className="md:w-[45%] p-6 md:p-12 text-white relative flex flex-col justify-between overflow-hidden"
          style={{ background: "var(--eco-gradient, linear-gradient(135deg, #059669 0%, #065f46 100%))" }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            className="absolute -top-20 -right-20 w-80 h-80 rounded-full opacity-10 blur-3xl bg-white"
          />

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="z-10 flex flex-col gap-4 items-start"
          >
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-2 text-white font-medium hover:opacity-80 transition cursor-pointer text-sm md:text-base"
            >
              <ArrowLeft size={18} />
              <span>Back to Home</span>
            </button>
            <div className="bg-white backdrop-blur-md p-3 md:p-4 rounded-xl md:rounded-2xl mb-4 md:mb-8 border border-white/20">
              <img src={WasteLogo} alt="Logo" className="h-12 w-12 md:h-16 md:w-16 object-contain" />
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${isAdmin}-${view}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="z-10 mt-auto"
            >
              <div className="mb-4 inline-flex items-center gap-2 bg-white/20 px-3 md:px-4 py-1 rounded-full text-[10px] md:text-xs font-medium uppercase tracking-widest">
                {view === "forgot" || view === "verify-otp" ? (
                  <><KeyRound size={14} /> DOB Recovery</>
                ) : isAdmin ? (
                  <><ShieldCheck size={14} /> Faculty Access</>
                ) : (
                  <><GraduationCap size={14} /> Learner Portal</>
                )}
              </div>

              <h1 className="text-3xl md:text-5xl font-extrabold mb-4 md:mb-6 tracking-tight leading-tight whitespace-pre-line">
                {view === "forgot"
                  ? "Forgot\nDate of Birth?"
                  : view === "verify-otp"
                  ? "Enter OTP &\nNew DOB"
                  : isAdmin
                  ? "Staff\nPortal"
                  : "Student\nHub"}
              </h1>

              <Typography className="opacity-80 text-sm md:text-lg leading-relaxed max-w-sm">
                {view === "forgot"
                  ? "Enter your registered email – we'll send a 6‑digit OTP to verify your identity."
                  : view === "verify-otp"
                  ? `An OTP was sent to ${forgotEmail}. Enter it below together with your new date of birth.`
                  : isAdmin
                  ? "Lead sustainability efforts, organize campaigns, and ensure a cleaner environment."
                  : "Be part of the change — report issues, join sustainability drives, and build a greener future."}
              </Typography>
            </motion.div>
          </AnimatePresence>

          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-(--eco-accent,#fbbf24) rounded-full opacity-20 blur-2xl" />
        </div>

        {/* Right Panel - Forms */}
        <div className="md:w-[55%] p-6 md:p-12 lg:p-16 flex flex-col justify-center bg-white relative">
          <div className="max-w-md mx-auto w-full">
            <AnimatePresence mode="wait">
              {view === "login" && (
                <motion.div key="login" variants={slideIn} initial="hidden" animate="visible" exit="exit">
                  <header className="mb-6 md:mb-8 text-center md:text-left flex flex-col">
                    <Typography className="text-xl md:text-2xl font-bold text-gray-800 mb-2">
                      Welcome Back
                    </Typography>
                    <Typography className="text-gray-500 text-xs md:text-sm">
                      Please enter your details to continue
                    </Typography>
                  </header>

                  {/* Role Toggle */}
                  <div className="relative flex bg-gray-100 p-1 rounded-2xl mb-6 md:mb-8">
                    <motion.div
                      className="absolute top-1 bottom-1 left-1 bg-white rounded-xl shadow-md z-0"
                      animate={{ x: isAdmin ? "100%" : "0%" }}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      style={{ width: "calc(50% - 4px)" }}
                    />
                    <button
                      type="button"
                      onClick={() => toggleRole(false)}
                      className={`flex-1 py-2.5 md:py-3 z-10 text-[10px] md:text-xs font-bold cursor-pointer uppercase tracking-wider transition-colors duration-300 ${
                        !isAdmin ? "text-emerald-600" : "text-gray-400"
                      }`}
                    >
                      <Typography>Student</Typography>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleRole(true)}
                      className={`flex-1 py-2.5 md:py-3 z-10 text-[10px] md:text-xs font-bold uppercase cursor-pointer tracking-wider transition-colors duration-300 ${
                        isAdmin ? "text-emerald-600" : "text-gray-400"
                      }`}
                    >
                      <Typography>Staff</Typography>
                    </button>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.form
                      key={isAdmin ? "staff" : "student"}
                      initial="hidden"
                      animate="visible"
                      exit={{ opacity: 0, x: 20 }}
                      variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
                      onSubmit={handleSubmit(onSubmit)}
                      className="space-y-4 md:space-y-5"
                    >
                      {!isAdmin ? (
                        <>
                          <motion.div variants={fadeUp}>
                            <TextController
                              name="identifier"
                              label="Email or Admission Number"
                              placeholder="e.g., name@example.com or ADM-2026-001"
                              control={control}
                              errors={errors}
                              rules={{ required: "Email or admission number is required" }}
                            />
                          </motion.div>
                          <motion.div variants={fadeUp}>
                            <TextController
                              name="dob"
                              label="Date of Birth"
                              placeholder="DD/MM/YYYY"
                              control={control}
                              errors={errors}
                              rules={{ required: "Date of birth is required" }}
                            />
                          </motion.div>
                        </>
                      ) : (
                        <>
                          <motion.div variants={fadeUp}>
                            <TextController
                              name="staffIdentifier"
                              label="Staff ID or Email"
                              placeholder="e.g., EMP-8822 or name@example.com"
                              control={control}
                              errors={errors}
                              rules={{ required: "Staff ID or email is required" }}
                            />
                          </motion.div>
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
                        </>
                      )}

                      <motion.div variants={fadeUp} className="flex justify-end -mt-1">
                        <button
                          type="button"
                          onClick={() => setView("forgot")}
                          className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline transition cursor-pointer"
                        >
                          <Typography>Forgot Date of Birth?</Typography>
                        </button>
                      </motion.div>

                      <motion.button
                        variants={fadeUp}
                        whileHover={{ y: -2, boxShadow: "0 20px 25px -5px rgba(5, 150, 105, 0.2)" }}
                        whileTap={{ scale: 0.98 }}
                        disabled={isLoading}
                        className="w-full text-white cursor-pointer font-bold py-4 md:py-5 rounded-2xl shadow-lg transition-all mt-2 uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-2 disabled:opacity-70"
                        style={{ backgroundColor: "var(--main-web-color, #059669)" }}
                      >
                        {isLoading ? (
                          <>
                            <Loader2 size={16} className="animate-spin" />
                            <Typography>Logging in…</Typography>
                          </>
                        ) : (
                          <Typography>Enter Portal</Typography>
                        )}
                      </motion.button>
                    </motion.form>
                  </AnimatePresence>

                  <div className="mt-5 flex flex-col items-center gap-4">
                    <button
                      onClick={() => navigate("/register")}
                      className="text-[10px] md:text-[11px] font-extrabold uppercase cursor-pointer tracking-[0.2em] text-emerald-600 hover:text-emerald-700 transition-colors bg-emerald-50 px-5 md:px-6 py-2 rounded-full"
                    >
                      <Typography>New here? Create Account</Typography>
                    </button>
                  </div>
                </motion.div>
              )}

              {view === "forgot" && (
                <motion.div key="forgot" variants={slideIn} initial="hidden" animate="visible" exit="exit">
                  <header className="mb-6 md:mb-8 flex flex-col">
                    <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-emerald-50 border-2 border-emerald-100 flex items-center justify-center mb-4 md:mb-5">
                      <KeyRound size={20} className="text-emerald-600" />
                    </div>
                    <Typography className="text-xl md:text-2xl font-bold text-gray-800 mb-2">
                      Recover Your DOB
                    </Typography>
                    <Typography className="text-gray-500 text-xs md:text-sm leading-relaxed">
                      Enter the email linked to your {isAdmin ? "staff" : "student"} account.
                      We'll send a <strong>6‑digit OTP</strong> to that email to verify your identity.
                    </Typography>
                  </header>

                  <form onSubmit={handleForgotSubmit(onForgotSubmit)} className="space-y-4 md:space-y-5">
                    <TextController
                      name="forgotEmail"
                      label="Registered Email"
                      placeholder="name@example.com"
                      type="email"
                      control={forgotControl}
                      errors={forgotErrors}
                      rules={{
                        required: "Email is required",
                        pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email" },
                      }}
                    />

                    <motion.button
                      type="submit"
                      disabled={isLoading}
                      whileHover={!isLoading ? { y: -2, boxShadow: "0 20px 25px -5px rgba(5,150,105,0.2)" } : {}}
                      whileTap={{ scale: 0.98 }}
                      className="w-full text-white cursor-pointer font-bold py-4 md:py-5 rounded-2xl shadow-lg transition-all uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-2 disabled:opacity-70"
                      style={{ backgroundColor: "var(--main-web-color, #059669)" }}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <Typography>Sending OTP…</Typography>
                        </>
                      ) : (
                        <>
                          <Mail size={15} />
                          <Typography>Send OTP</Typography>
                        </>
                      )}
                    </motion.button>
                  </form>

                  <div className="mt-6 text-center">
                    <button
                      onClick={() => setView("login")}
                      className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition cursor-pointer mx-auto"
                    >
                      <ArrowLeft size={13} />
                      <Typography>Back to Login</Typography>
                    </button>
                  </div>
                </motion.div>
              )}

              {view === "verify-otp" && (
                <motion.div key="verify-otp" variants={slideIn} initial="hidden" animate="visible" exit="exit">
                  <header className="mb-6 md:mb-8 flex flex-col">
                    <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-emerald-50 border-2 border-emerald-100 flex items-center justify-center mb-4 md:mb-5">
                      <Lock size={20} className="text-emerald-600" />
                    </div>
                    <Typography className="text-xl md:text-2xl font-bold text-gray-800 mb-2">
                      Verify & Update DOB
                    </Typography>
                    <Typography className="text-gray-500 text-xs md:text-sm leading-relaxed">
                      We sent a 6‑digit OTP to <strong>{forgotEmail}</strong>.  
                      Enter the code and your new date of birth below.
                    </Typography>
                  </header>

                  <form onSubmit={handleOtpSubmit(onVerifyOtp)} className="space-y-4 md:space-y-5">
                    <TextController
                      name="otp"
                      label="OTP Code"
                      placeholder="123456"
                      control={otpControl}
                      errors={otpErrors}
                      rules={{
                        required: "OTP is required",
                        minLength: { value: 6, message: "OTP must be 6 digits" },
                        maxLength: { value: 6, message: "OTP must be 6 digits" },
                      }}
                    />
                    <TextController
                      name="newDateOfBirth"
                      label="New Date of Birth"
                      placeholder="DD/MM/YYYY"
                      control={otpControl}
                      errors={otpErrors}
                      rules={{ required: "New date of birth is required" }}
                    />

                    <motion.button
                      type="submit"
                      disabled={isLoading}
                      whileHover={!isLoading ? { y: -2, boxShadow: "0 20px 25px -5px rgba(5,150,105,0.2)" } : {}}
                      whileTap={{ scale: 0.98 }}
                      className="w-full text-white cursor-pointer font-bold py-4 md:py-5 rounded-2xl shadow-lg transition-all uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-2 disabled:opacity-70"
                      style={{ backgroundColor: "var(--main-web-color, #059669)" }}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <Typography>Updating…</Typography>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={15} />
                          <Typography>Update Date of Birth</Typography>
                        </>
                      )}
                    </motion.button>
                  </form>

                  <div className="mt-6 text-center">
                    <button
                      onClick={() => {
                        setView("forgot");
                        resetOtp();
                      }}
                      className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition cursor-pointer mx-auto"
                    >
                      <ArrowLeft size={13} />
                      <Typography>Request new OTP</Typography>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default StudentStaffLogin;