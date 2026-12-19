"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { ImageUploadInput } from "@/components/shared/ImageUploadInput";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/services/api";
import type { Category, Listing, ListingCondition } from "@/types";

const listingFormSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(150),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(3000),
  categoryId: z.string().trim().min(1, "Please select a category"),
  condition: z.enum(["new", "like-new", "used", "refurbished"]),
  price: z.coerce
    .number()
    .positive("Price must be greater than 0"),
  location: z.string().trim().min(2, "Location is required").max(120),
  images: z
    .array(z.url("Each image must be a valid URL"))
    .min(1, "Add at least one valid product image")
    .max(8, "Maximum 8 images allowed"),
});

interface ListingFormProps {
  mode: "create" | "edit";
  listingId?: string;
}

const CONDITIONS: Array<{ value: ListingCondition; label: string }> = [
  { value: "new", label: "Brand New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

export function ListingForm({ mode, listingId }: ListingFormProps) {
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(mode === "edit");
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [condition, setCondition] = useState<ListingCondition>("used");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [images, setImages] = useState<string[]>([""]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    apiFetch<Category[]>("/categories")
      .then((res) => {
        if (!active) return;
        setCategories(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        // Non-blocking fallback
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (mode !== "edit" || !listingId) return;
    let active = true;

    apiFetch<Listing>(`/listings/${listingId}`, { auth: true })
      .then((res) => {
        if (!active) return;
        const item = res.data;
        if (!item) {
          toast.error("Listing not found");
          router.push("/dashboard/seller/listings");
          return;
        }
        setTitle(item.title);
        setDescription(item.description);
        setCategoryId(item.categoryId);
        setCondition(item.condition);
        setPrice(String(item.price));
        setLocation(item.location);
        setImages(item.images?.length ? item.images : [""]);
      })
      .catch((err) => {
        if (!active) return;
        toast.error(
          err instanceof Error ? err.message : "Could not load listing."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [listingId, mode, router]);

  const updateImageAt = (index: number, url: string) => {
    setImages((prev) => prev.map((img, i) => (i === index ? url : img)));
  };

  const addImageSlot = () => {
    if (images.length >= 8) return;
    setImages((prev) => [...prev, ""]);
  };

  const removeImageSlot = (index: number) => {
    setImages((prev) => (prev.length === 1 ? [""] : prev.filter((_, i) => i !== index)));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanedImages = images.map((img) => img.trim()).filter(Boolean);

    const parsed = listingFormSchema.safeParse({
      title,
      description,
      categoryId,
      condition,
      price,
      location,
      images: cleanedImages,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      toast.error("Please check the highlighted form fields.");
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      if (mode === "create") {
        await apiFetch("/listings", {
          method: "POST",
          auth: true,
          body: JSON.stringify(parsed.data),
        });
        toast.success(
          "Listing submitted! It is now pending admin approval before going live."
        );
      } else {
        await apiFetch(`/listings/${listingId}`, {
          method: "PATCH",
          auth: true,
          body: JSON.stringify(parsed.data),
        });
        toast.success("Listing updated successfully.");
      }

      router.push("/dashboard/seller/listings");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save listing."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 gap-1.5">
        <Link href="/dashboard/seller/listings">
          <ArrowLeft className="h-4 w-4" />
          Back to My Listings
        </Link>
      </Button>

      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {mode === "create" ? "Create New Listing" : "Edit Listing"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {mode === "create"
            ? "New listings enter pending status until reviewed and approved by an admin."
            : "Note: price, category, and condition cannot be modified if confirmed orders exist."}
        </p>
      </div>

      <Card className="p-6 sm:p-8">
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          <div className="space-y-1.5">
            <label
              htmlFor="listing-title"
              className="text-sm font-medium text-foreground"
            >
              Product Title
            </label>
            <Input
              id="listing-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. iPhone 13 128GB (Mint Condition)"
            />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="listing-description"
              className="text-sm font-medium text-foreground"
            >
              Description
            </label>
            <textarea
              id="listing-description"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe age, battery health, included accessories, and any defects..."
              className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="listing-category"
                className="text-sm font-medium text-foreground"
              >
                Category
              </label>
              <select
                id="listing-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p className="text-xs text-destructive">{errors.categoryId}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="listing-condition"
                className="text-sm font-medium text-foreground"
              >
                Condition
              </label>
              <select
                id="listing-condition"
                value={condition}
                onChange={(e) =>
                  setCondition(e.target.value as ListingCondition)
                }
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {CONDITIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="listing-price"
                className="text-sm font-medium text-foreground"
              >
                Price (BDT)
              </label>
              <Input
                id="listing-price"
                type="number"
                min={1}
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 28500"
              />
              {errors.price && (
                <p className="text-xs text-destructive">{errors.price}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="listing-location"
                className="text-sm font-medium text-foreground"
              >
                Location
              </label>
              <Input
                id="listing-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Dhanmondi, Dhaka"
              />
              {errors.location && (
                <p className="text-xs text-destructive">{errors.location}</p>
              )}
            </div>
          </div>

          {/* Multiple Images */}
          <div className="space-y-3 border-t border-border pt-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-foreground">
                Product Images ({images.length}/8)
              </span>
              {images.length < 8 && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={addImageSlot}
                  className="h-8 gap-1 px-2.5 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Image
                </Button>
              )}
            </div>

            <div className="space-y-4">
              {images.map((url, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 rounded-lg border border-border bg-muted/20 p-3"
                >
                  <div className="flex-1">
                    <ImageUploadInput
                      id={`listing-image-${idx}`}
                      label={`Image ${idx + 1}${idx === 0 ? " (Cover)" : ""}`}
                      value={url}
                      onChange={(nextUrl) => updateImageAt(idx, nextUrl)}
                    />
                  </div>
                  {images.length > 1 && (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label={`Remove image ${idx + 1}`}
                      onClick={() => removeImageSlot(idx)}
                      className="mt-7 shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            {errors.images && (
              <p className="text-xs text-destructive">{errors.images}</p>
            )}
          </div>

          <Button type="submit" disabled={submitting} className="gap-2">
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {submitting
              ? "Saving..."
              : mode === "create"
                ? "Submit for Approval"
                : "Save Changes"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
