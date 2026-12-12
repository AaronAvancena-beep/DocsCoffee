
import React, { useState, useEffect } from "react";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Coffee,
  ArrowUpRight,
} from "lucide-react";

import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import { useToast } from "../../context/ToastContext";
import {
  sanitizeText,
  isValidEmail,
  getSafeErrorMessage,
} from "../../utils/security";

import "./AdminLogin.css";

export default function AdminLogin({ onBackToPublic }) {
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Opening animation
  const [showIntro, setShowIntro] = useState(true);
  const [introFinished, setIntroFinished] = useState(false);

  useEffect(() => {
    const introTimer = setTimeout(() => {
      setShowIntro(false);

      const revealTimer = setTimeout(() => {
        setIntroFinished(true);
      }, 450);

      return () => clearTimeout(revealTimer);
    }, 2500);

    return () => clearTimeout(introTimer);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!isSupabaseConfigured || !supabase) {
      setErrorMessage(
        "Staff authentication service is not configured."
      );
      return;
    }

    const cleanEmail = sanitizeText(email, {
      maxLength: 120,
    }).toLowerCase();

    if (!isValidEmail(cleanEmail) || !password) {
      setErrorMessage(
        "Please enter a valid staff email address and password."
      );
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
    <div className="admin-login-page">

      {/* OPENING ANIMATION */}
      {showIntro && (
        <div className="admin-splash">
          <div className="admin-splash-content">
            <img
              src="/newlogo_nobg.png"
              alt="Doc's Coffee"
              className="admin-splash-logo-image"
            />

            <div className="admin-splash-title">
             
              <p>Good coffee. Good moments.</p>
            </div>

            <div className="admin-splash-loader">
              <span />
              <span />
              <span />
            </div>
          </div>

          <div className="admin-splash-footer">
            DISPENSARY CONSOLE
          </div>
        </div>
      )}

      {/* LOGIN SCREEN */}
      <div
        className={`admin-login-content ${
          introFinished ? "admin-login-content-visible" : ""
        }`}
      >
        <div className="admin-login-layout">

          {/* LEFT BRAND PANEL */}
          <section className="admin-login-brand-panel">

            <button
              type="button"
              onClick={onBackToPublic}
              className="admin-back-button"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Public Café
            </button>

            <div className="admin-brand-panel-content">

              <div className="admin-brand-logo-wrap">
                <img
                  src="/docs_logo.png"
                  alt="Doc's Coffee Logo"
                  className="admin-brand-logo"
                />
              </div>

              <div className="admin-brand-copy">
                <span className="admin-brand-eyebrow">
                  DOC'S COFFEE + KITCHEN
                </span>

                <h1>
                  Your café.
                  <br />
                  <span>Your daily rhythm.</span>
                </h1>

                <p>
                  A dedicated space for the people who make
                  every cup, every order, and every visit
                  feel special.
                </p>
              </div>

              <div className="admin-brand-decoration">
                <div className="admin-decoration-circle admin-circle-one" />
                <div className="admin-decoration-circle admin-circle-two" />

                <div className="admin-coffee-emblem">
                  <Coffee size={34} strokeWidth={1.4} />
                </div>
              </div>

              <div className="admin-brand-panel-footer">
                <span>EST. WITH CARE</span>
                <span>BREWED FOR THE TEAM</span>
              </div>
            </div>
          </section>

          {/* RIGHT LOGIN PANEL */}
          <section className="admin-login-form-panel">

            <div className="admin-login-form-container">

              <div className="admin-login-topline">
                <span className="admin-login-status-dot" />
                STAFF ACCESS
              </div>

              <div className="admin-login-heading">
                <span className="admin-login-small-label">
                  WELCOME BACK
                </span>

                <h2>Sign in to your workspace.</h2>

                <p>
                  Enter your staff credentials to continue
                  to the Dispensary Console.
                </p>
              </div>

              <div className="admin-login-security-note">
                <ShieldCheck size={17} />

                <span>
                  Authorized staff members only
                </span>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="admin-login-error"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form
                onSubmit={handleLogin}
                noValidate
                className="admin-login-form"
              >
                <div className="admin-form-field">
                  <label htmlFor="admin-email">
                    Staff Email Address
                  </label>

                  <div className="admin-input-wrapper">
                    <Mail className="admin-input-icon" />

                    <input
                      id="admin-email"
                      type="email"
                      maxLength={120}
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="roaster@docscoffee.com"
                    />
                  </div>
                </div>

                <div className="admin-form-field">
                  <label htmlFor="admin-password">
                    Password
                  </label>

                  <div className="admin-input-wrapper">
                    <Lock className="admin-input-icon" />

                    <input
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      maxLength={128}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((prev) => !prev)
                      }
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                      className="admin-password-toggle"
                    >
                      {showPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="admin-login-submit"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Authenticating...
                    </>
                  ) : (
                    <>
                      Sign In to Console
                      <ArrowUpRight size={17} />
                    </>
                  )}
                </button>
              </form>

              <div className="admin-login-divider">
                <span />
                <p>DOC'S COFFEE TEAM</p>
                <span />
              </div>

              <p className="admin-login-bottom-note">
                Your workspace is ready when you are.
              </p>

            </div>

            <div className="admin-form-panel-footer">
              <span>DOC'S COFFEE + KITCHEN</span>
              <span>DISPENSARY CONSOLE</span>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
