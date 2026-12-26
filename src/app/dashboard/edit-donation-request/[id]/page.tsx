"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import districtData from "@/data/districts.json";
import upazilaData from "@/data/upazilas.json";

type DonationRequest = {
  _id: string;
  requesterId: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage?: string;
  status: string;
};

type FormData = {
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

type District = {
  id: string;
  name: string;
};

type Upazila = {
  id: string;
  district_id: string;
  name: string;
};

const districts = districtData.districts as District[];
const upazilas = upazilaData.upazilas as Upazila[];

const emptyForm: FormData = {
  recipientName: "",
  recipientDistrict: "",
  recipientUpazila: "",
  hospitalName: "",
  fullAddress: "",
  bloodGroup: "",
  donationDate: "",
  donationTime: "",
  requestMessage: "",
};

const inputClass =
  "mt-2 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-black outline-none transition focus:border-[#991b1b] focus:ring-2 focus:ring-red-100";

function EditDonationRequestContent() {
  const params = useParams<{ id: string }>();
  const requestId = params.id;
  const router = useRouter();
  const { data: session, isPending: sessionLoading } = authClient.useSession();

  const [form, setForm] = useState<FormData>(emptyForm);
  const [selectedDistrictId, setSelectedDistrictId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (sessionLoading) return;

    const sessionUserId = session?.user?.id;

    if (!sessionUserId) {
      router.replace("/login");
      return;
    }

    let cancelled = false;

    async function loadRequest() {
      try {
        setLoading(true);
        setError("");

        const result = await apiRequest<{
          success: boolean;
          data: DonationRequest;
        }>(`/api/donation-requests/${requestId}`);

        if (cancelled) return;

        const request = result.data;

        if (request.requesterId !== sessionUserId) {
          setError("You are not authorized to edit this request.");
          setLoading(false);
          return;
        }

        if (request.status !== "pending") {
          setError("Only pending donation requests can be edited.");
          setLoading(false);
          return;
        }

        const district = districts.find(
          (item) => item.name === request.recipientDistrict
        );

        setSelectedDistrictId(district?.id || "");

        setForm({
          recipientName: request.recipientName || "",
          recipientDistrict: request.recipientDistrict || "",
          recipientUpazila: request.recipientUpazila || "",
          hospitalName: request.hospitalName || "",
          fullAddress: request.fullAddress || "",
          bloodGroup: request.bloodGroup || "",
          donationDate: request.donationDate || "",
          donationTime: request.donationTime || "",
          requestMessage: request.requestMessage || "",
        });
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load this donation request."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadRequest();

    return () => {
      cancelled = true;
    };
  }, [sessionLoading, session, router, requestId]);

  const availableUpazilas = upazilas.filter(
    (item) => item.district_id === selectedDistrictId
  );

  function updateField(field: keyof FormData, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function handleDistrictChange(districtId: string) {
    const district = districts.find((item) => item.id === districtId);

    setSelectedDistrictId(districtId);
    setForm((previous) => ({
      ...previous,
      recipientDistrict: district?.name || "",
      recipientUpazila: "",
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.recipientDistrict || !form.recipientUpazila) {
      setError("Please select both district and upazila.");
      return;
    }

    try {
      setSaving(true);

      await apiRequest(`/api/donation-requests/${requestId}`, {
        method: "PATCH",
        body: JSON.stringify(form),
      });

      setSuccess("Your donation request has been updated successfully.");

      setTimeout(() => {
        router.push("/dashboard/my-donation-requests");
      }, 900);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update your donation request."
      );
    } finally {
      setSaving(false);
    }
  }

  if (sessionLoading || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f8fa]">
        <p className="font-semibold text-gray-500">
          Loading donation request...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f8fa] px-5 py-10 text-gray-900">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/dashboard/my-donation-requests"
          className="text-sm font-semibold text-[#991b1b] hover:underline"
        >
          ← Back to My Donation Requests
        </Link>

        <div className="mt-6 rounded-2xl border bg-white p-6 shadow-sm sm:p-9">
          <p className="text-xs font-bold uppercase tracking-widest text-[#991b1b]">
            Manage Request
          </p>
          <h1 className="mt-2 text-3xl font-extrabold">
            Edit Donation Request
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Update the recipient and donation details below.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
              {error.includes("authorized") ||
              error.includes("Only pending") ? (
                <div className="mt-3">
                  <Link
                    href="/dashboard/my-donation-requests"
                    className="font-bold underline"
                  >
                    Return to your requests
                  </Link>
                </div>
              ) : null}
            </div>
          )}

          {success && (
            <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-700">
              {success}
            </div>
          )}

          {!error.includes("authorized") &&
            !error.includes("Only pending") && (
              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                <div>
                  <label className="text-sm font-semibold">
                    Recipient Name *
                  </label>
                  <input
                    required
                    value={form.recipientName}
                    onChange={(event) =>
                      updateField("recipientName", event.target.value)
                    }
                    className={inputClass}
                    placeholder="Enter recipient's name"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-semibold">District *</label>
                    <select
                      required
                      value={selectedDistrictId}
                      onChange={(event) =>
                        handleDistrictChange(event.target.value)
                      }
                      className={inputClass}
                    >
                      <option value="">Select district</option>
                      {districts.map((district) => (
                        <option key={district.id} value={district.id}>
                          {district.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-semibold">Upazila *</label>
                    <select
                      required
                      value={
                        availableUpazilas.find(
                          (item) => item.name === form.recipientUpazila
                        )?.id || ""
                      }
                      onChange={(event) => {
                        const selected = availableUpazilas.find(
                          (item) => item.id === event.target.value
                        );
                        updateField("recipientUpazila", selected?.name || "");
                      }}
                      disabled={!selectedDistrictId}
                      className={inputClass}
                    >
                      <option value="">Select upazila</option>
                      {availableUpazilas.map((upazila) => (
                        <option key={upazila.id} value={upazila.id}>
                          {upazila.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold">
                    Hospital Name *
                  </label>
                  <input
                    required
                    value={form.hospitalName}
                    onChange={(event) =>
                      updateField("hospitalName", event.target.value)
                    }
                    className={inputClass}
                    placeholder="Enter hospital name"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold">
                    Full Address *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={form.fullAddress}
                    onChange={(event) =>
                      updateField("fullAddress", event.target.value)
                    }
                    className={inputClass}
                    placeholder="Enter the complete address"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold">Blood Group *</label>
                  <select
                    required
                    value={form.bloodGroup}
                    onChange={(event) =>
                      updateField("bloodGroup", event.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="">Select blood group</option>
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                      (group) => (
                        <option key={group} value={group}>
                          {group}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-semibold">
                      Donation Date *
                    </label>
                    <input
                      required
                      type="date"
                      value={form.donationDate}
                      onChange={(event) =>
                        updateField("donationDate", event.target.value)
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold">
                      Donation Time *
                    </label>
                    <input
                      required
                      type="time"
                      value={form.donationTime}
                      onChange={(event) =>
                        updateField("donationTime", event.target.value)
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold">
                    Additional Message
                  </label>
                  <textarea
                    rows={4}
                    value={form.requestMessage}
                    onChange={(event) =>
                      updateField("requestMessage", event.target.value)
                    }
                    className={inputClass}
                    placeholder="Any additional information (optional)"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving || Boolean(success)}
                  className="w-full rounded-lg bg-[#991b1b] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#7f1d1d] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving changes..." : "Save Changes"}
                </button>
              </form>
            )}
        </div>
      </div>
    </main>
  );
}


export default function EditDonationRequestPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#f8f8fa]">
          <p className="font-semibold text-gray-500">
            Loading edit page...
          </p>
        </main>
      }
    >
      <EditDonationRequestContent />
    </Suspense>
  );
}
