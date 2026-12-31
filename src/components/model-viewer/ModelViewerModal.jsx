import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import { useProgress } from "@react-three/drei";
import ModelStage from "./ModelStage";
import ViewerErrorBoundary from "./ViewerErrorBoundary";
import { cancelGltfRelease, clearGltfCacheNow, scheduleGltfRelease } from "./modelLifecycle";
import { acquireScrollLock } from "../../lib/scrollLock";
import {
  AlertIcon,
  CloseIcon,
  CubeIcon,
  ExitFullscreenIcon,
  FullscreenIcon,
  MouseIcon,
  ResetIcon,
  RetryIcon,
  TouchIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "./icons";

const INITIAL_VIEW = { percent: 100, canZoomIn: true, canZoomOut: true };
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const getFocusableElements = (container) =>
  Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (element) => element.getClientRects().length > 0,
  );

function ViewerLoading() {
  const { active, progress } = useProgress();
  const lastPercentRef = useRef(0);

  if (active && Number.isFinite(progress)) {
    lastPercentRef.current = Math.max(0, Math.min(100, Math.round(progress)));
  }

  const percent = lastPercentRef.current;
  const hasProgress = percent > 0;

  return (
    <div className="mv-loader" role="status" aria-live="polite">
      <span className="mv-sr-only">Loading 3D model</span>
      <div className="mv-loader__visual" aria-hidden="true">
        <span className="mv-loader__ring">
          <span />
        </span>
        <span className="mv-loader__copy">
          <span className="mv-loader__title">Preparing 3D model</span>
          <span className="mv-loader__detail">
            {hasProgress ? "Streaming geometry" : "Fetching geometry"}
          </span>
          <span className="mv-loader__bar">
            <span
              className={`mv-loader__bar-fill${hasProgress ? "" : " is-indeterminate"}`}
              style={hasProgress ? { width: `${percent}%` } : undefined}
            />
          </span>
        </span>
        <span className="mv-loader__percent">
          {hasProgress ? `${percent}%` : "···"}
        </span>
      </div>
    </div>
  );
}

