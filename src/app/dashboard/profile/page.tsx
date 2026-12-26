"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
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

type Profile = {
  id: string;
  name: string;
  email: string;
  image?: string;
  role?: "donor" | "volunteer" | "admin";
  status?: "active" | "blocked";
  bloodGroup?: string;
  district?: string;
  upazila?: string;
};

type ProfileResponse = {
  success: boolean;
  data: Profile;
  message?: string;
};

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

const districts = (districtData as { districts: District[] }).districts;
const upazilas = (upazilaData as { upazilas: Upazila[] }).upazilas;

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-red-700 focus:ring-2 focus:ring-red-100 disabled:bg-gray-50 disabled:text-gray-600";

const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

export default function DashboardProfilePage() {
  const router = useRouter();
  const { data: session, isPending: sessionLoading } = authClient.useSession();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [form, setForm] = useState<Profile | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [selectedDistrictId, setSelectedDistrictId] = useState("");

  const filteredUpazilas = useMemo(
    () =>
      upazilas
        .filter((item) => item.district_id === selectedDistrictId)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [selectedDistrictId]
  );

  useEffect(() => {
    if (sessionLoading) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    let active = true;

    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const result = await apiRequest<ProfileResponse>("/api/users/me");

        if (!active) return;

        setProfile(result.data);
        setForm(result.data);

        const district = districts.find(
          (item) => item.name === result.data.district
        );

        setSelectedDistrictId(district?.id || "");
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your profile."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [sessionLoading, session, router]);

  function updateField(field: keyof Profile, value: string) {
    setForm((previous) =>
      previous ? { ...previous, [field]: value } : previous
    );
  }

  async function handleImageUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setMessage("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      event.target.value = "";
      return;
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

    if (!apiKey) {
      setError("Image upload is not configured. Check NEXT_PUBLIC_IMGBB_API_KEY.");
      event.target.value = "";
      return;
    }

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

      updateField("image", result.data.url);
      setMessage("Profile image uploaded. Save your changes to apply it.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to upload your image."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form) return;

    setError("");
    setMessage("");

    if (!form.name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!form.bloodGroup || !bloodGroups.includes(form.bloodGroup)) {
      setError("Please select a valid blood group.");
      return;
    }

    if (!form.district?.trim() || !form.upazila?.trim()) {
      setError("Please select your district and upazila.");
      return;
    }

    setSaving(true);

    try {
      const result = await apiRequest<ProfileResponse>("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: form.name.trim(),
          image: form.image || "",
          bloodGroup: form.bloodGroup,
          district: form.district,
          upazila: form.upazila,
        }),
      });

      setProfile(result.data);
      setForm(result.data);
      setEditing(false);
      setMessage("Your profile has been saved successfully.");

      const district = districts.find(
        (item) => item.name === result.data.district
      );

      setSelectedDistrictId(district?.id || "");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save your profile."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setForm(profile);
    setEditing(false);
    setError("");
    setMessage("");

    const district = districts.find(
      (item) => item.name === profile?.district
    );

    setSelectedDistrictId(district?.id || "");
  }

  function handleDistrictChange(districtId: string) {
    const district = districts.find((item) => item.id === districtId);

    setSelectedDistrictId(districtId);

    setForm((previous) =>
      previous
        ? {
            ...previous,
            district: district?.name || "",
            upazila: "",
          }
        : previous
    );
  }

  const roleLabel = (profile?.role || "donor").toUpperCase();

  if (sessionLoading || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F9FB]">
        <p className="font-semibold text-gray-600">Loading your profile...</p>
      </main>
    );
  }

  if (!session?.user) return null;

  if (error && !profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F9FB] px-4">
        <div className="w-full max-w-md rounded-2xl border bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-gray-900">
            Unable to load profile
          </h1>
          <p className="mt-3 text-sm text-red-700">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 rounded-xl bg-[#991b1b] px-5 py-3 text-sm font-bold text-white"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F9FB] text-gray-900">
      <div className="flex min-h-screen flex-col md:flex-row">
        <aside className="w-full shrink-0 border-b border-gray-200 bg-white md:sticky md:top-0 md:h-screen md:w-64 md:border-b-0 md:border-r">
          <div className="border-b border-gray-100 px-6 py-6">
            <Link href="/" className="text-2xl font-extrabold tracking-tight text-[#991b1b]">
              BloodLink<span className="text-gray-900">.</span>
            </Link>
            <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-gray-400">
              {roleLabel} workspace
            </p>
          </div>

          <nav className="flex gap-2 overflow-x-auto p-4 md:flex-col">
            {profile?.role === "admin" ? (
              <>
                <Link href="/admin/dashboard" className="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-red-50 hover:text-[#991b1b]">
                  Dashboard Overview
                </Link>
                <Link href="/admin/dashboard" className="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-red-50 hover:text-[#991b1b]">
                  Manage Users
                </Link>
              </>
            ) : profile?.role === "volunteer" ? (
              <>
                <Link href="/volunteer/dashboard" className="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-red-50 hover:text-[#991b1b]">
                  Dashboard Overview
                </Link>
                <Link href="/volunteer/dashboard" className="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-red-50 hover:text-[#991b1b]">
                  Manage Requests
                </Link>
              </>
            ) : (
              <>
                <Link href="/dashboard" className="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-red-50 hover:text-[#991b1b]">
                  Dashboard Overview
                </Link>
                <Link href="/donation-requests/create" className="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-red-50 hover:text-[#991b1b]">
                  Create Donation Request
                </Link>
                <Link href="/my-requests" className="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-red-50 hover:text-[#991b1b]">
                  My Requests
                </Link>
                <Link href="/search" className="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-red-50 hover:text-[#991b1b]">
                  Find Donors
                </Link>
              </>
            )}

            <Link
              href="/dashboard/profile"
              className="whitespace-nowrap rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-[#991b1b]"
            >
              My Profile
            </Link>

            <Link
              href="/"
              className="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              ← Back to Website
            </Link>
          </nav>
        </aside>

        <section className="min-w-0 flex-1">
          <div className="mx-auto max-w-5xl p-5 sm:p-8 lg:p-10">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#991b1b]">
                  Account settings
                </p>
                <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
                  My Profile
                </h1>
                <p className="mt-2 text-sm text-gray-500">
                  View and manage your BloodLink account information.
                </p>
              </div>

              {!editing && (
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setMessage("");
                    setEditing(true);
                  }}
                  className="rounded-xl bg-[#991b1b] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#7f1d1d]"
                >
                  Edit Profile
                </button>
              )}
            </div>

            {message && (
              <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
                {message}
              </div>
            )}

            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                {error}
              </div>
            )}

            <form onSubmit={handleSave}>
              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-100 p-6 sm:p-8">
                  <div className="flex flex-col items-center gap-5 sm:flex-row">
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-red-50 bg-red-100 text-3xl font-extrabold text-[#991b1b]">
                      {form?.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={form.image} alt="Profile" className="h-full w-full object-cover" />
                      ) : (
                        form?.name?.charAt(0)?.toUpperCase() || "U"
                      )}
                    </div>

                    <div className="text-center sm:text-left">
                      <h2 className="text-xl font-extrabold">{profile?.name}</h2>
                      <p className="mt-1 text-sm capitalize text-gray-500">
                        {profile?.role || "donor"} account
                      </p>
                      <span className="mt-3 inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-bold capitalize text-green-700">
                        {profile?.status || "active"}
                      </span>
                    </div>

                    {editing && (
                      <div className="sm:ml-auto">
                        <label className="inline-flex cursor-pointer items-center rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50">
                          {uploading ? "Uploading..." : "Change Photo"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={uploading}
                            onChange={handleImageUpload}
                          />
                        </label>
                        <p className="mt-2 text-xs text-gray-400">Maximum 5 MB</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
                  <div>
                    <label htmlFor="name" className={labelClass}>Full Name</label>
                    <input
                      id="name"
                      value={form?.name || ""}
                      disabled={!editing}
                      onChange={(event) => updateField("name", event.target.value)}
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className={labelClass}>Email Address</label>
                    <input
                      id="email"
                      type="email"
                      value={form?.email || ""}
                      disabled
                      className={inputClass}
                    />
                    <p className="mt-1 text-xs text-gray-400">Email address cannot be changed.</p>
                  </div>

                  <div>
                    <label htmlFor="bloodGroup" className={labelClass}>Blood Group</label>
                    <select
                      id="bloodGroup"
                      value={form?.bloodGroup || ""}
                      disabled={!editing}
                      onChange={(event) => updateField("bloodGroup", event.target.value)}
                      className={inputClass}
                      required
                    >
                      <option value="">Select blood group</option>
                      {bloodGroups.map((group) => (
                        <option key={group} value={group}>{group}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="district" className={labelClass}>District</label>
                    <select
                      id="district"
                      value={selectedDistrictId}
                      disabled={!editing}
                      onChange={(event) => handleDistrictChange(event.target.value)}
                      className={inputClass}
                      required
                    >
                      <option value="">Select district</option>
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
                    <label htmlFor="upazila" className={labelClass}>Upazila</label>
                    <select
                      id="upazila"
                      value={form?.upazila || ""}
                      disabled={!editing || !selectedDistrictId}
                      onChange={(event) => updateField("upazila", event.target.value)}
                      className={inputClass}
                      required
                    >
                      <option value="">Select upazila</option>
                      {filteredUpazilas.map((upazila) => (
                        <option key={upazila.id} value={upazila.name}>
                          {upazila.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Account Role</label>
                    <input
                      value={profile?.role || "donor"}
                      disabled
                      className={inputClass + " capitalize"}
                    />
                  </div>
                </div>

                {editing && (
                  <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 bg-gray-50 p-5 sm:flex-row sm:px-8">
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={saving || uploading}
                      className="rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving || uploading}
                      className="rounded-xl bg-[#991b1b] px-6 py-3 text-sm font-bold text-white hover:bg-[#7f1d1d] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                )}
              </div>
            </form>

            <p className="mt-5 text-center text-xs leading-5 text-gray-400">
              Your email, account role and account status are protected and cannot be changed from this profile page.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
