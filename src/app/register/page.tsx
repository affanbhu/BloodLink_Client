"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import districtData from "@/data/districts.json";
import upazilaData from "@/data/upazilas.json";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

type District = {
  id: string;
  name: string;
};

type Upazila = {
  id: string;
  district_id: string;
  name: string;
};

const districts = (districtData as { districts: District[] }).districts;
const upazilas = (upazilaData as { upazilas: Upazila[] }).upazilas;

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-900 placeholder:text-gray-500 outline-none transition focus:border-red-700 focus:ring-2 focus:ring-red-100";

const selectClass =
  "w-full cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-900 outline-none transition focus:border-red-700 focus:ring-2 focus:ring-red-100";

type ImageBBResponse = {
  success: boolean;
  data?: {
    url: string;
    display_url: string;
  };
  error?: {
    message?: string;
  };
};

export default function RegisterPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [selectedDistrictId, setSelectedDistrictId] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const filteredUpazilas = useMemo(
    () =>
      upazilas
        .filter((item) => item.district_id === selectedDistrictId)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [selectedDistrictId]
  );

  async function handleImageUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setMessage("");
    setAvatarUrl("");

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must be 5 MB or less.");
      event.target.value = "";
      return;
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

    if (!apiKey) {
      setMessage(
        "Image upload is not configured yet. Please add NEXT_PUBLIC_IMGBB_API_KEY to .env.local."
      );
      event.target.value = "";
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);
    setUploading(true);

    try {
      const body = new FormData();
      body.append("image", file);

      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          body,
        }
      );

      const result = (await response.json()) as ImageBBResponse;

      if (!response.ok || !result.success || !result.data?.url) {
        throw new Error(
          result.error?.message || "Image upload failed. Please try again."
        );
      }

      setAvatarUrl(result.data.url);
      setPreviewUrl(result.data.display_url || result.data.url);
    } catch (error) {
      setAvatarUrl("");
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to upload your image. Please try again."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (password !== confirmPassword) {
      setMessage("Your passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    if (!avatarUrl) {
      setMessage("Please upload your profile image before registering.");
      return;
    }

    const formData = new FormData(event.currentTarget);

    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const bloodGroup = String(formData.get("bloodGroup") || "");
    const district = districts.find(
      (item) => item.id === selectedDistrictId
    )?.name || "";
    const upazila = String(formData.get("upazila") || "");

    if (!district || !upazila) {
      setMessage("Please select your district and upazila.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await authClient.signUp.email({
        name,
        email,
        password,
        image: avatarUrl,
        bloodGroup,
        district,
        upazila,
      } as Parameters<typeof authClient.signUp.email>[0]);

      if (error) {
        setMessage(error.message || "Registration failed. Please try again.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong during registration."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fafafa] px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#991b1b] hover:text-[#7f1d1d]"
        >
          <span aria-hidden="true">←</span> Back to BloodLink
        </Link>

        <div className="mt-7 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-3xl">
              🩸
            </div>

            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#991b1b]">
              Join BloodLink
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
              Create your account
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Register as a donor and help save lives.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-semibold text-gray-700">
                  Full name *
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-gray-700">
                  Email address *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="avatar" className="mb-2 block text-sm font-semibold text-gray-700">
                Profile image *
              </label>
              <input
                id="avatar"
                name="avatar"
                type="file"
                accept="image/*"
                required={!avatarUrl}
                disabled={uploading || loading}
                onChange={handleImageUpload}
                className={inputClass}
              />

              <p className="mt-2 text-xs text-gray-600">
                Select an image to upload it to ImageBB. Maximum size: 5 MB.
              </p>

              {previewUrl && (
                <div className="mt-4 flex items-center gap-4">
                  <img
                    src={previewUrl}
                    alt="Profile image preview"
                    className="h-20 w-20 rounded-full border border-gray-200 object-cover"
                  />
                  <div className="text-sm">
                    {uploading ? (
                      <p className="font-semibold text-gray-600">
                        Uploading image...
                      </p>
                    ) : avatarUrl ? (
                      <p className="font-semibold text-green-700">
                        Image uploaded successfully.
                      </p>
                    ) : (
                      <p className="text-red-700">Upload failed. Try again.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="bloodGroup" className="mb-2 block text-sm font-semibold text-gray-700">
                Blood group *
              </label>
              <select
                id="bloodGroup"
                name="bloodGroup"
                required
                defaultValue=""
                className={selectClass}
              >
                <option value="" disabled>
                  Select your blood group
                </option>
                {bloodGroups.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="district" className="mb-2 block text-sm font-semibold text-gray-700">
                  District *
                </label>
                <select
                  id="district"
                  name="district"
                  required
                  value={selectedDistrictId}
                  onChange={(event) => setSelectedDistrictId(event.target.value)}
                  className={selectClass}
                >
                  <option value="" disabled>
                    Select district
                  </option>
                  {districts
                    .slice()
                    .sort((a, b) => a.name.localeCompare(b.name))
                    .map((district) => (
                      <option key={district.id} value={district.id}>
                        {district.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label htmlFor="upazila" className="mb-2 block text-sm font-semibold text-gray-700">
                  Upazila *
                </label>
                <select
                  id="upazila"
                  name="upazila"
                  required
                  defaultValue=""
                  disabled={!selectedDistrictId}
                  className={selectClass}
                >
                  <option value="" disabled>
                    {selectedDistrictId
                      ? "Select upazila"
                      : "Select district first"}
                  </option>
                  {filteredUpazilas.map((upazila) => (
                    <option key={upazila.id} value={upazila.name}>
                      {upazila.name}
                    </option>
                  ))}
                </select>
                {selectedDistrictId && filteredUpazilas.length === 0 && (
                  <p className="mt-1 text-xs text-red-700">
                    No upazilas found for this district.
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-semibold text-gray-700">
                  Password *
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold text-gray-700">
                  Confirm password *
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Enter password again"
                  className={inputClass}
                />
              </div>
            </div>

            {message && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || uploading}
              className="w-full rounded-lg bg-[#991b1b] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#7f1d1d] disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-4 focus:ring-red-100"
            >
              {loading
                ? "Creating account..."
                : uploading
                  ? "Uploading image..."
                  : "Create account"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-gray-600">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-[#991b1b] hover:underline">
              Sign in
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-gray-500">
          BloodLink — Connecting donors. Saving lives.
        </p>
      </div>
    </main>
  );
}
