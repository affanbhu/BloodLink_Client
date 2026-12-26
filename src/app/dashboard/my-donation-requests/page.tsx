"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

type Status = "pending" | "inprogress" | "done" | "canceled";
type Filter = "all" | Status;

type DonationRequest = {
  _id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage?: string;
  status: Status;
  donorName?: string;
  donorEmail?: string;
};

type RequestsResponse = {
  success: boolean;
  data: DonationRequest[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All Requests" },
  { value: "pending", label: "Pending" },
  { value: "inprogress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
];

const statusStyles: Record<Status, string> = {
  pending: "bg-amber-50 text-amber-700",
  inprogress: "bg-blue-50 text-blue-700",
  done: "bg-green-50 text-green-700",
  canceled: "bg-gray-100 text-gray-600",
};

const statusLabels: Record<Status, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Done",
  canceled: "Canceled",
};

export default function MyDonationRequestsPage() {
  const router = useRouter();
  const { data: session, isPending: sessionLoading } = authClient.useSession();

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (filter !== "all") {
        params.set("status", filter);
      }

      const result = await apiRequest<RequestsResponse>(
        `/api/donation-requests/my-requests?${params.toString()}`
      );

      setRequests(result.data || []);
      setTotal(result.pagination?.total || 0);
      setTotalPages(Math.max(1, result.pagination?.totalPages || 1));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your donation requests."
      );
    } finally {
      setLoading(false);
    }
  }, [page, filter]);

  useEffect(() => {
    if (sessionLoading) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    loadRequests();
  }, [sessionLoading, session, router, loadRequests]);

  function changeFilter(value: Filter) {
    setFilter(value);
    setPage(1);
  }

  async function updateStatus(id: string, status: "done" | "canceled") {
    const confirmation =
      status === "done"
        ? "Are you sure this donation has been completed?"
        : "Are you sure you want to cancel this donation request?";

    if (!window.confirm(confirmation)) return;

    try {
      setActionId(id);
      setError("");

      await apiRequest(`/api/donation-requests/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      await loadRequests();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update request."
      );
    } finally {
      setActionId(null);
    }
  }

  async function deleteRequest(id: string) {
    if (
      !window.confirm(
        "Are you sure you want to permanently delete this donation request?"
      )
    ) {
      return;
    }

    try {
      setActionId(id);
      setError("");

      await apiRequest(`/api/donation-requests/${id}`, {
        method: "DELETE",
      });

      if (requests.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        await loadRequests();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete request."
      );
    } finally {
      setActionId(null);
    }
  }

  if (sessionLoading || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f8fa]">
        <p className="text-sm font-semibold text-gray-500">
          Loading your donation requests...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f8fa] text-gray-900">
      <header className="border-b bg-white px-5 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="text-2xl font-extrabold">
            Blood<span className="text-[#991b1b]">Link</span>
          </Link>
          <nav className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-gray-50"
            >
              Dashboard
            </Link>
            <Link
              href="/dashboard/create-donation-request"
              className="rounded-lg bg-[#991b1b] px-4 py-2 text-sm font-bold text-white hover:bg-[#7f1d1d]"
            >
              + New Request
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-9">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-[#991b1b]">
              Donor Workspace
            </p>
            <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
              My Donation Requests
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              View and manage your donation requests.
            </p>
          </div>

          <p className="text-sm font-semibold text-gray-500">
            {total} total request{total === 1 ? "" : "s"}
          </p>
        </div>

        <div className="mt-7 flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.value}
              onClick={() => changeFilter(item.value)}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                filter === item.value
                  ? "bg-[#991b1b] text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:border-red-300 hover:text-[#991b1b]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
            <button
              onClick={loadRequests}
              className="ml-3 font-bold underline"
            >
              Try again
            </button>
          </div>
        )}

        <div className="mt-6 overflow-hidden rounded-xl border bg-white shadow-sm">
          {requests.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <h2 className="text-lg font-bold">No requests found</h2>
              <p className="mt-2 text-sm text-gray-500">
                {filter === "all"
                  ? "You have not created any donation requests yet."
                  : `You do not have any ${filter} requests.`}
              </p>
              {filter === "all" && (
                <Link
                  href="/dashboard/create-donation-request"
                  className="mt-5 inline-flex rounded-lg bg-[#991b1b] px-5 py-3 text-sm font-bold text-white hover:bg-[#7f1d1d]"
                >
                  Create your first request
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-4 py-4">Recipient</th>
                    <th className="px-4 py-4">Location</th>
                    <th className="px-4 py-4">Donation date</th>
                    <th className="px-4 py-4">Time</th>
                    <th className="px-4 py-4">Blood group</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-4 py-4">Donor information</th>
                    <th className="px-4 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {requests.map((request) => (
                    <tr key={request._id} className="align-top">
                      <td className="px-4 py-4">
                        <p className="font-bold">{request.recipientName}</p>
                        <p className="mt-1 text-xs text-gray-500">
                          {request.hospitalName}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {request.recipientDistrict}
                        <p className="mt-1 text-xs text-gray-500">
                          {request.recipientUpazila}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {request.donationDate}
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {request.donationTime}
                      </td>

                      <td className="px-4 py-4 font-extrabold text-[#991b1b]">
                        {request.bloodGroup}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${statusStyles[request.status]}`}
                        >
                          {statusLabels[request.status]}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-gray-600">
                        {request.status === "inprogress" ? (
                          <>
                            <p className="font-semibold">
                              {request.donorName || "Donor accepted"}
                            </p>
                            <p className="mt-1 text-xs">
                              {request.donorEmail || "Email unavailable"}
                            </p>
                          </>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-2">
                          <Link
                            href={`/donation-requests/${request._id}`}
                            className="rounded-lg border px-3 py-2 text-xs font-semibold hover:border-[#991b1b] hover:text-[#991b1b]"
                          >
                            View
                          </Link>

                          {request.status === "pending" && (
                            <>
                              <Link
                                href={`/dashboard/edit-donation-request/${request._id}`}
                                className="rounded-lg border px-3 py-2 text-xs font-semibold hover:border-[#991b1b] hover:text-[#991b1b]"
                              >
                                Edit
                              </Link>
                              <button
                                disabled={actionId === request._id}
                                onClick={() => deleteRequest(request._id)}
                                className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50"
                              >
                                Delete
                              </button>
                            </>
                          )}

                          {request.status === "inprogress" && (
                            <>
                              <button
                                disabled={actionId === request._id}
                                onClick={() =>
                                  updateStatus(request._id, "done")
                                }
                                className="rounded-lg bg-green-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
                              >
                                Done
                              </button>
                              <button
                                disabled={actionId === request._id}
                                onClick={() =>
                                  updateStatus(request._id, "canceled")
                                }
                                className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-sm text-gray-500">
              Page {page} of {totalPages} · {total} requests
            </p>

            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((previous) => previous - 1)}
                className="rounded-lg border bg-white px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((previous) => previous + 1)}
                className="rounded-lg border bg-white px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}

        <div className="mt-8">
          <Link
            href="/dashboard"
            className="text-sm font-semibold text-[#991b1b] hover:underline"
          >
            ← Back to dashboard
          </Link>
        </div>
      </section>
    </main>
  );
}
