
import { useEffect, useId, useRef } from "react";

import {
  AnimatePresence,
  motion,
} from "motion/react";

import { X } from "lucide-react";

export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
}) {
  const dialogRef = useRef(null);

  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!open) return;

    const previouslyFocusedElement = document.activeElement;

    const previousBodyOverflow = document.body.style.overflow;

    // Prevent background page scrolling.
    document.body.style.overflow = "hidden";

    // Move focus inside the modal.
    const focusableSelector = [
      "a[href]",
      "button:not([disabled])",
      "input:not([disabled])",
      "textarea:not([disabled])",
      "select:not([disabled])",
      '[tabindex]:not([tabindex="-1"])',
    ].join(",");

    const getFocusableElements = () => {
      if (!dialogRef.current) return [];

      return Array.from(
        dialogRef.current.querySelectorAll(focusableSelector)
      ).filter((element) => {
        return element.getAttribute("aria-hidden") !== "true";
      });
    };

    const focusableElements = getFocusableElements();

    if (focusableElements.length > 0) {
      focusableElements[0].focus();
    } else {
      dialogRef.current?.focus();
    }

    // Handle Escape and keyboard focus trapping.
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const elements = getFocusableElements();

      if (elements.length === 0) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }

      const firstElement = elements[0];
      const lastElement = elements[elements.length - 1];

      if (
        event.shiftKey &&
        document.activeElement === firstElement
      ) {
        event.preventDefault();
        lastElement.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === lastElement
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);

      // Restore the previous background scroll behavior.
      document.body.style.overflow = previousBodyOverflow;

      // Return focus to the element that opened the modal.
      if (previouslyFocusedElement?.focus) {
        previouslyFocusedElement.focus();
      }
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#203232]/40 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={
              description ? descriptionId : undefined
            }
            tabIndex={-1}
            initial={{
              opacity: 0,
              y: 25,
              scale: 0.96,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 15,
              scale: 0.97,
            }}
            transition={{
              duration: 0.2,
            }}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#c8cccc] bg-white shadow-2xl shadow-[#203232]/20"
          >
            <div className="flex items-start justify-between border-b border-[#c8cccc] p-5 sm:p-6">
              <div>
                <h2
                  id={titleId}
                  className="text-xl font-bold text-[#203232]"
                >
                  {title}
                </h2>

                {description && (
                  <p
                    id={descriptionId}
                    className="mt-1 text-sm text-[#909999]"
                  >
                    {description}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-lg p-2 text-[#586666] transition hover:bg-[#f5f7f7] hover:text-[#203232] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#203232]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
