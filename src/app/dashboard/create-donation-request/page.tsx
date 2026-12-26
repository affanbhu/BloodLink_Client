"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import districtData from "@/data/districts.json";
import upazilaData from "@/data/upazilas.json";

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
  status?: string;
};

type ProfileResponse = {
  success: boolean;
  data: Profile;
};

type CreateResponse = {
  success: boolean;
  message?: string;
};

type RequestForm = {
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
};

const districts = (districtData as { districts: District[] }).districts;
const upazilas = (upazilaData as { upazilas: Upazila[] }).upazilas;

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-red-700 focus:ring-2 focus:ring-red-100 disabled:bg-gray-100 disabled:text-gray-500";

const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

export default function CreateDonationRequestPage() {
  const router = useRouter();
  const { data: session, isPending: sessionLoading } = authClient.useSession();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedDistrictId, setSelectedDistrictId] = useState("");
  const [minimumDate, setMinimumDate] = useState("");

  useEffect(() => {
    const today = new Date();
    setMinimumDate([
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-"));
  }, []);

  const [form, setForm] = useState<RequestForm>({
    recipientName: "",
    recipientDistrict: "",
    recipientUpazila: "",
    hospitalName: "",
    fullAddress: "",
    bloodGroup: "",
    donationDate: "",
    donationTime: "",
    requestMessage: "",
  });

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
        setProfileLoading(true);
        setError("");

        const result = await apiRequest<ProfileResponse>("/api/users/me");

        if (!active) return;

        setProfile(result.data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load your profile."
          );
        }
      } finally {
        if (active) setProfileLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [sessionLoading, session, router]);

  function updateField(field: keyof RequestForm, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleDistrictChange(districtName: string) {
    const district = districts.find((item) => item.name === districtName);

    setSelectedDistrictId(district?.id || "");

    setForm((previous) => ({
      ...previous,
      recipientDistrict: districtName,
      recipientUpazila: "",
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!profile) {
      setError("Your profile could not be loaded. Please try again.");
      return;
    }

    if (profile.status !== "active") {
      setError("Only active accounts can create donation requests.");
      return;
    }

    if (
      !form.recipientDistrict ||
      !form.recipientUpazila ||
      !form.bloodGroup
    ) {
      setError("Please complete all required fields.");
      return;
    }

    try {
      setSaving(true);

      const result = await apiRequest<CreateResponse>(
        "/api/donation-requests",
        {
          method: "POST",
          body: JSON.stringify(form),
        }
      );

      setSuccess(
        result.message || "Your donation request has been created successfully."
      );

      setTimeout(() => {
        router.push("/dashboard/my-donation-requests");
      }, 900);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create your donation request."
      );
    } finally {
      setSaving(false);
    }
  }

  if (sessionLoading || profileLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f8fa]">
        <p className="text-sm font-semibold text-gray-500">
          Loading your account...
        </p>
      </main>
    );
  }

  const isActive = profile?.status === "active";

  return (
    <main className="min-h-screen bg-[#f8f8fa] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/dashboard"
          className="text-sm font-semibold text-[#991b1b] hover:underline"
        >
          ← Back to dashboard
        </Link>

        <div className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="bg-[#8f171d] px-6 py-8 text-white sm:px-9">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-100">
              BloodLink · Donor workspace
            </p>
            <h1 className="mt-3 text-3xl font-extrabold">
              Create donation request
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-red-100">
              Share accurate recipient and hospital information to help
              potential blood donors respond.
            </p>
          </div>

          <div className="p-6 sm:p-9">
            {error && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
              >
                {success}
              </div>
            )}

            {!profile && !error && (
              <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                Your profile is unavailable. Please visit your profile page
                and try again.
              </div>
            )}

            {profile && !isActive && (
              <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                Your account is not active. Only active users can create
                donation requests. Please contact an administrator.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-9">
              <section>
                <h2 className="mb-5 text-lg font-bold text-gray-900">
                  Requester information
                </h2>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label>
                    <span className={labelClass}>Requester name</span>
                    <input
                      value={profile?.name || ""}
                      readOnly
                      className={inputClass}
                    />
                  </label>

                  <label>
                    <span className={labelClass}>Requester email</span>
                    <input
                      type="email"
                      value={profile?.email || ""}
                      readOnly
                      className={inputClass}
                    />
                  </label>
                </div>

                <p className="mt-3 text-xs text-gray-500">
                  Your account information is automatically attached to the
                  request.
                </p>
              </section>

              <section className="border-t border-gray-100 pt-7">
                <h2 className="mb-5 text-lg font-bold text-gray-900">
                  Recipient information
                </h2>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label>
                    <span className={labelClass}>Recipient full name *</span>
                    <input
                      required
                      maxLength={100}
                      value={form.recipientName}
                      onChange={(e) =>
                        updateField("recipientName", e.target.value)
                      }
                      placeholder="Enter recipient's name"
                      className={inputClass}
                    />
                  </label>

                  <label>
                    <span className={labelClass}>Required blood group *</span>
                    <select
                      required
                      value={form.bloodGroup}
                      onChange={(e) =>
                        updateField("bloodGroup", e.target.value)
                      }
                      className={inputClass}
                    >
                      <option value="">Select blood group</option>
                      {bloodGroups.map((group) => (
                        <option key={group} value={group}>
                          {group}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </section>

              <section className="border-t border-gray-100 pt-7">
                <h2 className="mb-5 text-lg font-bold text-gray-900">
                  Donation location
                </h2>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label>
                    <span className={labelClass}>District *</span>
                    <select
                      required
                      value={form.recipientDistrict}
                      onChange={(e) => handleDistrictChange(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select district</option>
                      {[...districts]
                        .sort((a, b) => a.name.localeCompare(b.name))
                        .map((district) => (
                          <option key={district.id} value={district.name}>
                            {district.name}
                          </option>
                        ))}
                    </select>
                  </label>

                  <label>
                    <span className={labelClass}>Upazila *</span>
                    <select
                      required
                      value={form.recipientUpazila}
                      onChange={(e) =>
                        updateField("recipientUpazila", e.target.value)
                      }
                      disabled={!selectedDistrictId}
                      className={inputClass}
                    >
                      <option value="">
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
                  </label>

                  <label>
                    <span className={labelClass}>Hospital name *</span>
                    <input
                      required
                      maxLength={150}
                      value={form.hospitalName}
                      onChange={(e) =>
                        updateField("hospitalName", e.target.value)
                      }
                      placeholder="Hospital or medical center"
                      className={inputClass}
                    />
                  </label>

                  <label>
                    <span className={labelClass}>Full address *</span>
                    <input
                      required
                      maxLength={250}
                      value={form.fullAddress}
                      onChange={(e) =>
                        updateField("fullAddress", e.target.value)
                      }
                      placeholder="Hospital address and area"
                      className={inputClass}
                    />
                  </label>
                </div>
              </section>

              <section className="border-t border-gray-100 pt-7">
                <h2 className="mb-5 text-lg font-bold text-gray-900">
                  Donation schedule
                </h2>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label>
                    <span className={labelClass}>Donation date *</span>
                    <input
                      required
                      type="date"
                      min={minimumDate}
                      value={form.donationDate}
                      onChange={(e) =>
                        updateField("donationDate", e.target.value)
                      }
                      className={inputClass}
                    />
                  </label>

                  <label>
                    <span className={labelClass}>Donation time *</span>
                    <input
                      required
                      type="time"
                      value={form.donationTime}
                      onChange={(e) =>
                        updateField("donationTime", e.target.value)
                      }
                      className={inputClass}
                    />
                  </label>
                </div>
              </section>

              <section className="border-t border-gray-100 pt-7">
                <h2 className="mb-5 text-lg font-bold text-gray-900">
                  Additional information
                </h2>

                <label>
                  <span className={labelClass}>Request message</span>
                  <textarea
                    rows={5}
                    maxLength={1000}
                    value={form.requestMessage}
                    onChange={(e) =>
                      updateField("requestMessage", e.target.value)
                    }
                    placeholder="Explain the situation or share useful information for potential donors..."
                    className={inputClass}
                  />
                  <span className="mt-2 block text-xs text-gray-400">
                    {form.requestMessage.length}/1000 characters
                  </span>
                </label>
              </section>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-7 sm:flex-row sm:justify-end">
                <Link
                  href="/dashboard"
                  className="rounded-xl border border-gray-300 px-6 py-3 text-center text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  disabled={saving || !isActive || !profile}
                  className="rounded-xl bg-[#991b1b] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#7f1d1d] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Submitting..." : "Submit donation request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
