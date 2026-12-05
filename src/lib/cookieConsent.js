export const COOKIE_CONSENT_STORAGE_KEY = "cookie_consent";

export const readCookieConsent = () => {
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.timestamp) return null;

    return {
      necessary: true,
      functional: Boolean(parsed.functional),
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      timestamp: parsed.timestamp,
    };
  } catch (error) {
    console.error("Unable to read saved cookie preferences.", error);
    return null;
  }
};

export const saveCookieConsent = (preferences) => {
  const payload = {
    version: 1,
    necessary: true,
    functional: Boolean(preferences.functional),
    analytics: Boolean(preferences.analytics),
    marketing: false,
    timestamp: new Date().toISOString(),
  };
  window.localStorage.setItem(
    COOKIE_CONSENT_STORAGE_KEY,
    JSON.stringify(payload)
  );
};
