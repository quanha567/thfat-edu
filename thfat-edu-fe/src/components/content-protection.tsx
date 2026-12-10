"use client";

import { isBlockedShortcut, isDevToolsOpen, isEditableTarget } from "@/lib/content-protection";
import { useEffect, useState } from "react";

const PROTECTED_CLASS = "content-protected";
const EDITABLE_ALLOWED_KEYS = new Set(["c", "x", "a"]);

function isPrintableCertificateShown(): boolean {
  return document.getElementById("certificate-print-area") !== null;
}

export function ContentProtection() {
  const [devToolsOpen, setDevToolsOpen] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV === "development") return;

    document.body.classList.add(PROTECTED_CLASS);

    function blockIfNotEditable(event: Event) {
      if (isEditableTarget(event.target)) return;

      event.preventDefault();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (!isBlockedShortcut(event)) return;

      const key = event.key.toLowerCase();

      if (key === "p" && isPrintableCertificateShown()) return;

      const isEditingShortcut =
        isEditableTarget(event.target) && !event.shiftKey && EDITABLE_ALLOWED_KEYS.has(key);

      if (isEditingShortcut) return;

      event.preventDefault();
    }

    function checkDevTools() {
      setDevToolsOpen(isDevToolsOpen(window));
    }

    // Mobile has no DevTools, and its window gaps (browser chrome) would false-positive.
    const isDesktop = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    document.addEventListener("contextmenu", blockIfNotEditable);
    document.addEventListener("copy", blockIfNotEditable);
    document.addEventListener("cut", blockIfNotEditable);
    document.addEventListener("dragstart", blockIfNotEditable);
    document.addEventListener("keydown", handleKeyDown);

    if (isDesktop) {
      checkDevTools();
      window.addEventListener("resize", checkDevTools);
    }

    return () => {
      document.body.classList.remove(PROTECTED_CLASS);
      document.removeEventListener("contextmenu", blockIfNotEditable);
      document.removeEventListener("copy", blockIfNotEditable);
      document.removeEventListener("cut", blockIfNotEditable);
      document.removeEventListener("dragstart", blockIfNotEditable);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", checkDevTools);
    };
  }, []);

  if (!devToolsOpen) return null;

  return (
    <div
      role="alert"
      className="bg-background fixed inset-0 z-[1000] flex items-center justify-center p-6 text-center"
    >
      <p className="text-h3 text-foreground max-w-md">
        Vui lòng đóng công cụ nhà phát triển để tiếp tục.
      </p>
    </div>
  );
}
