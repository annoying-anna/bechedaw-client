"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  Loader2,
  ShoppingBag,
  Store,
  UserPlus,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { useAuth } from "@/components/providers/AuthProvider";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { ImageUploadInput } from "@/components/shared/ImageUploadInput";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters"),
  email: z.email("Please enter a valid email address"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[a-z]/, "Must contain at least one lowercase letter"),
  role: z.enum(["user", "seller"]),
  profileImage: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || z.url().safeParse(val).success,
      "Please enter a valid image URL"
    ),
});

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshSession } = useAuth();

  const initialRole =
    searchParams.get("role") === "seller" ? "seller" : "user";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [role, setRole] = useState<"user" | "seller">(initialRole);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const checks = [
    { label: "At least 6 characters", ok: password.length >= 6 },
    { label: "One uppercase letter (A–Z)", ok: /[A-Z]/.test(password) },
    { label: "One lowercase letter (a–z)", ok: /[a-z]/.test(password) },
  ];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsed = registerSchema.safeParse({
      name,
      email,
      password,
      role,
      profileImage: profileImage.trim() || undefined,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const payload = {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
        role: parsed.data.role,
        ...(parsed.data.profileImage
          ? {
              image: parsed.data.profileImage,
              profileImage: parsed.data.profileImage,
            }
          : {}),
      };

      const result = await authClient.signUp.email(
        payload as Parameters<typeof authClient.signUp.email>[0]
      );

      if (result.error) {
        const message =
          result.error.message || "Registration failed. Please try again.";
        setFormError(message);
        toast.error(message);
        return;
      }

      const profile = await refreshSession();

      if (!profile) {
        toast.success("Account created successfully! Please sign in.");
        router.push("/login");
        return;
      }

      if (parsed.data.role === "seller") {
        toast.info(
          "Account created! Your seller status is pending admin approval before you can create listings.",
          { duration: 6000 }
        );
        router.push("/dashboard/seller");
      } else {
        toast.success("Account created successfully! Welcome to Bechedaw.com.");
        router.push("/dashboard/user");
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to create account right now. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="p-6 shadow-md sm:p-8">
      <div className="mb-6 space-y-2">
        <div className="hidden lg:block">
          <BrandLogo className="mb-3" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Create your account
        </h2>
        <p className="text-sm text-muted-foreground">
          Choose whether you want to buy or sell on Bechedaw.com.
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
        {/* Role selection */}
        <div className="space-y-1.5">
          <span className="text-sm font-medium text-foreground">
            I want to...
          </span>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("user")}
              className={cn(
                "flex flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition-all",
                role === "user"
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "border-border hover:border-primary/40 hover:bg-muted/40"
              )}
            >
              <ShoppingBag
                className={cn(
                  "h-5 w-5",
                  role === "user" ? "text-primary" : "text-muted-foreground"
                )}
              />
              <span className="text-sm font-semibold text-foreground">
                I want to Buy
              </span>
              <span className="text-[11px] text-muted-foreground">
                Active immediately
              </span>
            </button>

            <button
              type="button"
              onClick={() => setRole("seller")}
              className={cn(
                "flex flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition-all",
                role === "seller"
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "border-border hover:border-primary/40 hover:bg-muted/40"
              )}
            >
              <Store
                className={cn(
                  "h-5 w-5",
                  role === "seller" ? "text-primary" : "text-muted-foreground"
                )}
              />
              <span className="text-sm font-semibold text-foreground">
                I want to Sell
              </span>
              <span className="text-[11px] text-muted-foreground">
                Requires admin approval
              </span>
            </button>
          </div>
        </div>

        {role === "seller" && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
            Seller accounts start in <strong>pending</strong> status. You can
            sign in right away, and listing creation unlocks after admin
            approval.
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="register-name"
            className="text-sm font-medium text-foreground"
          >
            Full Name
          </label>
          <Input
            id="register-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
          />
          {fieldErrors.name && (
            <p className="text-xs text-destructive">{fieldErrors.name}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-email"
            className="text-sm font-medium text-foreground"
          >
            Email Address
          </label>
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          {fieldErrors.email && (
            <p className="text-xs text-destructive">{fieldErrors.email}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-password"
            className="text-sm font-medium text-foreground"
          >
            Password
          </label>
          <div className="relative">
            <Input
              id="register-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          <ul className="space-y-1 pt-1">
            {checks.map((check) => (
              <li
                key={check.label}
                className={cn(
                  "flex items-center gap-1.5 text-xs",
                  check.ok
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-muted-foreground"
                )}
              >
                {check.ok ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <X className="h-3.5 w-3.5 opacity-60" />
                )}
                <span>{check.label}</span>
              </li>
            ))}
          </ul>
          {fieldErrors.password && (
            <p className="text-xs text-destructive">{fieldErrors.password}</p>
          )}
        </div>

        <ImageUploadInput
          id="register-profile-image"
          label="Profile Image URL (Optional)"
          value={profileImage}
          onChange={setProfileImage}
          allowUpload={false}
          placeholder="https://example.com/avatar.jpg"
        />
        {fieldErrors.profileImage && (
          <p className="text-xs text-destructive">{fieldErrors.profileImage}</p>
        )}

        <Button type="submit" disabled={submitting} className="w-full gap-2">
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <UserPlus className="h-4 w-4" />
          )}
          {submitting ? "Creating account..." : "Create Account"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </Card>
  );
}
