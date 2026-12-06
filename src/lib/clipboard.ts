"use client";

import { toast } from "sonner";

/** Copy text with a toast, falling back to a "copy manually" hint. */
export async function copyToClipboard(text: string, successMessage = "Copied to clipboard.") {
  try {
    if (!navigator.clipboard) throw new Error("Clipboard API unavailable");
    await navigator.clipboard.writeText(text);
    toast.success(successMessage);
  } catch {
    toast.info(`Copy manually: ${text}`);
  }
}
