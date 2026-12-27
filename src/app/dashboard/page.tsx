"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import AdminHome from "./admin-home";

type Status = "pending" | "inprogress" | "done" | "canceled";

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
  status: Status;
  donorName?: string;
  donorEmail?: string;
};

type Profile = {
  id: string;
  name: string;
  email: string;
  role?: string;
  status?: string;
  bloodGroup?: string;
};

type RequestsResponse = {
  success: boolean;
  data: DonationRequest[];
};

type ProfileResponse = {
  success: boolean;
  data: Profile;
};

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

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending: sessionLoading } = authClient.useSession();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const profileResult = await apiRequest<ProfileResponse>("/api/users/me");
      setProfile(profileResult.data);

      const role = profileResult.data.role?.toLowerCase();

      if (role === "admin" || role === "volunteer") {
        setRequests([]);
        return;
      }

      const requestsResult = await apiRequest<RequestsResponse>(
        "/api/donation-requests/my-requests?page=1&limit=3"
      );
      setRequests(requestsResult.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load your dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (sessionLoading) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    loadDashboard();
  }, [sessionLoading, session, router, loadDashboard]);

  async function updateStatus(id: string, status: "done" | "canceled") {
    const message =
      status === "done"
        ? "Mark this donation request as completed?"
        : "Cancel this donation request?";

    if (!window.confirm(message)) return;

    try {
      setActionId(id);
      setError("");

      await apiRequest(`/api/donation-requests/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update request."
      );
    } finally {
      setActionId(null);
    }
  }

  async function deleteRequest(id: string) {
    if (!window.confirm("Are you sure you want to delete this request?")) {
      return;
    }

    try {
      setActionId(id);
      setError("");

      await apiRequest(`/api/donation-requests/${id}`, {
        method: "DELETE",
      });

      await loadDashboard();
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
          Loading your dashboard...
        </p>
      </main>
    );
  }

  const displayName = profile?.name || session?.user?.name || "Donor";

  const userRole = profile?.role?.toLowerCase();

  if (userRole === "admin" || userRole === "volunteer") {
    return <AdminHome name={displayName} role={userRole} />;
  }
  const completedCount = requests.filter(
    (request) => request.status === "done"
  ).length;

  return (
    <main className="min-h-screen bg-[#f8f8fa] text-gray-900">
      <header className="border-b bg-white px-5 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="text-2xl font-extrabold">
            Blood<span className="text-[#991b1b]">Link</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm font-semibold text-gray-600 sm:block">
              {displayName}
            </span>
            <Link
              href="/profile"
              className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-gray-50"
            >
              My Profile
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl md:grid-cols-[230px_1fr]">
        <aside className="border-b bg-white p-5 md:min-h-screen md:border-b-0 md:border-r">
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-400">
            Donor workspace
          </p>
          <nav className="flex flex-wrap gap-2 md:flex-col">
            <Link
              href="/dashboard"
              className="rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-[#991b1b]"
            >
              Overview
            </Link>
            <Link
              href="/dashboard/profile"
              className="rounded-lg px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-red-50 hover:text-[#991b1b]"
            >
              My Profile
            </Link>
            <Link
              href="/dashboard/create-donation-request"
              className="rounded-lg px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-red-50 hover:text-[#991b1b]"
            >
              Create Donation Request
            </Link>
            <Link
              href="/dashboard/my-donation-requests"
              className="rounded-lg px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-red-50 hover:text-[#991b1b]"
            >
              My Donation Requests
            </Link>
            <Link
              href="/search"
              className="rounded-lg px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-red-50 hover:text-[#991b1b]"
            >
              Find Donors
            </Link>
          </nav>
        </aside>

        <section className="min-w-0 p-5 sm:p-8">
          <p className="text-sm font-bold tracking-widest text-[#991b1b]">
            DONOR OVERVIEW
          </p>
          <h1 className="mt-2 text-3xl font-extrabold">
            Welcome, {displayName}!
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage your donation requests and track their progress.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
              <button
                onClick={loadDashboard}
                className="ml-3 font-bold underline"
              >
                Try again
              </button>
            </div>
          )}

          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Blood Group</p>
              <p className="mt-3 text-2xl font-extrabold text-[#991b1b]">
                {profile?.bloodGroup || "Not set"}
              </p>
            </div>
            <div className="rounded-xl border bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Recent Requests</p>
              <p className="mt-3 text-2xl font-extrabold">
                {requests.length}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Latest three records
              </p>
            </div>
            <div className="rounded-xl border bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Completed in Recent List</p>
              <p className="mt-3 text-2xl font-extrabold text-green-700">
                {completedCount}
              </p>
            </div>
          </div>

          {requests.length > 0 && (
            <div className="mt-8 overflow-hidden rounded-xl border bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-3 border-b p-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-bold">Recent donation requests</h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Your latest three requests
                  </p>
                </div>
                <Link
                  href="/dashboard/my-donation-requests"
                  className="text-sm font-bold text-[#991b1b] hover:underline"
                >
                  View all my requests →
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-4 py-3">Recipient</th>
                      <th className="px-4 py-3">Location</th>
                      <th className="px-4 py-3">Date & Time</th>
                      <th className="px-4 py-3">Blood</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Donor information</th>
                      <th className="px-4 py-3">Actions</th>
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
                          <br />
                          <span className="text-xs text-gray-500">
                            {request.recipientUpazila}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-gray-600">
                          {request.donationDate}
                          <br />
                          <span className="text-xs text-gray-500">
                            {request.donationTime}
                          </span>
                        </td>
                        <td className="px-4 py-4 font-extrabold text-[#991b1b]">
                          {request.bloodGroup}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${statusStyles[request.status]}`}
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
                              <Link
                                href={`/dashboard/edit-donation-request/${request._id}`}
                                className="rounded-lg border px-3 py-2 text-xs font-semibold hover:border-[#991b1b] hover:text-[#991b1b]"
                              >
                                Edit
                              </Link>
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
                            {request.status === "pending" && (
                              <button
                                disabled={actionId === request._id}
                                onClick={() => deleteRequest(request._id)}
                                className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {requests.length === 0 && !error && (
            <div className="mt-8 rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
              <h2 className="text-lg font-bold">No donation requests yet</h2>
              <p className="mt-2 text-sm text-gray-500">
                Create your first request to get started.
              </p>
              <Link
                href="/dashboard/create-donation-request"
                className="mt-5 inline-flex rounded-lg bg-[#991b1b] px-5 py-3 text-sm font-bold text-white hover:bg-[#7f1d1d]"
              >
                + Create donation request
              </Link>
            </div>
          )}

          <div className="mt-8 rounded-xl border bg-white p-5">
            <h2 className="font-bold">Quick actions</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/dashboard/create-donation-request"
                className="rounded-lg bg-[#991b1b] px-5 py-3 text-sm font-bold text-white hover:bg-[#7f1d1d]"
              >
                + Create donation request
              </Link>
              <Link
                href="/search"
                className="rounded-lg border px-5 py-3 text-sm font-semibold hover:bg-red-50"
              >
                Find blood donors
              </Link>
              <Link
                href="/dashboard/profile"
                className="rounded-lg border px-5 py-3 text-sm font-semibold hover:bg-red-50"
              >
                Update my profile
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