const ModelViewerModal = ({ project, onClose }) => {
  const shouldReduceMotion = useReducedMotion();
  const lenis = useLenis();
  const modelUrl = project.modelUrl || null;
  const title = project.title.trim();
  const dialogId = `mv-title-${project.id}`;
  const descriptionId = `${dialogId}-description`;

  const [status, setStatus] = useState(modelUrl ? "loading" : "unavailable");
  const [retryKey, setRetryKey] = useState(0);
  const [viewState, setViewState] = useState(INITIAL_VIEW);
  const [nativeFullscreen, setNativeFullscreen] = useState(false);
  const [pseudoFullscreen, setPseudoFullscreen] = useState(false);

  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const stageRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const closeRequestedRef = useRef(false);
  const pseudoFullscreenRef = useRef(false);
  onCloseRef.current = onClose;
  pseudoFullscreenRef.current = pseudoFullscreen;

  const isFullscreen = nativeFullscreen || pseudoFullscreen;

  const requestClose = useCallback(() => {
    if (closeRequestedRef.current) return;
    closeRequestedRef.current = true;
    onCloseRef.current?.();
  }, []);

  const handleStageReady = useCallback(() => {
    if (closeRequestedRef.current) return;
    setStatus("ready");
  }, []);

  const handleViewChange = useCallback((next) => {
    setViewState(next);
  }, []);

  const handleStageError = useCallback(
    (error) => {
      if (!modelUrl) return;
      clearGltfCacheNow(modelUrl);
      setStatus("error");
      if (import.meta.env.DEV) {
        console.warn("3D model failed to load:", error);
      }
    },
    [modelUrl],
  );

  const handleRetry = useCallback(() => {
    if (!modelUrl) return;
    clearGltfCacheNow(modelUrl);
    setViewState(INITIAL_VIEW);
    setStatus("loading");
    setRetryKey((key) => key + 1);
  }, [modelUrl]);

  // Release cached geometry, materials and textures once the closing viewer has
  // fully unmounted. ModelAsset merges the loaded scene into this same timer.
  useEffect(() => {
    if (!modelUrl) return undefined;
    cancelGltfRelease(modelUrl);
    return () => scheduleGltfRelease(modelUrl);
  }, [modelUrl]);

  // Scroll lock, initial focus, focus trap, Escape handling and focus restore.
  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const releaseScrollLock = acquireScrollLock(lenis);
    closeButtonRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (document.fullscreenElement === dialog || document.webkitFullscreenElement === dialog) {
          const exit = document.exitFullscreen || document.webkitExitFullscreen;
          try {
            const result = exit?.call(document);
            result?.catch?.(() => {});
          } catch {
            /* The browser may have already left fullscreen. */
          }
          return;
        }
        if (pseudoFullscreenRef.current) {
          setPseudoFullscreen(false);
          return;
        }
        requestClose();
        return;
      }

      if (event.key !== "Tab" || !dialog) return;
      const focusable = getFocusableElements(dialog);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const handleFocusIn = (event) => {
      if (
        dialog &&
        event.target instanceof Node &&
        !dialog.contains(event.target)
      ) {
        closeButtonRef.current?.focus({ preventScroll: true });
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("focusin", handleFocusIn);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("focusin", handleFocusIn);
      releaseScrollLock();
      if (previousFocus?.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [lenis, requestClose]);

  // Keep fullscreen state in sync with the native Fullscreen API.
  useEffect(() => {
    const dialog = dialogRef.current;
    const handleFullscreenChange = () => {
      const active = Boolean(
        dialog &&
          (document.fullscreenElement === dialog ||
            document.webkitFullscreenElement === dialog),
      );
      setNativeFullscreen(active);
      if (active) setPseudoFullscreen(false);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
      if (
        dialog &&
        (document.fullscreenElement === dialog ||
          document.webkitFullscreenElement === dialog)
      ) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        try {
          const result = exit?.call(document);
          result?.catch?.(() => {});
        } catch {
          /* The browser may have already left fullscreen. */
        }
      }
    };
  }, []);

  const toggleFullscreen = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (
      document.fullscreenElement === dialog ||
      document.webkitFullscreenElement === dialog
    ) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      try {
        const result = exit?.call(document);
        result?.catch?.(() => {});
      } catch {
        /* The browser may have already left fullscreen. */
      }
      return;
    }

    if (pseudoFullscreenRef.current) {
      setPseudoFullscreen(false);
      return;
    }

    const request = dialog.requestFullscreen || dialog.webkitRequestFullscreen;
    if (!document.fullscreenEnabled || typeof request !== "function") {
      setPseudoFullscreen(true);
      return;
    }

    try {
      const result = request.call(dialog, { navigationUI: "hide" });
      if (result && typeof result.then === "function") {
        result.catch(() => {
          if (!closeRequestedRef.current) setPseudoFullscreen(true);
        });
      }
    } catch {
      if (!closeRequestedRef.current) setPseudoFullscreen(true);
    }
  }, []);

  const description =
    status === "unavailable"
      ? `Interactive 3D model preview for ${title}. A web-ready model file is not available yet.`
      : status === "error"
        ? `Interactive 3D model preview for ${title}. The model could not be loaded.`
        : `Interactive 3D model preview for ${title}. Drag to rotate, scroll or pinch to zoom, and right-drag or use two fingers to pan. Use the on-screen controls to zoom, reset the view, or toggle fullscreen.`;

  return createPortal(
    <motion.div
      className={`mv-backdrop${isFullscreen ? " mv-backdrop--fullscreen" : ""}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: "easeOut" }}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <motion.div
        ref={dialogRef}
        className={`mv-dialog${pseudoFullscreen ? " is-pseudo-fullscreen" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={dialogId}
        aria-describedby={descriptionId}
        data-lenis-prevent
        initial={
          shouldReduceMotion ? false : { opacity: 0, scale: 0.955, y: 18 }
        }
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={
          shouldReduceMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.975, y: 8 }
        }
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : { duration: 0.34, ease: [0.16, 1, 0.3, 1] }
        }
        onPointerDown={(event) => event.stopPropagation()}
      >
        <div className="mv-stage">
          <div className="mv-stage__backdrop" aria-hidden="true">
            <span className="mv-stage__grid" />
            <span className="mv-stage__glow" />
            <span className="mv-stage__floor" />
          </div>

          {modelUrl && status !== "error" && (
            <div className="mv-canvas-wrap">
              <ViewerErrorBoundary key={retryKey} onError={handleStageError}>
                <ModelStage
                  key={`${modelUrl}-${retryKey}`}
                  ref={stageRef}
                  url={modelUrl}
                  reducedMotion={Boolean(shouldReduceMotion)}
                  onReady={handleStageReady}
                  onViewChange={handleViewChange}
                />
              </ViewerErrorBoundary>
            </div>
          )}

          <div className="mv-stage__vignette" aria-hidden="true" />

          <header className="mv-topbar">
            <div className="mv-title">
              <p className="mv-eyebrow">
                <span className="mv-eyebrow__pulse" aria-hidden="true" />
                Interactive 3D Model
              </p>
              <h2 id={dialogId}>{title}</h2>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              className="mv-icon-btn mv-close"
              onClick={requestClose}
              aria-label="Close 3D model viewer"
              title="Close"
            >
              <CloseIcon />
            </button>
          </header>

          <p id={descriptionId} className="mv-sr-only">
            {description}
          </p>

          <AnimatePresence>
            {status === "loading" && modelUrl && (
              <motion.div
                key="mv-loading"
                className="mv-overlay mv-overlay--loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.24 }}
              >
                <ViewerLoading />
              </motion.div>
            )}
          </AnimatePresence>

          {status === "error" && (
            <motion.div
              className="mv-overlay mv-overlay--state"
              role="alert"
              initial={
                shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.98 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.28, ease: "easeOut" }}
            >
              <div className="mv-state">
                <span className="mv-state__icon mv-state__icon--error" aria-hidden="true">
                  <AlertIcon />
                </span>
                <p className="mv-state__eyebrow">Preview interrupted</p>
                <h3>Unable to load this 3D model</h3>
                <p className="mv-state__text">
                  The model file could not be loaded. Check your connection and
                  try again, or return to the project.
                </p>
                <div className="mv-state__actions">
                  <button
                    type="button"
                    className="mv-btn mv-btn--primary"
                    onClick={handleRetry}
                  >
                    <RetryIcon />
                    Try again
                  </button>
                  <button
                    type="button"
                    className="mv-btn mv-btn--ghost"
                    onClick={requestClose}
                  >
                    Close viewer
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {status === "unavailable" && (
            <motion.div
              className="mv-overlay mv-overlay--state"
              initial={
                shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.98 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.32, ease: "easeOut" }}
            >
              <div className="mv-state">
                <span className="mv-state__icon mv-state__icon--pending" aria-hidden="true">
                  <CubeIcon />
                </span>
                <p className="mv-state__eyebrow">Asset unavailable</p>
                <h3>3D model not available yet</h3>
                <p className="mv-state__text">
                  A web-ready export of this CAD assembly isn&apos;t available
                  yet. The project overview remains available in the portfolio.
                </p>
                <div className="mv-state__actions">
                  <button
                    type="button"
                    className="mv-btn mv-btn--primary"
                    onClick={requestClose}
                  >
                    Back to projects
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          <AnimatePresence>
            {status === "ready" && modelUrl && (
              <motion.div
                key="mv-controls"
                className="mv-bottombar"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.3, ease: "easeOut" }}
              >
                <div className="mv-hint" aria-hidden="true">
                  <div className="mv-hint__desktop">
                    <MouseIcon className="mv-hint__icon" />
                    <span>
                      <b>Drag</b> to rotate
                    </span>
                    <span className="mv-hint__sep" />
                    <span>
                      <b>Scroll</b> to zoom
                    </span>
                    <span className="mv-hint__sep mv-hint__wide" />
                    <span className="mv-hint__wide">
                      <b>Right-drag</b> to pan
                    </span>
                  </div>
                  <div className="mv-hint__touch">
                    <TouchIcon className="mv-hint__icon" />
                    <span>
                      <b>Drag</b> to rotate
                    </span>
                    <span className="mv-hint__sep" />
                    <span>
                      <b>Pinch</b> to zoom
                    </span>
                    <span className="mv-hint__sep mv-hint__touch-extra" />
                    <span className="mv-hint__touch-extra">
                      <b>Two fingers</b> to pan
                    </span>
                  </div>
                </div>

                <div className="mv-zoom" role="group" aria-label="Zoom controls">
                  <button
                    type="button"
                    className="mv-zoom__btn"
                    onClick={() => stageRef.current?.zoomOut()}
                    disabled={!viewState.canZoomOut}
                    aria-label="Zoom out"
                    title="Zoom out"
                  >
                    <ZoomOutIcon />
                  </button>
                  <output
                    className="mv-zoom__value"
                    aria-label={`Zoom level ${viewState.percent} percent`}
                  >
                    {viewState.percent}%
                  </output>
                  <button
                    type="button"
                    className="mv-zoom__btn"
                    onClick={() => stageRef.current?.zoomIn()}
                    disabled={!viewState.canZoomIn}
                    aria-label="Zoom in"
                    title="Zoom in"
                  >
                    <ZoomInIcon />
                  </button>
                </div>

                <div className="mv-actions">
                  <button
                    type="button"
                    className="mv-action-btn"
                    onClick={() => stageRef.current?.reset()}
                    aria-label="Reset camera view"
                    title="Reset view"
                  >
                    <ResetIcon />
                    <span>Reset</span>
                  </button>
                  <button
                    type="button"
                    className="mv-action-btn"
                    onClick={toggleFullscreen}
                    aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                    aria-pressed={isFullscreen}
                    title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                  >
                    {isFullscreen ? <ExitFullscreenIcon /> : <FullscreenIcon />}
                    <span>{isFullscreen ? "Exit fullscreen" : "Fullscreen"}</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
};

export default ModelViewerModal;
