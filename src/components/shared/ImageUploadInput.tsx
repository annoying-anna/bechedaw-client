"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { FileText, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { clientEnv } from "@/lib/env";

interface ImageUploadInputProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
  allowUpload?: boolean;
  acceptPdf?: boolean;
  helperText?: string;
}

const MAX_BYTES = 5 * 1024 * 1024;

export function ImageUploadInput({
  id = "image-upload-input",
  label = "Image URL",
  value,
  onChange,
  placeholder = "https://example.com/image.jpg",
  allowUpload = true,
  acceptPdf = false,
  helperText,
}: ImageUploadInputProps) {
  const { user, getToken } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);

  const isPdf = value.toLowerCase().includes(".pdf");

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const allowed = acceptPdf
      ? ["image/png", "image/jpeg", "image/webp", "application/pdf"]
      : ["image/png", "image/jpeg", "image/webp"];

    if (!allowed.includes(file.type)) {
      const msg = acceptPdf
        ? "Allowed formats: PNG, JPEG, WEBP, or PDF."
        : "Allowed formats: PNG, JPEG, or WEBP.";
      setError(msg);
      toast.error(msg);
      return;
    }

    if (file.size > MAX_BYTES) {
      const msg = "File size must not exceed 5MB.";
      setError(msg);
      toast.error(msg);
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const token = await getToken();
      const formData = new FormData();
      formData.append("file", file);

      const headers = new Headers();
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }

      const res = await fetch(`${clientEnv.API_URL}/uploads`, {
        method: "POST",
        headers,
        body: formData,
        credentials: "include",
      });

      const payload = (await res.json()) as {
        message?: string;
        data?: { url?: string };
      };

      if (!res.ok || !payload?.data?.url) {
        throw new Error(payload?.message || "Upload failed");
      }

      setPreviewFailed(false);
      onChange(payload.data.url);
      toast.success("File uploaded successfully");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not upload file right now.";
      setError(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const canUpload = allowUpload && Boolean(user);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
        {canUpload && (
          <>
            <input
              ref={fileRef}
              type="file"
              accept={
                acceptPdf
                  ? "image/png,image/jpeg,image/webp,application/pdf"
                  : "image/png,image/jpeg,image/webp"
              }
              onChange={(e) => void handleFileChange(e)}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="h-8 gap-1.5 px-2.5 text-xs"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              {uploading ? "Uploading..." : "Upload File"}
            </Button>
          </>
        )}
      </div>

      <div className="relative flex items-center gap-2">
        <Input
          id={id}
          type="url"
          value={value}
          onChange={(e) => {
            setError(null);
            setPreviewFailed(false);
            onChange(e.target.value);
          }}
          placeholder={placeholder}
          className={value ? "pr-9" : undefined}
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              setPreviewFailed(false);
              onChange("");
            }}
            aria-label="Clear URL"
            className="absolute right-2.5 rounded-sm p-0.5 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {helperText && (
        <p className="text-xs text-muted-foreground">{helperText}</p>
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}

      {value && !previewFailed && (
        <div className="mt-2 flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-2">
          {isPdf ? (
            <div className="flex items-center gap-2 text-xs text-foreground">
              <FileText className="h-5 w-5 text-primary" />
              <span className="truncate max-w-[260px]">{value}</span>
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="Preview"
              onError={() => setPreviewFailed(true)}
              className="h-16 w-16 rounded-md border border-border object-cover"
            />
          )}
        </div>
      )}
    </div>
  );
}
