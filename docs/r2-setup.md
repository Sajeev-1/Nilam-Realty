# Cloudflare R2 setup — Nilam Realty Holdings

Property photos and Featured Listing payment screenshots are stored in
Cloudflare R2. Image **metadata** lives in Supabase
(`property_images`, `featured_listing_requests`); the **files** live in R2.

## 1. Create the bucket

1. Cloudflare Dashboard → **R2 Object Storage** → **Create bucket**.
2. Name it (e.g. `nilam-realty`), default settings are fine.

## 2. Create API credentials

1. R2 → **Manage R2 API Tokens** → **Create API Token**.
2. Permissions: **Object Read & Write**, scoped to your bucket.
3. Copy the **Access Key ID** and **Secret Access Key**.

## 3. Environment variables

In `.env.local`:

```
R2_ACCOUNT_ID=<cloudflare account id>
R2_ACCESS_KEY_ID=<access key id>
R2_SECRET_ACCESS_KEY=<secret access key>
R2_BUCKET_NAME=nilam-realty
R2_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
R2_PUBLIC_BASE_URL=https://pub-xxxxxxxx.r2.dev
NEXT_PUBLIC_R2_PUBLIC_HOSTNAME=pub-xxxxxxxx.r2.dev
```

`R2_*` secrets are server-only — they are used exclusively inside
`src/lib/r2/client.ts` and the `/api/r2/*` route handlers.

## 4. Public read access

Uploads stay private (presigned PUT only), but property photos must be
publicly readable:

- **Quick start:** bucket → Settings → enable the managed **r2.dev**
  public URL. Use it as `R2_PUBLIC_BASE_URL`.
- **Production (recommended):** connect a custom domain (e.g.
  `images.nilamrealty.lk`) on the bucket, and use that as
  `R2_PUBLIC_BASE_URL` / `NEXT_PUBLIC_R2_PUBLIC_HOSTNAME`.

> Payment screenshots are also served from the public base URL. If you
> want them fully private, keep them in a second private bucket and serve
> admins presigned GET URLs instead — noted as a production hardening step.

## 5. Configure CORS

Required for direct browser uploads — see [r2-cors.md](./r2-cors.md).

## 6. Test a presigned upload

1. Sign in as an owner and create a listing with a photo on
   `/owner/properties/new`.
2. Watch the network tab: `POST /api/r2/presign` → `PUT https://…r2.cloudflarestorage.com/…`.
3. The photo should appear in the bucket under
   `properties/{userId}/{propertyId}/…` and a row should appear in
   `property_images`.

## 7. Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Browser console CORS error on PUT | Bucket CORS policy missing your origin (scheme + host + port must match exactly) |
| `403` from `/api/r2/presign` | Not signed in, or the property/request doesn't belong to you |
| `400` "Only JPG, PNG, or WebP…" | Disallowed content type or file over the size limit (8 MB photos / 5 MB screenshots) |
| Upload succeeds but image doesn't render | `R2_PUBLIC_BASE_URL` wrong, or public access/custom domain not enabled on the bucket |
| `Image upload is not available right now` | `R2_*` env vars missing/invalid on the server |
