"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

type DonationRequest = {
  _id: string;
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage?: string;
  status: "pending" | "inprogress" | "done" | "canceled";
  donorName?: string;
  donorEmail?: string;
};

const statusStyles = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  inprogress: "bg-blue-50 text-blue-700 border-blue-200",
  done: "bg-green-50 text-green-700 border-green-200",
  canceled: "bg-gray-100 text-gray-600 border-gray-200",
};

const statusLabels = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Completed",
  canceled: "Canceled",
};

function DetailRow({
  label,
  value,
}: {
  label: string;
  value?: string;
}) {
  return (
    <div className="border-b border-gray-100 py-4 last:border-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold text-gray-800">
        {value || "Not provided"}
      </p>
    </div>
  );
}

function DonationRequestDetailsContent() {
  const params = useParams<{ id: string }>();
  const requestId = params.id;
  const router = useRouter();

  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDonateModal, setShowDonateModal] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const [donationError, setDonationError] = useState("");
  const [donationSuccess, setDonationSuccess] = useState("");

  useEffect(() => {
    if (sessionLoading) return;

    if (!session?.user) {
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

        if (!cancelled) {
          setRequest(result.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load donation request details."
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

  async function handleConfirmDonation() {
    if (!request || accepting) return;

    try {
      setAccepting(true);
      setDonationError("");
      setDonationSuccess("");

      const result = await apiRequest<{
        success: boolean;
        message: string;
      }>(`/api/donation-requests/${request._id}/accept`, {
        method: "PATCH",
      });

      setRequest((current) =>
        current
          ? {
              ...current,
              status: "inprogress",
              donorName: session?.user?.name || "",
              donorEmail: session?.user?.email || "",
            }
          : current
      );

      setShowDonateModal(false);
      setDonationSuccess(
        result.message || "Your donation commitment was confirmed successfully."
      );
    } catch (err) {
      setDonationError(
        err instanceof Error
          ? err.message
          : "Unable to confirm your donation."
      );
    } finally {
      setAccepting(false);
    }
  }

  if (sessionLoading || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f8fa]">
        <p className="font-semibold text-gray-500">
          Loading request details...
        </p>
      </main>
    );
  }

  if (!session?.user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f8fa]">
        <p className="font-semibold text-gray-500">
          Redirecting to login...
        </p>
      </main>
    );
  }

  if (error || !request) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f8fa] px-5">
        <div className="w-full max-w-lg rounded-2xl border bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl text-[#991b1b]">
            !
          </div>
          <h1 className="mt-4 text-xl font-extrabold">
            Request unavailable
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            {error || "We could not find this donation request."}
          </p>
          <button
            onClick={() => router.back()}
            className="mt-6 rounded-lg bg-[#991b1b] px-5 py-3 text-sm font-bold text-white hover:bg-[#7f1d1d]"
          >
            Go Back
          </button>
        </div>
      </main>
    );
  }

  const isOwnRequest = request.requesterId === session.user.id;

  return (
    <main className="min-h-screen bg-[#f8f8fa] text-gray-900">
      <header className="border-b bg-white px-5 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link href="/" className="text-2xl font-extrabold">
            Blood<span className="text-[#991b1b]">Link</span>
          </Link>

          <Link
            href="/dashboard/my-donation-requests"
            className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-gray-50"
          >
            My Requests
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-5 py-9">
        <Link
          href="/donation-requests"
          className="text-sm font-semibold text-[#991b1b] hover:underline"
        >
          ← Back to Donation Requests
        </Link>

        <div className="mt-6 overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="bg-[#991b1b] px-6 py-8 text-white sm:px-9">
            <p className="text-xs font-bold uppercase tracking-widest text-red-100">
              BloodLink · Donation Request
            </p>

            <div className="mt-4 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-3xl font-extrabold">
                  {request.recipientName}
                </h1>
                <p className="mt-2 text-sm text-red-100">
                  {request.hospitalName}
                </p>
              </div>

              <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-xl bg-white text-[#991b1b]">
                <span className="text-xs font-bold">BLOOD</span>
                <span className="text-2xl font-extrabold">
                  {request.bloodGroup}
                </span>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-9">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                  Current Status
                </p>
                <span
                  className={`mt-2 inline-flex rounded-full border px-4 py-2 text-sm font-bold ${statusStyles[request.status]}`}
                >
                  {statusLabels[request.status]}
                </span>
              </div>

              <div className="text-right">
                <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                  Request ID
                </p>
                <p className="mt-2 max-w-48 break-all text-xs font-semibold text-gray-600">
                  {request._id}
                </p>
              </div>
            </div>

            <div className="mt-7 grid gap-x-10 md:grid-cols-2">
              <div>
                <h2 className="mb-2 text-lg font-extrabold">
                  Recipient Information
                </h2>
                <DetailRow label="Recipient Name" value={request.recipientName} />
                <DetailRow label="Hospital" value={request.hospitalName} />
                <DetailRow label="District" value={request.recipientDistrict} />
                <DetailRow label="Upazila" value={request.recipientUpazila} />
                <DetailRow label="Full Address" value={request.fullAddress} />
              </div>

              <div>
                <h2 className="mb-2 text-lg font-extrabold">
                  Donation Information
                </h2>
                <DetailRow label="Blood Group" value={request.bloodGroup} />
                <DetailRow label="Donation Date" value={request.donationDate} />
                <DetailRow label="Donation Time" value={request.donationTime} />
                <DetailRow
                  label="Additional Message"
                  value={request.requestMessage || "No additional message"}
                />
              </div>
            </div>

            <div className="mt-8 grid gap-6 rounded-xl bg-gray-50 p-5 sm:grid-cols-2 sm:p-6">
              <div>
                <h2 className="font-extrabold">Requester Information</h2>
                <p className="mt-3 text-sm font-semibold text-gray-800">
                  {request.requesterName}
                </p>
                <p className="mt-1 break-all text-sm text-gray-500">
                  {request.requesterEmail}
                </p>
              </div>

              <div>
                <h2 className="font-extrabold">Donor Information</h2>
                {request.status === "inprogress" ||
                request.status === "done" ? (
                  <>
                    <p className="mt-3 text-sm font-semibold text-gray-800">
                      {request.donorName || "Donor information unavailable"}
                    </p>
                    <p className="mt-1 break-all text-sm text-gray-500">
                      {request.donorEmail || "Email unavailable"}
                    </p>
                  </>
                ) : (
                  <p className="mt-3 text-sm text-gray-500">
                    {request.status === "canceled"
                      ? "This request was canceled."
                      : "No donor has accepted this request yet."}
                  </p>
                )}
              </div>
            </div>

            {donationSuccess && (
              <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-800">
                {donationSuccess}
              </div>
            )}

            {donationError && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">
                {donationError}
              </div>
            )}

            {request.status === "pending" && !isOwnRequest && (
              <div className="mt-8 rounded-xl border border-red-100 bg-red-50 p-6">
                <h2 className="text-xl font-extrabold text-gray-900">
                  Ready to donate?
                </h2>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  Confirm your willingness to donate blood. Your name and email
                  will be shared with the requester.
                </p>
                <button
                  onClick={() => {
                    setDonationError("");
                    setShowDonateModal(true);
                  }}
                  className="mt-5 rounded-xl bg-[#991b1b] px-7 py-3 font-bold text-white transition hover:bg-[#7f1d1d]"
                >
                  Donate Now
                </button>
              </div>
            )}

            {request.status === "pending" && isOwnRequest && (
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href={`/dashboard/edit-donation-request/${request._id}`}
                  className="rounded-lg bg-[#991b1b] px-5 py-3 text-sm font-bold text-white hover:bg-[#7f1d1d]"
                >
                  Edit Request
                </Link>
                <Link
                  href="/dashboard/my-donation-requests"
                  className="rounded-lg border px-5 py-3 text-sm font-semibold hover:bg-gray-50"
                >
                  Manage My Requests
                </Link>
              </div>
            )}

            {request.status !== "pending" && (
              <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50 p-5">
                <p className="font-bold text-gray-800">
                  {request.status === "inprogress"
                    ? "A donor has already accepted this request."
                    : request.status === "done"
                      ? "This donation request has been completed."
                      : "This donation request has been canceled."}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {showDonateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-8"
          onClick={() => {
            if (!accepting) setShowDonateModal(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="donate-modal-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-red-700">
                  Donation confirmation
                </p>
                <h2
                  id="donate-modal-title"
                  className="mt-2 text-2xl font-extrabold"
                >
                  Confirm Your Donation
                </h2>
              </div>
              <button
                type="button"
                disabled={accepting}
                onClick={() => setShowDonateModal(false)}
                className="rounded-lg px-3 py-1 text-xl text-gray-400 hover:bg-gray-100 hover:text-gray-800 disabled:opacity-50"
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Please review your account information before confirming.
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Donor Name
                </label>
                <input
                  type="text"
                  readOnly
                  value={session.user.name || ""}
                  className="w-full rounded-xl border border-gray-300 bg-gray-100 px-4 py-3 text-sm text-gray-700 outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Donor Email
                </label>
                <input
                  type="email"
                  readOnly
                  value={session.user.email || ""}
                  className="w-full rounded-xl border border-gray-300 bg-gray-100 px-4 py-3 text-sm text-gray-700 outline-none"
                />
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-800">
              By confirming, you agree to be listed as the donor for this
              request. The request status will change to In Progress.
            </div>

            {donationError && (
              <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {donationError}
              </p>
            )}

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={accepting}
                onClick={() => setShowDonateModal(false)}
                className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={accepting || !session.user.name || !session.user.email}
                onClick={handleConfirmDonation}
                className="rounded-xl bg-[#991b1b] px-5 py-3 text-sm font-bold text-white hover:bg-[#7f1d1d] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {accepting ? "Confirming..." : "Confirm Donation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function DonationRequestDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#f8f8fa]">
          <p className="font-semibold text-gray-500">
            Loading request details...
          </p>
        </main>
      }
    >
      <DonationRequestDetailsContent />
    </Suspense>
  );
}
