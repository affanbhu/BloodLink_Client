"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

type RequestStatus = "pending" | "inprogress" | "done" | "canceled";

type DonationRequest = {
  _id: string;
  recipientName?: string;
  requesterName?: string;
  requesterEmail?: string;
  bloodGroup?: string;
  recipientDistrict?: string;
  recipientUpazila?: string;
  hospitalName?: string;
  fullAddress?: string;
  donationDate?: string;
  donationTime?: string;
  status: RequestStatus;
};

type RequestsResponse = {
  success: boolean;
  data: DonationRequest[];
  pagination: {
    page: number;
    total: number;
    totalPages: number;
  };
};

type ProfileResponse = {
  success: boolean;
  data: {
    role?: string;
  };
};

const statusOptions: RequestStatus[] = [
  "pending",
  "inprogress",
  "done",
  "canceled",
];

export default function AllDonationRequestsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [role, setRole] = useState<string | null>(null);
  const [roleLoading, setRoleLoading] = useState(true);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const isAdmin = role === "admin";
  const isVolunteer = role === "volunteer";

  // Verify the signed-in user's role.
  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      setRoleLoading(false);
      return;
    }

    let active = true;

    async function checkRole() {
      try {
        const result = await apiRequest<ProfileResponse>("/api/users/me");
        const userRole = result.data?.role?.toLowerCase();

        if (!active) return;

        if (userRole !== "admin" && userRole !== "volunteer") {
          router.replace("/dashboard");
          return;
        }

        setRole(userRole);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Unable to verify access.");
        router.replace("/dashboard");
      } finally {
        if (active) setRoleLoading(false);
      }
    }

    checkRole();

    return () => {
      active = false;
    };
  }, [isPending, session, router]);

  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (status !== "all") params.set("status", status);
      if (search.trim()) params.set("search", search.trim());

      const result = await apiRequest<RequestsResponse>(
        `/api/donation-requests/admin/all?${params.toString()}`
      );

      setRequests(result.data || []);
      setTotalPages(result.pagination?.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load requests.");
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    if (!roleLoading && (isAdmin || isVolunteer)) {
      loadRequests();
    }
  }, [roleLoading, isAdmin, isVolunteer, loadRequests]);

  async function updateStatus(id: string, nextStatus: RequestStatus) {
    if (!isAdmin && !isVolunteer) return;

    if (!window.confirm(`Change this request status to ${nextStatus}?`)) {
      return;
    }

    try {
      setActionId(id);
      setError("");
      setMessage("");

      await apiRequest(`/api/donation-requests/admin/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });

      setMessage("Donation request status updated.");
      await loadRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update request.");
    } finally {
      setActionId("");
    }
  }

  async function deleteRequest(id: string) {
    // Only admins may delete requests.
    if (!isAdmin) return;

    if (!window.confirm("Permanently delete this donation request?")) return;

    try {
      setActionId(id);
      setError("");
      setMessage("");

      await apiRequest(`/api/donation-requests/admin/${id}`, {
        method: "DELETE",
      });

      setMessage("Donation request deleted.");
      await loadRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete request.");
    } finally {
      setActionId("");
    }
  }

  if (isPending || roleLoading || !role || (loading && !requests.length && !error)) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        Loading donation requests...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f8fa] px-4 py-8 text-gray-900 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <Link href="/dashboard" className="font-semibold text-red-800">
          ← {isAdmin ? "Admin Dashboard" : "Volunteer Dashboard"}
        </Link>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-red-800">
              {isAdmin ? "Administration" : "Volunteer Dashboard"}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold">
              All Blood Donation Requests
            </h1>
            <p className="mt-2 text-gray-600">
              {isAdmin
                ? "Review and manage requests submitted by all users."
                : "View all donation requests and update their statuses."}
            </p>
          </div>

          <button
            onClick={loadRequests}
            className="rounded-xl border bg-white px-4 py-2 font-semibold hover:bg-gray-50"
          >
            Refresh
          </button>
        </div>

        {error && (
          <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        {message && (
          <p className="mt-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
            {message}
          </p>
        )}

        <section className="mt-6 rounded-2xl border bg-white p-4 shadow-sm">
          <div className="grid gap-3 md:grid-cols-[1fr_220px]">
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search recipient, requester or blood group..."
              className="rounded-xl border px-4 py-3 outline-none focus:border-red-700"
            />

            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border px-4 py-3"
            >
              <option value="all">All statuses</option>
              {statusOptions.map((item) => (
                <option key={item} value={item}>
                  {item === "inprogress"
                    ? "In Progress"
                    : item.charAt(0).toUpperCase() + item.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5 space-y-4">
            {requests.map((request) => (
              <article key={request._id} className="rounded-xl border p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold">
                        {request.recipientName || "Blood recipient"}
                      </h2>
                      <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-800">
                        {request.bloodGroup || "Blood group not set"}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-gray-600">
                      Requester: {request.requesterName || "Not available"}
                      {request.requesterEmail ? ` · ${request.requesterEmail}` : ""}
                    </p>

                    <p className="mt-1 text-sm text-gray-600">
                      {request.hospitalName || "Hospital not provided"}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      {[
                        request.recipientDistrict,
                        request.recipientUpazila,
                        request.fullAddress,
                      ]
                        .filter(Boolean)
                        .join(", ") || "Location not provided"}
                    </p>

                    <p className="mt-2 text-sm text-gray-500">
                      {request.donationDate || "Date not set"}
                      {request.donationTime ? ` · ${request.donationTime}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 sm:min-w-44">
                    <label className="text-xs font-semibold uppercase text-gray-500">
                      Request status
                    </label>

                    <select
                      value={request.status}
                      disabled={actionId === request._id}
                      onChange={(e) =>
                        updateStatus(
                          request._id,
                          e.target.value as RequestStatus
                        )
                      }
                      className="rounded-lg border px-3 py-2"
                    >
                      {statusOptions.map((item) => (
                        <option key={item} value={item}>
                          {item === "inprogress"
                            ? "In Progress"
                            : item.charAt(0).toUpperCase() + item.slice(1)}
                        </option>
                      ))}
                    </select>

                    {isAdmin && (
                      <button
                        disabled={actionId === request._id}
                        onClick={() => deleteRequest(request._id)}
                        className="rounded-lg bg-red-700 px-3 py-2 text-sm font-bold text-white disabled:opacity-50"
                      >
                        {actionId === request._id ? "Saving..." : "Delete Request"}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}

            {!loading && requests.length === 0 && (
              <p className="py-10 text-center text-gray-500">
                No donation requests found.
              </p>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <p className="text-sm text-gray-500">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border px-4 py-2 disabled:opacity-40"
              >
                Previous
              </button>

              <button
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border px-4 py-2 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
