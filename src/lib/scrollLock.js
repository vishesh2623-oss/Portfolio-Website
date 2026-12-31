let lockCount = 0;
let previousStyles = null;
let lockedLenis = null;

/**
 * Ref-counted page scroll lock shared by every modal.
 * Nested or overlapping modals keep the page locked until the last one releases.
 */
export const acquireScrollLock = (lenis) => {
  if (typeof document === "undefined") return () => {};

  if (lockCount === 0) {
    previousStyles = {
      bodyOverflow: document.body.style.overflow,
      htmlOverflow: document.documentElement.style.overflow,
    };
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    lockedLenis = lenis ?? null;
  } else if (lenis && !lockedLenis) {
    lockedLenis = lenis;
  }

  lockCount += 1;
  lenis?.stop();

  let released = false;
  return () => {
    if (released) return;
    released = true;
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount > 0) return;

    if (previousStyles) {
      document.body.style.overflow = previousStyles.bodyOverflow;
      document.documentElement.style.overflow = previousStyles.htmlOverflow;
      previousStyles = null;
    }

    const lenisToRestart = lockedLenis;
    lockedLenis = null;
    lenisToRestart?.start();
  };
};
