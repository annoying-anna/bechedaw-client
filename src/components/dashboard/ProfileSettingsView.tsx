"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { useAuth } from "@/components/providers/AuthProvider";
import { ImageUploadInput } from "@/components/shared/ImageUploadInput";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/services/api";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  profileImage: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || z.url().safeParse(val).success,
      "Please provide a valid URL"
    ),
  phone: z.string().trim().max(30).optional(),
  address: z.string().trim().max(300).optional(),
  businessName: z.string().trim().max(120).optional(),
  businessDescription: z.string().trim().max(1000).optional(),
});

export function ProfileSettingsView({
  includeBusinessFields = false,
  title = "Profile Settings",
  subtitle = "Update your personal details and contact information.",
}: {
  includeBusinessFields?: boolean;
  title?: string;
  subtitle?: string;
}) {
  const { user, refreshSession } = useAuth();

  const [name, setName] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || "");
    setProfileImage(user.profileImage || user.image || "");
    setPhone(user.phone || "");
    setAddress(user.address || "");
    setBusinessName(user.businessName || "");
    setBusinessDescription(user.businessDescription || "");
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const parsed = profileSchema.safeParse({
      name,
      profileImage: profileImage.trim() || undefined,
      phone: phone.trim() || undefined,
      address: address.trim() || undefined,
      ...(includeBusinessFields
        ? {
            businessName: businessName.trim() || undefined,
            businessDescription: businessDescription.trim() || undefined,
          }
        : {}),
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      await apiFetch("/users/me", {
        method: "PATCH",
        auth: true,
        body: JSON.stringify(parsed.data),
      });
      await refreshSession();
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h1>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>

      <Card className="p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <div>
            <p className="text-sm font-semibold text-foreground">
              {user?.email}
            </p>
            <p className="text-xs text-muted-foreground">
              Account email cannot be changed.
            </p>
          </div>
          <Badge variant="info" className="capitalize">
            {user?.role}
            {user?.sellerStatus ? ` (${user.sellerStatus})` : ""}
          </Badge>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          <div className="space-y-1.5">
            <label
              htmlFor="profile-name"
              className="text-sm font-medium text-foreground"
            >
              Full Name
            </label>
            <Input
              id="profile-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name}</p>
            )}
          </div>

          <ImageUploadInput
            id="profile-avatar"
            label="Profile Image"
            value={profileImage}
            onChange={setProfileImage}
            placeholder="https://example.com/avatar.jpg"
          />
          {errors.profileImage && (
            <p className="text-xs text-destructive">{errors.profileImage}</p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="profile-phone"
                className="text-sm font-medium text-foreground"
              >
                Phone Number
              </label>
              <Input
                id="profile-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1XXX-XXXXXX"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-address"
                className="text-sm font-medium text-foreground"
              >
                Default Address
              </label>
              <Input
                id="profile-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="City / Area"
              />
            </div>
          </div>

          {includeBusinessFields && (
            <div className="space-y-4 border-t border-border pt-5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Seller Business Details
              </h2>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-business-name"
                  className="text-sm font-medium text-foreground"
                >
                  Business Name
                </label>
                <Input
                  id="profile-business-name"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-business-desc"
                  className="text-sm font-medium text-foreground"
                >
                  Business Description
                </label>
                <textarea
                  id="profile-business-desc"
                  rows={3}
                  value={businessDescription}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>
          )}

          <Button type="submit" disabled={saving} className="gap-2">
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
