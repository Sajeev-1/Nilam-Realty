"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  CloudUpload,
  FileCheck2,
  Image as ImageIcon,
  Info,
  Loader2,
  Lock,
  MapPin,
  Ruler,
  Save,
  SendHorizonal,
  Building2,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  AMENITY_OPTIONS,
  DISTRICTS,
  PROPERTY_PURPOSES,
  PROPERTY_TYPES,
  featuredWhatsAppMessage,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { uploadFileToR2 } from "@/lib/r2/upload-client";
import { toDbPropertyType, toDbPurpose } from "@/lib/db/mappers";
import { formatPriceCompact } from "@/lib/format";
import { featuredPaymentReference, propertySlug } from "@/lib/slug";
import {
  propertySchema,
  type PropertyFormInput,
  type PropertyFormOutput,
} from "@/lib/validations/property";
import type { DbPropertyStatus } from "@/types/supabase";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Modal } from "@/components/ui/Modal";
import { PropertyLocationPicker } from "@/components/ui/PropertyLocationPicker";
import { FeaturedListingCard } from "@/components/featured/FeaturedListingCard";
import { FeaturedWhatsAppCTA } from "@/components/featured/FeaturedWhatsAppCTA";

const LEGAL_OPTIONS = [
  "Deed available",
  "Survey plan available",
  "Clear title",
  "Building approval",
  "COC available",
  "Bank loan eligible",
] as const;

const MAX_PHOTOS = 15;

/** Locally previewed photo awaiting upload on submit. */
type PhotoPreview = {
  id: string;
  url: string;
  name: string;
  file: File;
};

