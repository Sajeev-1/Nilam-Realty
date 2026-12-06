import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { r2Bucket, r2Client, r2PublicUrl } from "@/lib/r2/client";
import {
  createFeaturedPaymentScreenshotKey,
  createPropertyImageKey,
} from "@/lib/r2/keys";
import {
  MAX_IMAGES_PER_PROPERTY,
  validateUpload,
} from "@/lib/r2/validation";

const bodySchema = z.object({
  fileName: z.string().min(1).max(255),
  contentType: z.string().min(1),
  size: z.number().positive(),
  uploadType: z.enum(["property-image", "featured-payment-screenshot"]),
  propertyId: z.string().uuid().optional(),
  requestId: z.string().uuid().optional(),
});

/**
 * POST /api/r2/presign
 *
 * Returns a presigned PUT URL for a direct browser upload to Cloudflare R2.
 * - Requires an authenticated Supabase user.
 * - Validates content type and size limits.
 * - Verifies the caller owns the target property / featured request
 *   (or is an admin).
 * - Object keys are generated server-side only.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  let body: z.infer<typeof bodySchema>;
  try {
    body = bodySchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const validationError = validateUpload({
    contentType: body.contentType,
    size: body.size,
    uploadType: body.uploadType,
  });
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  const isAdmin = profile?.role === "admin";

  let key: string;

  if (body.uploadType === "property-image") {
    if (!body.propertyId) {
      return NextResponse.json({ error: "propertyId is required." }, { status: 400 });
    }

    // RLS already scopes this select to rows the caller may read.
    const { data: property } = await supabase
      .from("properties")
      .select("id, owner_id")
      .eq("id", body.propertyId)
      .maybeSingle();

    if (!property || (!isAdmin && property.owner_id !== user.id)) {
      return NextResponse.json(
        { error: "Property not found or not yours." },
        { status: 403 }
      );
    }

    const { count } = await supabase
      .from("property_images")
      .select("id", { count: "exact", head: true })
      .eq("property_id", body.propertyId);
    if ((count ?? 0) >= MAX_IMAGES_PER_PROPERTY) {
      return NextResponse.json(
        { error: `A listing can have up to ${MAX_IMAGES_PER_PROPERTY} photos.` },
        { status: 400 }
      );
    }

    key = createPropertyImageKey({
      userId: user.id,
      propertyId: body.propertyId,
      fileName: body.fileName,
    });
  } else {
    if (!body.requestId) {
      return NextResponse.json({ error: "requestId is required." }, { status: 400 });
    }

    const { data: featuredRequest } = await supabase
      .from("featured_listing_requests")
      .select("id, owner_id")
      .eq("id", body.requestId)
      .maybeSingle();

    if (!featuredRequest || (!isAdmin && featuredRequest.owner_id !== user.id)) {
      return NextResponse.json(
        { error: "Featured request not found or not yours." },
        { status: 403 }
      );
    }

    key = createFeaturedPaymentScreenshotKey({
      userId: user.id,
      requestId: body.requestId,
      fileName: body.fileName,
    });
  }

  try {
    const uploadUrl = await getSignedUrl(
      r2Client(),
      new PutObjectCommand({
        Bucket: r2Bucket(),
        Key: key,
        ContentType: body.contentType,
        ContentLength: body.size,
      }),
      { expiresIn: 60 * 5 }
    );

    return NextResponse.json({
      uploadUrl,
      key,
      publicUrl: r2PublicUrl(key),
    });
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("R2 presign failed:", error);
    }
    return NextResponse.json(
      { error: "Image upload is not available right now." },
      { status: 500 }
    );
  }
}
