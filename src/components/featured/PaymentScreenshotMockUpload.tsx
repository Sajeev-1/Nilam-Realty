"use client";

import { useRef, useState } from "react";
import { CheckCircle2, ImageIcon, MessageCircle, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { FEATURED_LISTING_WHATSAPP_LINK } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

type PaymentScreenshotMockUploadProps = {
  /** Prefilled WhatsApp message used by "Open WhatsApp to Send Screenshot". */
  whatsappMessage: string;
};

/**
 * UI-only payment screenshot picker. The file is previewed locally and
 * never uploaded — owners send the actual screenshot via WhatsApp.
 */
export function PaymentScreenshotMockUpload({
  whatsappMessage,
}: PaymentScreenshotMockUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<{ name: string; url: string } | null>(null);

  const selectFile = (files: FileList) => {
    const picked = Array.from(files).find((f) => f.type.startsWith("image/"));
    if (!picked) {
      toast.error("Please choose an image file (JPG or PNG).");
      return;
    }
    if (file) URL.revokeObjectURL(file.url);
    setFile({ name: picked.name, url: URL.createObjectURL(picked) });
    toast.success("Screenshot ready.", {
      description: "UI demo — the file is not uploaded. Send it on WhatsApp.",
    });
  };

  const clearFile = () => {
    if (file) URL.revokeObjectURL(file.url);
    setFile(null);
  };

  const whatsappHref = `${FEATURED_LISTING_WHATSAPP_LINK}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <div>
      <p className="text-sm font-bold text-navy-900">Payment Screenshot</p>
      <p className="mt-1 text-xs text-slate-500">
        Upload preview is UI-only. You can also send the screenshot directly
        through WhatsApp.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        aria-label="Select payment screenshot"
        onChange={(e) => {
          if (e.target.files) selectFile(e.target.files);
          e.target.value = "";
        }}
      />

      {file ? (
        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3">
          <span className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview, UI demo only */}
            <img src={file.url} alt={file.name} className="size-full object-cover" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-navy-900">{file.name}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="size-3.5" aria-hidden />
              Ready to send on WhatsApp
            </p>
          </div>
          <button
            type="button"
            onClick={clearFile}
            aria-label={`Remove ${file.name}`}
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-white hover:text-rose-600"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            selectFile(e.dataTransfer.files);
          }}
          className={cn(
            "mt-3 flex flex-col items-center rounded-2xl border-2 border-dashed px-4 py-6 text-center transition-colors",
            dragActive
              ? "border-navy-500 bg-navy-50"
              : "border-slate-300 bg-sand-50/60 hover:border-navy-300"
          )}
        >
          <ImageIcon className="size-7 text-navy-400" aria-hidden />
          <p className="mt-2 text-xs font-semibold text-navy-900">
            Drag and drop payment screenshot
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => inputRef.current?.click()}
          >
            <Upload aria-hidden />
            Select File
          </Button>
        </div>
      )}

      {file && (
        <Button href={whatsappHref} external variant="whatsapp" size="sm" className="mt-3 w-full">
          <MessageCircle aria-hidden />
          Open WhatsApp to Send Screenshot
        </Button>
      )}

      <p className="mt-2.5 text-xs text-slate-400">
        This is a UI demo. Files are not uploaded.
      </p>
    </div>
  );
}
