import React, { useState } from "react";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  AlertCircle,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import BrandMark from "../BrandMark";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import { useToast } from "../../context/ToastContext";
import {
  sanitizeText,
  isValidEmail,
  getSafeErrorMessage,
} from "../../utils/security";

export default function AdminLogin({ onBackToPublic }) {
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!isSupabaseConfigured || !supabase) {
      setErrorMessage("Staff authentication service is not configured.");
      return;
    }

    const cleanEmail = sanitizeText(email, { maxLength: 120 }).toLowerCase();

    if (!isValidEmail(cleanEmail) || !password) {
      setErrorMessage("Please enter a valid staff email address and password.");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) {
        const safeMsg = getSafeErrorMessage(
          error,
          "Unable to sign in. Please verify your staff email and password."
        );
        setErrorMessage(safeMsg);
        showToast({
          title: "Authentication Failed",
          message: safeMsg,
          type: "error",
        });
        return;
      }

      showToast({
        title: "Welcome Back",
        message: "Signed in to the Doc’s Coffee Dispensary Console.",
        type: "success",
      });
    } catch (err) {
      const safeMsg = getSafeErrorMessage(
        err,
        "An unexpected error occurred while signing in."
      );
      setErrorMessage(safeMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#E2E4E6] px-4 py-12 text-[#2B1608]">
      <div className="animate-page-enter w-full max-w-md">
        <button
          type="button"
          onClick={onBackToPublic}
          className="mb-6 inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0F5278] uppercase transition-colors hover:text-[#426680]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Public Café
        </button>

        <div className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-7 shadow-sm sm:p-9">
          <div className="flex flex-col items-center text-center">
            <BrandMark size={54} />
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#A8CBE0]/75 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#2B1608] uppercase">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0F5278]" />
              Authorized Staff Portal
            </span>
            <h1 className="font-editorial mt-3 text-3xl font-semibold text-[#2B1608]">
              Dispensary Console
            </h1>
            <p className="mt-1.5 text-sm text-[#7A5036]">
              Sign in to manage inventory stock, recipes, orders, and café reservations.
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-2.5 rounded-xl border border-[#7A5036]/40 bg-[#F5F6F7] p-3.5 text-xs text-[#2B1608]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#7A5036]" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleLogin} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-[#2B1608]"
              >
                Staff Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#426680]" />
                <input
                  id="admin-email"
                  type="email"
                  maxLength={120}
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="roaster@docscoffee.com"
                  className="w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] py-2.5 pr-4 pl-10 text-sm text-[#2B1608] placeholder:text-[#7A5036]/60"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-[#2B1608]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#426680]" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  maxLength={128}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] py-2.5 pr-10 pl-10 text-sm text-[#2B1608] placeholder:text-[#7A5036]/60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-1 text-[#7A5036] hover:text-[#2B1608]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#0F5278] px-6 py-3 text-sm font-semibold text-[#FFFFFF] shadow-xs transition-colors hover:bg-[#426680] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Authenticating...
                </>
              ) : (
                "Sign In to Console"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}