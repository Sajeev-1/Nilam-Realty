import { NextResponse } from "next/server";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { r2Bucket, r2Client } from "@/lib/r2/client";

const bodySchema = z.object({
  imageId: z.string().uuid(),
});

/**
 * POST /api/r2/delete
 *
 * Deletes a property image: the R2 object and its metadata row.
 * Allowed for the owning user or an admin (enforced by checking the
 * metadata row, which RLS already scopes to the caller).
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

  // RLS: owners only see their own image rows; admins see all.
  const { data: image } = await supabase
    .from("property_images")
    .select("id, r2_key, owner_id")
    .eq("id", body.imageId)
    .maybeSingle();

  if (!image) {
    return NextResponse.json(
      { error: "Image not found or not yours." },
      { status: 403 }
    );
  }

  // Delete metadata first (authorization is enforced by RLS on delete too).
  const { error: dbError } = await supabase
    .from("property_images")
    .delete()
    .eq("id", body.imageId);

  if (dbError) {
    return NextResponse.json(
      { error: "Could not delete the image record." },
      { status: 500 }
    );
  }

  try {
    await r2Client().send(
      new DeleteObjectCommand({ Bucket: r2Bucket(), Key: image.r2_key })
    );
  } catch (error) {
    // Metadata is gone; log the orphaned object for later cleanup.
    if (process.env.NODE_ENV === "development") {
      console.error("R2 object delete failed:", image.r2_key, error);
    }
  }

  return NextResponse.json({ ok: true });
}
