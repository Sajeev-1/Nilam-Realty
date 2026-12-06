"use client";

/**
 * Browser-side helpers for direct-to-R2 uploads via presigned URLs.
 * No credentials here — the server generates the key and the signed URL.
 */

export type PresignedUpload = {
  uploadUrl: string;
  key: string;
  publicUrl: string;
};

export async function presignUpload(params: {
  fileName: string;
  contentType: string;
  size: number;
  uploadType: "property-image" | "featured-payment-screenshot";
  propertyId?: string;
  requestId?: string;
}): Promise<PresignedUpload> {
  const res = await fetch("/api/r2/presign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.uploadUrl) {
    throw new Error(json?.error ?? "Could not prepare the upload.");
  }
  return json as PresignedUpload;
}

export async function putToR2(uploadUrl: string, file: File): Promise<void> {
  const res = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  if (!res.ok) {
    throw new Error(
      "Upload failed. Please check your connection and try again."
    );
  }
}

/** Presign + upload one file; returns the stored key and public URL. */
export async function uploadFileToR2(
  file: File,
  target:
    | { uploadType: "property-image"; propertyId: string }
    | { uploadType: "featured-payment-screenshot"; requestId: string }
): Promise<{ key: string; publicUrl: string }> {
  const presigned = await presignUpload({
    fileName: file.name,
    contentType: file.type,
    size: file.size,
    ...target,
  });
  await putToR2(presigned.uploadUrl, file);
  return { key: presigned.key, publicUrl: presigned.publicUrl };
}
