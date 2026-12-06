"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ImageIcon, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { uploadFileToR2 } from "@/lib/r2/upload-client";
import {
  MAX_PAYMENT_SCREENSHOT_BYTES,
  isAllowedImageType,
} from "@/lib/r2/validation";
import { Button } from "@/components/ui/Button";

type PaymentScreenshotUploadProps = {
  /** Featured listing request the screenshot belongs to. */
  requestId: string;
  propertyId: string;
  /** Called after the screenshot is stored and statuses move to payment_sent. */
  onUploaded?: () => void;
};

/**
 * Real payment-screenshot upload: presigned PUT to R2, then the featured
 * request and property move to "payment_sent" for admin verification.
 */
export function PaymentScreenshotUpload({
  requestId,
  propertyId,
  onUploaded,
}: PaymentScreenshotUploadProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<{ name: string; url: string; file: File } | null>(
    null
  );
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);

  const selectFile = (files: FileList) => {
    const picked = Array.from(files)[0];
    if (!picked || !isAllowedImageType(picked.type)) {
      toast.error("Please choose a JPG, PNG, or WebP image.");
      return;
    }
    if (picked.size > MAX_PAYMENT_SCREENSHOT_BYTES) {
      toast.error("Screenshot must be under 5 MB.");
      return;
    }
    if (file) URL.revokeObjectURL(file.url);
    setFile({ name: picked.name, url: URL.createObjectURL(picked), file: picked });
  };

  const clearFile = () => {
    if (file) URL.revokeObjectURL(file.url);
    setFile(null);
  };

  const submit = async () => {
    if (!file) return;
    setUploading(true);
    const supabase = createClient();

    try {
      const { key, publicUrl } = await uploadFileToR2(file.file, {
        uploadType: "featured-payment-screenshot",
        requestId,
      });

      const now = new Date().toISOString();
      const { error: requestError } = await supabase
        .from("featured_listing_requests")
        .update({
          payment_screenshot_r2_key: key,
          payment_screenshot_url: publicUrl,
          status: "payment_sent",
          payment_sent_at: now,
        })
        .eq("id", requestId);
      if (requestError) throw requestError;

      await supabase
        .from("properties")
        .update({ featured_status: "payment_sent" })
        .eq("id", propertyId);

      setDone(true);
      toast.success("Payment screenshot submitted.", {
        description:
          "Nilam Realty Holdings will verify your payment within 24 hours.",
      });
      onUploaded?.();
      router.refresh();
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Screenshot upload failed:", error);
      }
      toast.error("Could not upload the screenshot.", {
        description: "Please check your connection and try again.",
      });
    } finally {
      setUploading(false);
    }
  };

  if (done) {
    return (
      <p className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm font-medium text-emerald-800">
        <CheckCircle2 className="mt-0.5 size-4.5 shrink-0" aria-hidden />
        Screenshot received — our team will verify your payment within 24
        hours and activate the Featured Listing.
      </p>
    );
  }

  return (
    <div>
      <p className="text-sm font-bold text-navy-900">Payment Screenshot</p>
      <p className="mt-1 text-xs text-slate-500">
        Upload the payment confirmation screenshot. Our team verifies it
        within 24 hours.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        aria-label="Select payment screenshot"
        onChange={(e) => {
          if (e.target.files) selectFile(e.target.files);
          e.target.value = "";
        }}
      />

      {file ? (
        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-navy-200 bg-navy-50/50 p-3">
          <span className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview before upload */}
            <img src={file.url} alt={file.name} className="size-full object-cover" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-navy-900">{file.name}</p>
            <p className="mt-0.5 text-xs text-slate-500">Ready to submit</p>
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
        <Button
          type="button"
          variant="gold"
          size="sm"
          disabled={uploading}
          onClick={submit}
          className="mt-3 w-full"
        >
          {uploading ? (
            <>
              <Loader2 className="animate-spin" aria-hidden />
              Uploading…
            </>
          ) : (
            <>
              <Upload aria-hidden />
              Submit Screenshot for Verification
            </>
          )}
        </Button>
      )}
    </div>
  );
}
