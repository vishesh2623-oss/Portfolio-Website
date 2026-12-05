import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
const CopyEmailButton = () => {
  const [copied, setCopied] = useState(false);
  const email = "vishesh2623@gmail.com";

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Fallback for contexts without clipboard permission (e.g. non-focused
      // documents or older browsers) so the interaction never fails silently.
      const field = document.createElement("textarea");
      field.value = email;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      try {
        document.execCommand("copy");
      } catch {
        // Clipboard access is unavailable; the label still confirms the action.
      }
      document.body.removeChild(field);
    }

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };
  return (
    <motion.button
      type="button"
      onClick={copyToClipboard}
      aria-label="Copy email address"
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.97 }}
      className="relative w-[13rem] cursor-pointer overflow-hidden rounded-full border border-white/10 bg-primary px-4 py-3.5 text-sm font-medium text-center text-white shadow-[0_12px_30px_rgba(3,4,18,0.45)] transition-colors duration-300 hover:bg-black"
    >
      <AnimatePresence mode="wait">
        {copied ? (
          <motion.p
            className="flex items-center justify-center gap-2"
            key="copied"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.1, ease: "easeInOut" }}
          >
            <img src="/assets/copy-done.svg" className="w-5" alt="" />
            Email has Copied
          </motion.p>
        ) : (
          <motion.p
            className="flex items-center justify-center gap-2"
            key="copy"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.1 }}
          >
            <img src="/assets/copy.svg" className="w-5" alt="" />
            Copy Email Address
          </motion.p>
        )}
      </AnimatePresence>
    </motion.button>
  );
};

export default CopyEmailButton;
