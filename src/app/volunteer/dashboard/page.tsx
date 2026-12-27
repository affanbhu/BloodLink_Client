"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";

type RequestStatus = "pending" | "inprogress" | "done" | "canceled";

type DonationRequest = {
  _id: string;
  requesterName: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage?: string;
  status: RequestStatus;
  donorName?: string;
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

type FundingStatsResponse = {
  success: boolean;
  data: {
    funding: {
      totalAmount: number;
      totalTransactions: number;
    };
  };
};

const statuses: { value: RequestStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "inprogress", label: "In Progress" },
  { value: "done", label: "Completed" },
  { value: "canceled", label: "Canceled" },
];

const statusColors: Record<RequestStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  inprogress: "bg-blue-50 text-blue-700",
  done: "bg-green-50 text-green-700",
  canceled: "bg-gray-100 text-gray-600",
};

export default function VolunteerDashboardPage() {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [totalRequests, setTotalRequests] = useState(0);
  const [fundingAmount, setFundingAmount] = useState(0);
  const [fundingTransactions, setFundingTransactions] = useState(0);

  const [loading, setLoading] = useState(true);
  const [fundingLoading, setFundingLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const itemsPerPage = 50;

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await apiRequest<RequestsResponse>(
        `/api/donation-requests/admin/all?page=1&limit=${itemsPerPage}`
      );

      setRequests(result.data);
      setTotalRequests(result.pagination.total);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load donation requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();

    apiRequest<FundingStatsResponse>("/api/users/admin/stats")
      .then((result) => {
        setFundingAmount(result.data.funding.totalAmount);
        setFundingTransactions(result.data.funding.totalTransactions);
      })
      .catch((err) => {
        console.error("Could not load funding statistics:", err);
      })
      .finally(() => setFundingLoading(false));
  }, [loadRequests]);

  const filteredRequests = useMemo(() => {
    const term = search.trim().toLowerCase();

    return requests.filter((request) => {
      const matchesSearch =
        !term ||
        request.recipientName.toLowerCase().includes(term) ||
        request.hospitalName.toLowerCase().includes(term) ||
        request.recipientDistrict.toLowerCase().includes(term) ||
        request.bloodGroup.toLowerCase().includes(term) ||
        request.requesterName.toLowerCase().includes(term);

      const matchesStatus =
        activeFilter === "all" || request.status === activeFilter;

      return matchesSearch && matchesStatus;
    });
  }, [requests, search, activeFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRequests.length / itemsPerPage)
  );

  const visibleRequests = filteredRequests.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const pendingCount = requests.filter(
    (request) => request.status === "pending"
  ).length;

  const inProgressCount = requests.filter(
    (request) => request.status === "inprogress"
  ).length;

  const completedCount = requests.filter(
    (request) => request.status === "done"
  ).length;

  const canceledCount = requests.filter(
    (request) => request.status === "canceled"
  ).length;

  async function updateStatus(id: string, status: RequestStatus) {
    setUpdatingId(id);
    setActionError("");

    try {
      await apiRequest(`/api/donation-requests/admin/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      await loadRequests();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not update request status."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  function selectFilter(filter: string) {
    setActiveFilter(filter);
    setCurrentPage(1);
  }

  const stats = [
    {
      label: "Total Requests",
      value: totalRequests,
      icon: "🩸",
      color: "bg-red-50 text-red-700",
    },
    {
      label: "Pending",
      value: pendingCount,
      icon: "◷",
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "In Progress",
      value: inProgressCount,
      icon: "↗",
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Completed",
      value: completedCount,
      icon: "✓",
      color: "bg-green-50 text-green-700",
    },
    {
      label: "Total Funding",
      value: fundingLoading
        ? "Loading..."
        : `৳${fundingAmount.toLocaleString("en-BD")}`,
      icon: "💰",
      color: "bg-amber-50 text-amber-700",
    },
  ];

  const statusSummary = [
    { label: "Pending", count: pendingCount, color: "bg-amber-500" },
    { label: "In Progress", count: inProgressCount, color: "bg-blue-500" },
    { label: "Completed", count: completedCount, color: "bg-green-500" },
    { label: "Canceled", count: canceledCount, color: "bg-gray-400" },
  ];

  return (
    <main className="min-h-screen bg-[#F8F9FB] text-[#202124]">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <aside className="w-full shrink-0 border-b border-gray-200 bg-white lg:w-64 lg:border-r lg:border-b-0">
          <div className="border-b border-gray-100 px-6 py-6">
            <Link
              href="/"
              className="text-2xl font-extrabold tracking-tight text-[#B91C1C]"
            >
              BloodLink<span className="text-gray-900">.</span>
            </Link>
            <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-gray-400">
              Volunteer Panel
            </p>
          </div>

          <div className="p-4">
            <div className="mb-5 rounded-xl bg-red-50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#B91C1C] text-lg font-bold text-white">
                  V
                </div>
                <div>
                  <p className="text-sm font-bold">Volunteer Dashboard</p>
                  <p className="text-xs text-gray-500">BloodLink Member</p>
                </div>
              </div>
            </div>

            <p className="mb-3 px-3 text-xs font-bold uppercase tracking-widest text-gray-400">
              Volunteer Menu
            </p>

            <nav className="space-y-1">
              <a
                href="#overview"
                className="block rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-[#B91C1C]"
              >
                ◫ Dashboard Overview
              </a>
              <a
                href="#requests"
                className="block rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:text-[#B91C1C]"
              >
                ♡ Manage Requests
              </a>
              <Link
                href="/dashboard/profile"
                className="block rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:text-[#B91C1C]"
              >
                👤 My Profile
              </Link>
            </nav>

            <div className="my-6 border-t border-gray-100" />

            <Link
              href="/"
              className="block rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              ← Back to Website
            </Link>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="flex flex-col justify-between gap-3 border-b border-gray-200 bg-white px-5 py-5 sm:flex-row sm:items-center sm:px-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#B91C1C]">
                BloodLink Volunteer
              </p>
              <h1 className="mt-1 text-2xl font-extrabold">
                Volunteer Dashboard
              </h1>
            </div>

            <Link
              href="/dashboard/profile"
              aria-label="Open profile"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-red-100 text-sm font-extrabold text-[#B91C1C]"
            >
              V
            </Link>
          </header>

          <div className="w-full p-4 sm:p-6 lg:p-8">
            <section id="overview">
              <div className="mb-7">
                <h2 className="text-xl font-extrabold">
                  Welcome, Volunteer!
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Help connect blood donors with people who need them.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-gray-500">
                        {stat.label}
                      </p>
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-bold ${stat.color}`}
                      >
                        {stat.icon}
                      </span>
                    </div>
                    <p className="mt-4 break-words text-2xl font-extrabold sm:text-3xl">
                      {loading && stat.label !== "Total Funding"
                        ? "..."
                        : stat.value}
                    </p>
                    {stat.label === "Total Funding" && !fundingLoading && (
                      <p className="mt-2 text-xs text-gray-500">
                        {fundingTransactions} successful transactions
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-6 grid gap-6 xl:grid-cols-2">
                <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
                  <h3 className="font-extrabold">Request Status Summary</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Live overview of donation requests
                  </p>

                  <div className="mt-5 space-y-5">
                    {statusSummary.map((item) => (
                      <div key={item.label}>
                        <div className="mb-2 flex justify-between text-sm">
                          <span className="font-medium text-gray-600">
                            {item.label}
                          </span>
                          <span className="font-bold">{loading ? "..." : item.count}</span>
                        </div>
                        <div
                          className="h-3 overflow-hidden rounded-full bg-gray-100"
                          role="progressbar"
                          aria-label={`${item.label} requests`}
                          aria-valuemin={0}
                          aria-valuemax={totalRequests}
                          aria-valuenow={item.count}
                        >
                          <div
                            className={`h-full rounded-full transition-all ${item.color}`}
                            style={{
                              width: `${
                                totalRequests
                                  ? (item.count / totalRequests) * 100
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
                  <h3 className="font-extrabold">Volunteer Responsibilities</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Your role in the BloodLink community
                  </p>

                  <div className="mt-5 space-y-4">
                    {[
                      "Review incoming donation requests.",
                      "Help coordinate donors and recipients.",
                      "Update request progress accurately.",
                      "Mark completed or canceled requests.",
                    ].map((item, index) => (
                      <div key={item} className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-50 text-xs font-bold text-[#B91C1C]">
                          {index + 1}
                        </span>
                        <p className="pt-1 text-sm leading-5 text-gray-600">
                          {item}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm leading-6 text-red-800">
                    Volunteer access does not include user account or role
                    management.
                  </div>
                </div>
              </div>
            </section>

            <section id="requests" className="mt-10 scroll-mt-6">
              <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#B91C1C]">
                    Request Management
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold">
                    Donation Requests
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Real donation requests retrieved from the database.
                  </p>
                </div>

                <span className="text-sm font-semibold text-gray-500">
                  {filteredRequests.length} of {totalRequests} loaded requests
                </span>
              </div>

              {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {error}
                  <button
                    onClick={loadRequests}
                    className="ml-3 font-bold underline"
                  >
                    Retry
                  </button>
                </div>
              )}

              {actionError && (
                <p className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  {actionError}
                </p>
              )}

              <div className="mb-5 grid gap-3 md:grid-cols-2">
                <input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search recipient, hospital, district..."
                  aria-label="Search donation requests"
                  className="min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#B91C1C]"
                />

                <select
                  value={activeFilter}
                  onChange={(event) => selectFilter(event.target.value)}
                  aria-label="Filter by request status"
                  className="min-w-0 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-[#B91C1C]"
                >
                  <option value="all">All Request Statuses</option>
                  {statuses.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              {loading ? (
                <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center text-sm text-gray-500">
                  Loading donation requests...
                </div>
              ) : (
                <div className="space-y-4">
                  {visibleRequests.map((request) => (
                    <article
                      key={request._id}
                      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
                    >
                      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                        <div className="min-w-0 flex-1">
                          <div className="mb-3 flex flex-wrap items-center gap-3">
                            <span className="rounded-lg bg-red-50 px-3 py-1.5 text-xl font-extrabold text-[#B91C1C]">
                              {request.bloodGroup}
                            </span>
                            <span
                              className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusColors[request.status]}`}
                            >
                              {statuses.find((item) => item.value === request.status)?.label}
                            </span>
                          </div>

                          <h3 className="text-lg font-extrabold">
                            {request.recipientName}
                          </h3>

                          <p className="mt-1 text-sm text-gray-600">
                            {request.hospitalName}
                          </p>

                          <p className="mt-1 text-sm text-gray-500">
                            {request.recipientDistrict},{" "}
                            {request.recipientUpazila}
                          </p>

                          <p className="mt-2 text-sm text-gray-500">
                            <strong>Date:</strong> {request.donationDate}
                            <span className="mx-2">·</span>
                            <strong>Time:</strong> {request.donationTime}
                          </p>

                          <button
                            onClick={() =>
                              setExpandedId(
                                expandedId === request._id ? null : request._id
                              )
                            }
                            className="mt-4 text-sm font-bold text-[#B91C1C] hover:underline"
                          >
                            {expandedId === request._id
                              ? "Hide request details ↑"
                              : "View request details ↓"}
                          </button>

                          {expandedId === request._id && (
                            <div className="mt-4 rounded-xl bg-gray-50 p-4">
                              <p className="break-words text-sm text-gray-600">
                                <strong>Full address:</strong>{" "}
                                {request.fullAddress}
                              </p>
                              <p className="mt-2 text-sm text-gray-600">
                                <strong>Requester:</strong>{" "}
                                {request.requesterName}
                              </p>
                              {request.requestMessage && (
                                <p className="mt-2 text-sm leading-6 text-gray-600">
                                  <strong>Message:</strong>{" "}
                                  {request.requestMessage}
                                </p>
                              )}
                              {request.donorName && (
                                <p className="mt-2 text-sm text-gray-600">
                                  <strong>Donor:</strong> {request.donorName}
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row lg:w-48 lg:flex-col">
                          {request.status === "pending" && (
                            <button
                              disabled={updatingId === request._id}
                              onClick={() =>
                                updateStatus(request._id, "inprogress")
                              }
                              className="rounded-xl bg-[#B91C1C] px-4 py-3 text-sm font-bold text-white hover:bg-red-800 disabled:opacity-50"
                            >
                              {updatingId === request._id
                                ? "Updating..."
                                : "Accept Request"}
                            </button>
                          )}

                          {request.status === "inprogress" && (
                            <>
                              <button
                                disabled={updatingId === request._id}
                                onClick={() =>
                                  updateStatus(request._id, "done")
                                }
                                className="rounded-xl bg-green-600 px-4 py-3 text-sm font-bold text-white hover:bg-green-700 disabled:opacity-50"
                              >
                                Mark as Done
                              </button>
                              <button
                                disabled={updatingId === request._id}
                                onClick={() =>
                                  updateStatus(request._id, "canceled")
                                }
                                className="rounded-xl border border-gray-200 px-4 py-3 text-sm font-bold text-gray-600 hover:border-red-400 hover:text-red-600 disabled:opacity-50"
                              >
                                Cancel Request
                              </button>
                            </>
                          )}

                          {(request.status === "done" ||
                            request.status === "canceled") && (
                            <span className="rounded-xl bg-gray-50 px-4 py-3 text-center text-sm font-semibold text-gray-500">
                              No action required
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}

                  {visibleRequests.length === 0 && (
                    <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center">
                      <h3 className="font-bold">No requests found</h3>
                      <p className="mt-2 text-sm text-gray-500">
                        Try changing your search or status filter.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {filteredRequests.length > itemsPerPage && (
                <div className="mt-6 flex items-center justify-between gap-3">
                  <p className="text-sm text-gray-500">
                    Page {currentPage} of {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <button
                      disabled={currentPage === 1}
                      onClick={() =>
                        setCurrentPage((page) => page - 1)
                      }
                      className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      disabled={currentPage === totalPages}
                      onClick={() =>
                        setCurrentPage((page) => page + 1)
                      }
                      className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </section>

            <div className="mt-8 rounded-xl border border-red-100 bg-white p-4 text-sm leading-6 text-gray-600">
              Request information and status updates are retrieved from the
              BloodLink database. Changes are saved on the server.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