function FormSection({
  step,
  icon: Icon,
  title,
  description,
  children,
}: {
  step: string;
  icon: React.ElementType;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8"
    >
      <div className="mb-6 flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
          <Icon className="size-5" aria-hidden />
        </span>
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-gold-600 uppercase">
            {step}
          </p>
          <h2 className="mt-0.5 text-lg font-semibold text-navy-900">{title}</h2>
          {description && (
            <p className="mt-1 text-sm text-slate-500">{description}</p>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

function CheckboxPill({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-all select-none",
        checked
          ? "border-navy-600 bg-navy-50 text-navy-800"
          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-4 accent-navy-700"
      />
      {label}
    </label>
  );
}

/** Map ticked legal document labels to the legal_checklist JSON shape. */
function legalChecklistFrom(legal: string[], roadAccess: boolean) {
  return {
    deedAvailable: legal.includes("Deed available"),
    surveyPlanAvailable: legal.includes("Survey plan available"),
    clearTitle: legal.includes("Clear title"),
    buildingApproval: legal.includes("Building approval"),
    cocAvailable: legal.includes("COC available"),
    bankLoanEligible: legal.includes("Bank loan eligible"),
    roadAccess,
    electricity: false,
    water: false,
  };
}

/** An already-uploaded photo shown when editing an existing listing. */
export type ExistingPhoto = { id: string; url: string; name: string };

/** Pre-filled data for editing an existing listing instead of creating one. */
export type PropertyEditData = {
  propertyId: string;
  ownerId: string;
  redirectTo: string;
  initialValues: PropertyFormInput;
  initialAmenities: string[];
  initialLegal: string[];
  initialNegotiable: boolean;
  initialPhotos: ExistingPhoto[];
  initialMapLat: number | null;
  initialMapLng: number | null;
};

type PropertyFormProps = {
  /** "owner" submits for review; "admin" publishes an internal listing directly. */
  variant?: "owner" | "admin";
  /** When set, the form edits this existing listing instead of creating one. */
  editing?: PropertyEditData;
};

export function PropertyForm({ variant = "owner", editing }: PropertyFormProps) {
  const router = useRouter();
  const isAdmin = variant === "admin";
  const isEditing = Boolean(editing);
  // Admins skip the owner-only Contact Preference step
  const step = (n: number) => `Step ${n} of ${isAdmin ? 7 : 8}`;
  const [amenities, setAmenities] = useState<string[]>(
    editing?.initialAmenities ?? ["Electricity", "Water"]
  );
  const [legal, setLegal] = useState<string[]>(editing?.initialLegal ?? []);
  const [negotiable, setNegotiable] = useState(editing?.initialNegotiable ?? false);
  const [mapPin, setMapPin] = useState<{ lat: number; lng: number } | null>(
    editing?.initialMapLat != null && editing?.initialMapLng != null
      ? { lat: editing.initialMapLat, lng: editing.initialMapLng }
      : null
  );
  const [contactBefore, setContactBefore] = useState(true);
  const [hideContact, setHideContact] = useState(true);
  const [allowManage, setAllowManage] = useState(true);
  const [busy, setBusy] = useState<"submit" | "draft" | null>(null);
  const [uploadProgress, setUploadProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);
  const [successOpen, setSuccessOpen] = useState(false);
  const [failedUploads, setFailedUploads] = useState(0);
  const [photos, setPhotos] = useState<PhotoPreview[]>([]);
  const [existingPhotos, setExistingPhotos] = useState<ExistingPhoto[]>(
    editing?.initialPhotos ?? []
  );
  const [removingPhotoId, setRemovingPhotoId] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [featuredEnabled, setFeaturedEnabled] = useState(false);
  // Payment reference stored on the featured request when the boost is chosen
  const [featuredReference] = useState(() => featuredPaymentReference());

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PropertyFormInput, unknown, PropertyFormOutput>({
    resolver: zodResolver(propertySchema),
    defaultValues: editing?.initialValues ?? { purpose: "Sale", landUnit: "Perches" },
  });

  // Release object URLs for any remaining previews when the form unmounts
  const photosRef = useRef(photos);
  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);
  useEffect(() => {
    const ref = photosRef;
    return () => ref.current.forEach((p) => URL.revokeObjectURL(p.url));
  }, []);

  const toggle = (list: string[], set: (v: string[]) => void, value: string) =>
    set(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const addPhotos = (files: FileList | File[]) => {
    const images = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (images.length === 0) {
      toast.error("Only image files (JPG, PNG, or WebP) can be added.");
      return;
    }
    const room = MAX_PHOTOS - (photos.length + existingPhotos.length);
    if (room <= 0) {
      toast.error(`You can add up to ${MAX_PHOTOS} photos.`);
      return;
    }
    const accepted = images.slice(0, room).map((file) => ({
      id: crypto.randomUUID(),
      url: URL.createObjectURL(file),
      name: file.name,
      file,
    }));
    setPhotos([...photos, ...accepted]);
    if (images.length > room) {
      toast.warning(`Only the first ${room} were added — ${MAX_PHOTOS} photo limit.`);
    }
  };

  const removePhoto = (id: string) => {
    const photo = photos.find((p) => p.id === id);
    if (photo) URL.revokeObjectURL(photo.url);
    setPhotos(photos.filter((p) => p.id !== id));
  };

  /** Delete an already-uploaded photo: removes the R2 object + DB row. */
  const removeExistingPhoto = async (imageId: string) => {
    setRemovingPhotoId(imageId);
    try {
      const res = await fetch("/api/r2/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageId }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error ?? "Could not remove the photo.");
      setExistingPhotos((prev) => prev.filter((p) => p.id !== imageId));
      toast.success("Photo removed.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not remove the photo."
      );
    } finally {
      setRemovingPhotoId(null);
    }
  };

  /**
   * Create the listing in Supabase, upload photos to R2, and (optionally)
   * open a Featured Listing request.
   */
  const saveListing = async (
    values: PropertyFormOutput,
    mode: "submit" | "draft"
  ) => {
    setBusy(mode);
    setFailedUploads(0);
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setBusy(null);
      toast.error("Your session has expired. Please sign in again.");
      router.push("/login?redirect=/owner/properties/new");
      return;
    }

    const status: DbPropertyStatus =
      mode === "draft" ? "draft" : isAdmin ? "published" : "pending_review";

    const priceLabel =
      values.purpose === "Rent"
        ? `${formatPriceCompact(values.price)} / month`
        : formatPriceCompact(values.price);

    const wantsFeatured = featuredEnabled && mode === "submit";

    const { data: property, error: insertError } = await supabase
      .from("properties")
      .insert({
        owner_id: user.id,
        title: values.title,
        slug: propertySlug(values.title),
        type: toDbPropertyType(values.type),
        purpose: toDbPurpose(values.purpose),
        price: values.price,
        price_label: negotiable ? `${priceLabel} (negotiable)` : priceLabel,
        district: values.district,
        city: values.city,
        address_summary: values.landmark || `${values.city}, ${values.district}`,
        private_address: values.addressLine || null,
        map_lat: mapPin?.lat ?? null,
        map_lng: mapPin?.lng ?? null,
        land_size: values.landSize ?? null,
        land_unit: values.landUnit,
        bedrooms: values.bedrooms ?? null,
        bathrooms: values.bathrooms ?? null,
        floors: values.floors ?? null,
        parking: values.parking ?? null,
        road_access: values.roadAccessType || null,
        road_width: values.roadWidth != null ? `${values.roadWidth} ft` : null,
        description: values.shortDescription,
        short_description: values.shortDescription.slice(0, 160),
        amenities,
        features: legal,
        legal_checklist: legalChecklistFrom(legal, Boolean(values.roadAccessType)),
        nearby_places: values.landmark
          ? [{ name: values.landmark, distance: "" }]
          : [],
        status,
        ...(isAdmin && mode === "submit"
          ? { is_verified: true, published_at: new Date().toISOString() }
          : {}),
      })
      .select("id, slug")
      .single();

    if (insertError || !property) {
      setBusy(null);
      if (process.env.NODE_ENV === "development") {
        console.error("Property insert failed:", insertError);
      }
      toast.error("Could not save the listing.", {
        description: "Please try again in a moment.",
      });
      return;
    }

    // Upload photos directly to R2 and record metadata rows.
    let failed = 0;
    if (photos.length > 0) {
      setUploadProgress({ done: 0, total: photos.length });
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        try {
          const { key, publicUrl } = await uploadFileToR2(photo.file, {
            uploadType: "property-image",
            propertyId: property.id,
          });
          const { error: imageError } = await supabase
            .from("property_images")
            .insert({
              property_id: property.id,
              owner_id: user.id,
              r2_key: key,
              public_url: publicUrl,
              file_name: photo.name,
              content_type: photo.file.type,
              size_bytes: photo.file.size,
              sort_order: i,
              is_primary: i === 0,
              uploaded_by: user.id,
            });
          if (imageError) throw imageError;
        } catch (error) {
          failed += 1;
          if (process.env.NODE_ENV === "development") {
            console.error("Photo upload failed:", photo.name, error);
          }
        }
        setUploadProgress({ done: i + 1, total: photos.length });
      }
      setUploadProgress(null);
    }
    setFailedUploads(failed);

    // Open the Featured Listing request (payment pending) when chosen.
    if (wantsFeatured) {
      const { error: featuredError } = await supabase
        .from("featured_listing_requests")
        .insert({
          property_id: property.id,
          owner_id: user.id,
          amount: 1000,
          currency: "LKR",
          status: "payment_pending",
          payment_reference: featuredReference,
        });
      if (!featuredError) {
        await supabase
          .from("properties")
          .update({
            featured_status: "payment_pending",
            featured_requested_at: new Date().toISOString(),
          })
          .eq("id", property.id);
      } else {
        toast.error("Could not open the Featured Listing request.", {
          description: "You can request it again from My Listings.",
        });
      }
    }

    setBusy(null);

    if (failed > 0) {
      toast.warning(
        `${failed} photo${failed > 1 ? "s" : ""} failed to upload.`,
        { description: "The listing was saved — you can retry the photos later." }
      );
    }

    if (mode === "draft") {
      toast.success("Draft saved.", {
        description: "You can continue editing from My Listings anytime.",
      });
      router.push(isAdmin ? "/admin/properties" : "/owner/properties");
      router.refresh();
      return;
    }

    setSuccessOpen(true);
  };

  /** Update an existing listing's content fields and upload any new photos. */
  const savePropertyEdit = async (values: PropertyFormOutput) => {
    if (!editing) return;
    setBusy("submit");
    setFailedUploads(0);
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setBusy(null);
      toast.error("Your session has expired. Please sign in again.");
      router.push(`/login?redirect=/admin/properties/${editing.propertyId}/edit`);
      return;
    }

    const priceLabel =
      values.purpose === "Rent"
        ? `${formatPriceCompact(values.price)} / month`
        : formatPriceCompact(values.price);

    const { error: updateError } = await supabase
      .from("properties")
      .update({
        title: values.title,
        type: toDbPropertyType(values.type),
        purpose: toDbPurpose(values.purpose),
        price: values.price,
        price_label: negotiable ? `${priceLabel} (negotiable)` : priceLabel,
        district: values.district,
        city: values.city,
        address_summary: values.landmark || `${values.city}, ${values.district}`,
        private_address: values.addressLine || null,
        map_lat: mapPin?.lat ?? null,
        map_lng: mapPin?.lng ?? null,
        land_size: values.landSize ?? null,
        land_unit: values.landUnit,
        bedrooms: values.bedrooms ?? null,
        bathrooms: values.bathrooms ?? null,
        floors: values.floors ?? null,
        parking: values.parking ?? null,
        road_access: values.roadAccessType || null,
        road_width: values.roadWidth != null ? `${values.roadWidth} ft` : null,
        description: values.shortDescription,
        short_description: values.shortDescription.slice(0, 160),
        amenities,
        features: legal,
        legal_checklist: legalChecklistFrom(legal, Boolean(values.roadAccessType)),
        nearby_places: values.landmark
          ? [{ name: values.landmark, distance: "" }]
          : [],
      })
      .eq("id", editing.propertyId);

    if (updateError) {
      setBusy(null);
      if (process.env.NODE_ENV === "development") {
        console.error("Property update failed:", updateError);
      }
      toast.error("Could not save changes.", {
        description: "Please try again in a moment.",
      });
      return;
    }

    // Upload any newly added photos, appended after the existing ones.
    let failed = 0;
    if (photos.length > 0) {
      setUploadProgress({ done: 0, total: photos.length });
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        try {
          const { key, publicUrl } = await uploadFileToR2(photo.file, {
            uploadType: "property-image",
            propertyId: editing.propertyId,
          });
          const { error: imageError } = await supabase
            .from("property_images")
            .insert({
              property_id: editing.propertyId,
              owner_id: editing.ownerId,
              r2_key: key,
              public_url: publicUrl,
              file_name: photo.name,
              content_type: photo.file.type,
              size_bytes: photo.file.size,
              sort_order: existingPhotos.length + i,
              is_primary: existingPhotos.length === 0 && i === 0,
              uploaded_by: user.id,
            });
          if (imageError) throw imageError;
        } catch (error) {
          failed += 1;
          if (process.env.NODE_ENV === "development") {
            console.error("Photo upload failed:", photo.name, error);
          }
        }
        setUploadProgress({ done: i + 1, total: photos.length });
      }
      setUploadProgress(null);
    }
    setFailedUploads(failed);
    setBusy(null);

    if (failed > 0) {
      toast.warning(`${failed} photo${failed > 1 ? "s" : ""} failed to upload.`, {
        description: "Your other changes were saved — you can retry the photos here.",
      });
    }

    toast.success("Listing updated.");
    router.push(editing.redirectTo);
    router.refresh();
  };

  const onSubmit = handleSubmit((values) =>
    isEditing ? savePropertyEdit(values) : saveListing(values, "submit")
  );
  const onDraft = handleSubmit((values) => saveListing(values, "draft"));

  const submitting = busy === "submit";
  const savingDraft = busy === "draft";

  return (
    <>
      <form onSubmit={onSubmit} noValidate className="space-y-6 pb-28">
        <FormSection
          step={step(1)}
          icon={Building2}
          title="Basic Details"
          description="Give buyers a clear first impression of your property."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input
                label="Property Title"
                placeholder="e.g. Prime Residential Land in Malabe"
                required
                error={errors.title?.message}
                {...register("title")}
              />
            </div>
            <Select
              label="Property Type"
              required
              defaultValue=""
              error={errors.type?.message}
              {...register("type")}
            >
              <option value="" disabled>
                Select a type
              </option>
              {PROPERTY_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
            <Select
              label="Purpose"
              required
              error={errors.purpose?.message}
              {...register("purpose")}
            >
              {PROPERTY_PURPOSES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </Select>
            <Input
              label="Price (LKR)"
              type="number"
              inputMode="numeric"
              placeholder="e.g. 18500000"
              required
              hint="Enter the full amount in rupees, e.g. 18,500,000"
              error={errors.price?.message}
              {...register("price")}
            />
            <div className="flex items-end pb-1">
              <CheckboxPill
                label="Price is negotiable"
                checked={negotiable}
                onChange={setNegotiable}
              />
            </div>
            <div className="sm:col-span-2">
              <Textarea
                label="Short Description"
                placeholder="Describe the property, its surroundings, and what makes it special…"
                rows={4}
                required
                error={errors.shortDescription?.message}
                {...register("shortDescription")}
              />
            </div>
          </div>
        </FormSection>

        <FormSection
          step={step(2)}
          icon={MapPin}
          title="Location"
          description="Buyers only see an area summary — your exact address stays private."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="District"
              required
              defaultValue=""
              error={errors.district?.message}
              {...register("district")}
            >
              <option value="" disabled>
                Select district
              </option>
              {DISTRICTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </Select>
            <Input
              label="City / Town"
              placeholder="e.g. Malabe"
              required
              error={errors.city?.message}
              {...register("city")}
            />
            <div className="sm:col-span-2">
              <Input
                label="Address Line"
                placeholder="Street address (kept private, admin use only)"
                hint="Never shown publicly — used by our team for verification and viewings."
                error={errors.addressLine?.message}
                {...register("addressLine")}
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                label="Nearby Landmark"
                placeholder="e.g. 500m from SLIIT Campus"
                error={errors.landmark?.message}
                {...register("landmark")}
              />
            </div>
            <div className="sm:col-span-2">
              <p className="mb-1.5 text-sm font-medium text-slate-700">
                Pin the general area
              </p>
              <PropertyLocationPicker
                value={mapPin}
                onChange={setMapPin}
                className="min-h-56"
              />
              <p className="mt-1.5 text-xs text-slate-500">
                {mapPin
                  ? `Pinned at ${mapPin.lat.toFixed(5)}, ${mapPin.lng.toFixed(5)} — drag the pin or click elsewhere to adjust.`
                  : "Click anywhere on the map to drop a pin on your property's general area."}
              </p>
            </div>
          </div>
        </FormSection>

        <FormSection
          step={step(3)}
          icon={Ruler}
          title="Property Specifications"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              label="Land Size"
              type="number"
              inputMode="decimal"
              placeholder="e.g. 12.5"
              error={errors.landSize?.message}
              {...register("landSize")}
            />
            <Select label="Unit" {...register("landUnit")}>
              <option>Perches</option>
              <option>Acres</option>
            </Select>
            <Input
              label="Bedrooms"
              type="number"
              inputMode="numeric"
              placeholder="0"
              error={errors.bedrooms?.message}
              {...register("bedrooms")}
            />
            <Input
              label="Bathrooms"
              type="number"
              inputMode="numeric"
              placeholder="0"
              error={errors.bathrooms?.message}
              {...register("bathrooms")}
            />
            <Input
              label="Floors"
              type="number"
              inputMode="numeric"
              placeholder="0"
              error={errors.floors?.message}
              {...register("floors")}
            />
            <Input
              label="Parking Spaces"
              type="number"
              inputMode="numeric"
              placeholder="0"
              error={errors.parking?.message}
              {...register("parking")}
            />
            <Input
              label="Road Width (ft)"
              type="number"
              inputMode="numeric"
              placeholder="e.g. 20"
              error={errors.roadWidth?.message}
              {...register("roadWidth")}
            />
            <Select
              label="Road Access Type"
              defaultValue=""
              {...register("roadAccessType")}
            >
              <option value="" disabled>
                Select
              </option>
              <option>Paved / tarred road</option>
              <option>Concrete road</option>
              <option>Gravel road</option>
              <option>Private lane</option>
            </Select>
          </div>
        </FormSection>

        <FormSection
          step={step(4)}
          icon={CheckCircle2}
          title="Utilities & Amenities"
          description="Tick everything available at the property."
        >
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {AMENITY_OPTIONS.map((a) => (
              <CheckboxPill
                key={a}
                label={a}
                checked={amenities.includes(a)}
                onChange={() => toggle(amenities, setAmenities, a)}
              />
            ))}
          </div>
        </FormSection>

        <FormSection
          step={step(5)}
          icon={FileCheck2}
          title="Legal Documents"
          description="Verified documents build buyer trust and speed up approval."
        >
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {LEGAL_OPTIONS.map((l) => (
              <CheckboxPill
                key={l}
                label={l}
                checked={legal.includes(l)}
                onChange={() => toggle(legal, setLegal, l)}
              />
            ))}
          </div>
        </FormSection>

        <FormSection
          step={step(6)}
          icon={ImageIcon}
          title="Photos & Media"
          description="Listings with bright, clear photos receive up to 3× more inquiries."
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            aria-label="Select property photos"
            onChange={(e) => {
              if (e.target.files) addPhotos(e.target.files);
              e.target.value = "";
            }}
          />
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              addPhotos(e.dataTransfer.files);
            }}
            className={cn(
              "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors",
              dragActive
                ? "border-navy-500 bg-navy-50"
                : "border-slate-300 bg-sand-50/60 hover:border-navy-300"
            )}
          >
            <CloudUpload className="size-10 text-navy-400" aria-hidden />
            <p className="mt-3 text-sm font-semibold text-navy-900">
              Drag and drop photos here
            </p>
            <p className="mt-1 text-xs text-slate-500">
              JPG, PNG, or WebP, up to {MAX_PHOTOS} photos ·{" "}
              {existingPhotos.length + photos.length}/{MAX_PHOTOS} added
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => fileInputRef.current?.click()}
            >
              <ImageIcon aria-hidden />
              Upload Images
            </Button>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
            {existingPhotos.map((photo, i) => (
              <div
                key={photo.id}
                className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- remote R2-hosted photo */}
                <img
                  src={photo.url}
                  alt={photo.name}
                  className="size-full object-cover"
                />
                {i === 0 && (
                  <span className="absolute bottom-1.5 left-1.5 rounded-md bg-navy-950/75 px-1.5 py-0.5 text-[10px] font-bold text-gold-300">
                    Cover
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removeExistingPhoto(photo.id)}
                  disabled={removingPhotoId === photo.id}
                  aria-label={`Remove ${photo.name}`}
                  className="absolute top-1.5 right-1.5 flex size-6 cursor-pointer items-center justify-center rounded-full bg-navy-950/70 text-white transition-colors hover:bg-rose-600 disabled:cursor-wait disabled:opacity-70"
                >
                  {removingPhotoId === photo.id ? (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden />
                  ) : (
                    <X className="size-3.5" aria-hidden />
                  )}
                </button>
              </div>
            ))}
            {photos.map((photo, i) => (
              <div
                key={photo.id}
                className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview before upload */}
                <img
                  src={photo.url}
                  alt={photo.name}
                  className="size-full object-cover"
                />
                {existingPhotos.length === 0 && i === 0 && (
                  <span className="absolute bottom-1.5 left-1.5 rounded-md bg-navy-950/75 px-1.5 py-0.5 text-[10px] font-bold text-gold-300">
                    Cover
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removePhoto(photo.id)}
                  aria-label={`Remove ${photo.name}`}
                  className="absolute top-1.5 right-1.5 flex size-6 cursor-pointer items-center justify-center rounded-full bg-navy-950/70 text-white transition-colors hover:bg-rose-600"
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              </div>
            ))}
            {Array.from({
              length: Math.max(0, 5 - existingPhotos.length - photos.length),
            }).map((_, i) => (
              <div
                key={i}
                className="flex aspect-square items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-300"
              >
                <ImageIcon className="size-6" aria-hidden />
              </div>
            ))}
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
            <Info className="size-3.5" aria-hidden />
            Photos upload securely when you submit. The first photo becomes the
            cover image.
          </p>
        </FormSection>

        <FormSection
          step={step(7)}
          icon={UserRound}
          title={isAdmin ? "Internal Notes" : "Note to Nilam Realty Admin"}
          description={
            isAdmin
              ? "Notes for the Nilam Realty team — never shown to buyers."
              : "Anything our review team should know before publishing."
          }
        >
          <Textarea
            aria-label={isAdmin ? "Internal notes" : "Owner note to admin"}
            placeholder={
              isAdmin
                ? "e.g. Company-managed property. Keys are held at the head office."
                : "e.g. Please call me before scheduling any viewings. The caretaker holds the keys."
            }
            rows={4}
            error={errors.ownerNote?.message}
            {...register("ownerNote")}
          />
        </FormSection>

        {!isAdmin && (
          <FormSection
            step={step(8)}
            icon={Lock}
            title="Contact Preference"
            description="How Nilam Realty Holdings should handle buyer communication."
          >
            <div className="space-y-2.5">
              <CheckboxPill
                label="Contact me before publishing"
                checked={contactBefore}
                onChange={setContactBefore}
              />
              <div>
                <CheckboxPill
                  label="Hide my personal contact from the public listing (recommended)"
                  checked={hideContact}
                  onChange={setHideContact}
                />
                {hideContact && (
                  <p className="mt-1.5 ml-1 flex items-center gap-1.5 text-xs text-emerald-700">
                    <CheckCircle2 className="size-3.5" aria-hidden />
                    Great choice — buyers will only see Nilam Realty Holdings contact details.
                  </p>
                )}
              </div>
              <CheckboxPill
                label="Allow Nilam Realty Holdings to manage buyer inquiries"
                checked={allowManage}
                onChange={setAllowManage}
              />
            </div>
          </FormSection>
        )}

        {/* Optional Featured Listing boost — not shown while editing an
            existing listing; featuring is managed from the listings table. */}
        {!isEditing && (
          <section
            aria-label="Boost your property visibility"
            className="space-y-4"
          >
            <div className="flex items-start gap-4">
              <div>
                <p className="text-xs font-bold tracking-[0.18em] text-gold-600 uppercase">
                  Optional Boost
                </p>
                <h2 className="mt-0.5 text-lg font-semibold text-navy-900">
                  Boost Your Property Visibility
                </h2>
              </div>
            </div>
            <FeaturedListingCard
              enabled={featuredEnabled}
              onChange={setFeaturedEnabled}
              reference={featuredReference}
            />
          </section>
        )}

        {/* Sticky submit bar */}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:left-72">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-10">
            <p className="hidden text-xs text-slate-500 sm:block">
              {isEditing
                ? "Changes are saved immediately — no re-review required."
                : isAdmin
                  ? "Internal listings are published directly by the admin team."
                  : "Submissions are reviewed by our team before going live."}
            </p>
            <div className="flex w-full gap-2.5 sm:w-auto">
              {!isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onDraft}
                  disabled={busy !== null}
                  className="flex-1 sm:flex-none"
                >
                  {savingDraft ? (
                    <Loader2 className="animate-spin" aria-hidden />
                  ) : (
                    <Save aria-hidden />
                  )}
                  Save Draft
                </Button>
              )}
              <Button
                type="submit"
                variant="gold"
                disabled={busy !== null}
                className="flex-1 sm:flex-none"
              >
                {submitting ? (
                  <>
                    <Loader2 className="animate-spin" aria-hidden />
                    {uploadProgress
                      ? `Uploading ${Math.min(
                          uploadProgress.done + 1,
                          uploadProgress.total
                        )} of ${uploadProgress.total}…`
                      : isEditing
                        ? "Saving…"
                        : isAdmin
                          ? "Publishing…"
                          : "Submitting…"}
                  </>
                ) : isEditing ? (
                  <>
                    <Save aria-hidden />
                    Save Changes
                  </>
                ) : (
                  <>
                    <SendHorizonal aria-hidden />
                    {isAdmin ? "Publish Listing" : "Submit for Review"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </form>

      <Modal
        open={successOpen}
        onClose={() => setSuccessOpen(false)}
        title={isAdmin ? "Listing Published" : "Property Submitted"}
      >
        <div className="text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="size-8" aria-hidden />
          </span>
          <p className="mt-4 text-base font-semibold text-navy-900">
            {isAdmin
              ? "Internal listing published."
              : featuredEnabled
                ? "Your property has been submitted for review, and your Featured Listing request is open."
                : "Your property has been submitted for review."}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {isAdmin
              ? "The listing is now live as a company-managed property and appears under All Listings."
              : "Nilam Realty Holdings will review and publish it after verification. We usually complete reviews within 2 working days."}
          </p>
          {failedUploads > 0 && (
            <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-sm font-medium text-amber-800">
              {failedUploads} photo{failedUploads > 1 ? "s" : ""} failed to
              upload. You can retry from My Listings.
            </p>
          )}
          {featuredEnabled && !isAdmin && (
            <div className="mt-4 space-y-3 text-left">
              <p className="rounded-xl border border-gold-200 bg-gold-50 px-4 py-3 text-sm font-medium text-gold-900">
                Please deposit Rs. 1,000 and send the payment screenshot on
                WhatsApp — or upload it from My Listings — to activate your
                Featured Listing.
              </p>
              <FeaturedWhatsAppCTA
                message={featuredWhatsAppMessage(featuredReference)}
              />
            </div>
          )}
          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            <Button
              variant="outline"
              onClick={() => {
                setSuccessOpen(false);
                router.push(isAdmin ? "/admin/properties" : "/owner/properties");
                router.refresh();
              }}
            >
              {isAdmin ? "Go to All Listings" : "Go to My Listings"}
            </Button>
            <Button
              variant="gold"
              onClick={() => {
                setSuccessOpen(false);
                window.location.reload();
              }}
            >
              Add Another Property
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
