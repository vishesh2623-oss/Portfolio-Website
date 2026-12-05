/* eslint-disable react/prop-types */
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  readCookieConsent,
  saveCookieConsent,
} from "../lib/cookieConsent";
const GOOGLE_ANALYTICS_ID = "G-YQ96D109WT";

const defaultPreferences = {
  necessary: true,
  functional: false,
  analytics: false,
  marketing: false,
};

const setAnalyticsConsent = (enabled) => {
  const wasGranted = window.__portfolioAnalyticsGranted === true;
  window.__portfolioAnalyticsGranted = enabled;
  window[`ga-disable-${GOOGLE_ANALYTICS_ID}`] = !enabled;
  window.dataLayer = window.dataLayer || [];

  if (!window.gtag) {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }

  window.gtag("consent", "update", {
    analytics_storage: enabled ? "granted" : "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });

  if (!enabled) return;

  if (!window.__portfolioAnalyticsStarted) {
    window.gtag("js", new Date());
    window.gtag("config", GOOGLE_ANALYTICS_ID);
    window.__portfolioAnalyticsStarted = true;

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}`;
    script.onerror = () => {
      console.error("Unable to load Google Analytics after consent was granted.");
    };
    document.head.appendChild(script);
  } else if (!wasGranted) {
    window.gtag("event", "page_view");
  }
};

const Toggle = ({ checked, disabled, onChange, label, description }) => (
  <div className="flex items-start justify-between gap-4 border-b border-white/10 py-4 last:border-b-0">
    <div className="min-w-0">
      <p className="text-sm font-medium text-white">{label}</p>
      <p className="mt-1 text-xs leading-5 text-neutral-400">{description}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
        checked ? "border-white/30 bg-white/20" : "border-white/15 bg-white/5"
      } ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  </div>
);

const CookieConsent = () => {
  const shouldReduceMotion = useReducedMotion();
  const [showBanner, setShowBanner] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [saveError, setSaveError] = useState("");
  const preferencesPanelRef = useRef(null);
  const rejectButtonRef = useRef(null);
  const focusReturnRef = useRef(null);

  useEffect(() => {
    const existing = readCookieConsent();
    if (existing) {
      setPreferences(existing);
      setAnalyticsConsent(existing.analytics);
    } else {
      setAnalyticsConsent(false);
      setShowBanner(true);
    }
  }, []);

  const closePreferences = useCallback(() => {
    setShowPreferences(false);
    if (!readCookieConsent()) setShowBanner(true);
  }, []);

  useEffect(() => {
    if (!showPreferences) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    preferencesPanelRef.current
      ?.querySelector("button:not(:disabled)")
      ?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        closePreferences();
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = preferencesPanelRef.current?.querySelectorAll(
        'button:not(:disabled), [href], input:not(:disabled), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable?.length) {
        event.preventDefault();
        preferencesPanelRef.current?.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      if (focusReturnRef.current?.isConnected) {
        focusReturnRef.current.focus();
      }
    };
  }, [showPreferences, closePreferences]);

  useEffect(() => {
    if (showBanner && !showPreferences) rejectButtonRef.current?.focus();
  }, [showBanner, showPreferences]);

  useEffect(() => {
    const openSettings = () => {
      focusReturnRef.current = document.activeElement;
      const existing = readCookieConsent();
      setPreferences(existing || defaultPreferences);
      setSaveError("");
      setShowBanner(false);
      setShowPreferences(true);
    };

    window.addEventListener("open-cookie-settings", openSettings);
    return () => window.removeEventListener("open-cookie-settings", openSettings);
  }, []);

  const commitPreferences = (next) => {
    if (!next.analytics) setAnalyticsConsent(false);
    if (!next.functional) {
      window.dispatchEvent(
        new CustomEvent("cookie-consent-changed", { detail: next })
      );
    }

    try {
      saveCookieConsent(next);
    } catch (error) {
      console.error("Unable to save cookie preferences.", error);
      setSaveError(
        "Your preferences could not be saved. Check your browser storage settings and try again."
      );
      return;
    }

    setPreferences(next);
    setSaveError("");
    if (next.analytics) setAnalyticsConsent(true);
    if (next.functional) {
      window.dispatchEvent(
        new CustomEvent("cookie-consent-changed", { detail: next })
      );
    }
    setShowBanner(false);
    setShowPreferences(false);
  };

  const acceptAll = () => {
    commitPreferences({
      ...defaultPreferences,
      functional: true,
      analytics: true,
    });
  };

  const rejectAll = () => {
    commitPreferences(defaultPreferences);
  };

  const savePreferences = () => {
    commitPreferences({
      ...defaultPreferences,
      functional: preferences.functional,
      analytics: preferences.analytics,
    });
  };

  const panelTransition = shouldReduceMotion
    ? { duration: 0 }
    : { duration: 0.25, ease: "easeOut" };

  return (
    <AnimatePresence initial={false}>
      {showBanner && !showPreferences && (
        <motion.div
          key="cookie-banner"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.98 }}
          transition={panelTransition}
          className="fixed inset-x-0 bottom-4 z-[90] px-4 sm:bottom-6 sm:px-6"
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-consent-heading"
        >
          <div className="mx-auto max-w-4xl rounded-2xl border border-white/12 bg-[#0f1014]/96 p-5 shadow-2xl shadow-black/40 backdrop-blur-md sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <div className="flex items-center gap-3">
                  <span
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white"
                    aria-hidden="true"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    >
                      <path d="M12 3a9 9 0 1 0 9 9 4 4 0 0 1-4-4 4 4 0 0 1-4-4 1 1 0 0 0-1-1Z" />
                      <path
                        d="M8 8h.01M10 14h.01M14 13h.01M15 17h.01"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <h2
                    id="cookie-consent-heading"
                    className="text-lg font-semibold text-white sm:text-xl"
                  >
                    Your Privacy Matters
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-6 text-neutral-400">
                  We use cookies and similar technologies to improve your browsing
                  experience, understand website traffic, and enhance our portfolio
                  experience. You can choose which cookies you allow.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:justify-end">
                <button
                  ref={rejectButtonRef}
                  type="button"
                  onClick={rejectAll}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/20 bg-transparent px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  REJECT ALL
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    focusReturnRef.current = event.currentTarget;
                    setSaveError("");
                    setShowBanner(false);
                    setShowPreferences(true);
                  }}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/20 bg-transparent px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  CUSTOMIZE
                </button>
                <button
                  type="button"
                  onClick={acceptAll}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-white bg-white px-5 py-2.5 text-sm font-medium text-black transition hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  ACCEPT ALL
                </button>
              </div>
            </div>
            {saveError && (
              <p className="mt-4 text-sm text-red-300" role="alert">
                {saveError}
              </p>
            )}
          </div>
        </motion.div>
      )}

      {showPreferences && (
        <motion.div
          key="cookie-preferences"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          transition={panelTransition}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-preferences-heading"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePreferences();
          }}
        >
          <motion.div
            ref={preferencesPanelRef}
            tabIndex={-1}
            initial={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 12, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 12, scale: 0.98 }
            }
            transition={panelTransition}
            className="max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/12 bg-[#0f1014] p-5 shadow-2xl shadow-black/40 sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
                  Cookie Settings
                </p>
                <h2
                  id="cookie-preferences-heading"
                  className="mt-2 text-xl font-semibold text-white"
                >
                  Your Privacy Matters
                </h2>
                <p className="mt-2 text-sm leading-6 text-neutral-400">
                  Choose which cookies you allow. Your choice will be saved for
                  future visits.
                </p>
              </div>
              <button
                type="button"
                onClick={closePreferences}
                aria-label="Close cookie preferences"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 text-neutral-300 transition hover:bg-white/8 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden="true"
                >
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.02] px-4">
              <Toggle
                label="Strictly Necessary Cookies"
                description="Always enabled. Required for essential website functionality and remembering your consent preferences."
                checked={true}
                disabled={true}
                onChange={() => {}}
              />
              <Toggle
                label="Functional Cookies"
                description="Allows interactive 3D models hosted by Sketchfab. Loading them shares standard request data with Sketchfab, which may use cookies."
                checked={preferences.functional}
                disabled={false}
                onChange={() => {
                  setSaveError("");
                  setPreferences((current) => ({
                    ...current,
                    functional: !current.functional,
                  }));
                }}
              />
              <Toggle
                label="Analytics Cookies"
                description="Google Analytics helps understand visitor activity and website performance. Optional."
                checked={preferences.analytics}
                disabled={false}
                onChange={() => {
                  setSaveError("");
                  setPreferences((current) => ({
                    ...current,
                    analytics: !current.analytics,
                  }));
                }}
              />
              <Toggle
                label="Marketing Cookies"
                description="No marketing or advertising tracking is currently used by this site."
                checked={false}
                disabled={true}
                onChange={() => {}}
              />
            </div>

            {saveError && (
              <p className="mt-4 text-sm text-red-300" role="alert">
                {saveError}
              </p>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={rejectAll}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/20 bg-transparent px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                REJECT ALL
              </button>
              <button
                type="button"
                onClick={savePreferences}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-white bg-white px-5 py-2.5 text-sm font-medium text-black transition hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                SAVE MY PREFERENCES
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieConsent;
