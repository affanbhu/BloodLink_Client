
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";

type RequestStatus = "Pending" | "In Progress" | "Done" | "Canceled";

type FundingStatsResponse = {
  success: boolean;
  data: {
    funding: {
      totalAmount: number;
      totalTransactions: number;
    };
  };
};

type DonationRequest = {
  id: number;
  recipient: string;
  bloodGroup: string;
  hospital: string;
  district: string;
  upazila: string;
  address: string;
  date: string;
  time: string;
  message: string;
  requester: string;
  status: RequestStatus;
  donor?: string;
};

const initialRequests: DonationRequest[] = [
  {
    id: 201,
    recipient: "Mohammad Ali",
    bloodGroup: "O+",
    hospital: "Narsingdi District Hospital",
    district: "Narsingdi",
    upazila: "Narsingdi Sadar",
    address: "Hospital Road, Narsingdi",
    date: "2026-12-25",
    time: "10:00 AM",
    message: "Urgently need blood for a scheduled operation.",
    requester: "Karim Ahmed",
    status: "Pending",
  },
  {
    id: 202,
    recipient: "Sadia Begum",
    bloodGroup: "A+",
    hospital: "Dhaka Medical College Hospital",
    district: "Dhaka",
    upazila: "Shahbag",
    address: "Secretariat Road, Dhaka",
    date: "2026-12-26",
    time: "11:30 AM",
    message: "Blood needed for a family member.",
    requester: "Rahim Ahmed",
    status: "In Progress",
    donor: "Sadia Rahman",
  },
  {
    id: 203,
    recipient: "Hasan Mahmud",
    bloodGroup: "B+",
    hospital: "Gazipur General Hospital",
    district: "Gazipur",
    upazila: "Gazipur Sadar",
    address: "Hospital Road, Gazipur",
    date: "2026-12-20",
    time: "09:00 AM",
    message: "Patient needs blood support.",
    requester: "Nusrat Jahan",
    status: "Done",
    donor: "Fahim Islam",
  },
  {
    id: 204,
    recipient: "Nusrat Jahan",
    bloodGroup: "AB+",
    hospital: "Square Hospital",
    district: "Dhaka",
    upazila: "Panthapath",
    address: "West Panthapath, Dhaka",
    date: "2026-12-28",
    time: "02:00 PM",
    message: "Please help with an urgent donation.",
    requester: "Ayesha Akter",
    status: "Pending",
  },
  {
    id: 205,
    recipient: "Jamal Uddin",
    bloodGroup: "O-",
    hospital: "Narsingdi Sadar Hospital",
    district: "Narsingdi",
    upazila: "Narsingdi Sadar",
    address: "Sadar Road, Narsingdi",
    date: "2026-12-22",
    time: "08:30 AM",
    message: "Blood required for emergency treatment.",
    requester: "Sabbir Hossain",
    status: "Canceled",
  },
];

const statuses: RequestStatus[] = [
  "Pending",
  "In Progress",
  "Done",
  "Canceled",
];

const statusColors: Record<RequestStatus, string> = {
  Pending: "bg-amber-50 text-amber-700",
  "In Progress": "bg-blue-50 text-blue-700",
  Done: "bg-green-50 text-green-700",
  Canceled: "bg-gray-100 text-gray-600",
};

export default function VolunteerDashboardPage() {
  const [requests, setRequests] = useState(initialRequests);
  const [fundingAmount, setFundingAmount] = useState(0);
  const [fundingTransactions, setFundingTransactions] = useState(0);
  const [fundingLoading, setFundingLoading] = useState(true);

  useEffect(() => {
    apiRequest<FundingStatsResponse>("/api/users/admin/stats")
      .then((result) => {
        setFundingAmount(result.data.funding.totalAmount);
        setFundingTransactions(result.data.funding.totalTransactions);
      })
      .catch((error) => {
        console.error("Could not load funding statistics:", error);
      })
      .finally(() => setFundingLoading(false));
  }, []);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const itemsPerPage = 4;

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const term = search.toLowerCase();

      const matchesSearch =
        request.recipient.toLowerCase().includes(term) ||
        request.hospital.toLowerCase().includes(term) ||
        request.district.toLowerCase().includes(term) ||
        request.bloodGroup.toLowerCase().includes(term) ||
        request.requester.toLowerCase().includes(term);

      const matchesStatus =
        activeFilter === "All" || request.status === activeFilter;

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
    (request) => request.status === "Pending"
  ).length;

  const inProgressCount = requests.filter(
    (request) => request.status === "In Progress"
  ).length;

  const completedCount = requests.filter(
    (request) => request.status === "Done"
  ).length;

  const canceledCount = requests.filter(
    (request) => request.status === "Canceled"
  ).length;

  function updateStatus(id: number, status: RequestStatus) {
    setRequests((previous) =>
      previous.map((request) =>
        request.id === id ? { ...request, status } : request
      )
    );
  }

  function selectFilter(filter: string) {
    setActiveFilter(filter);
    setCurrentPage(1);
  }

  function acceptRequest(id: number) {
    updateStatus(id, "In Progress");
  }

  return (
    <main className="min-h-screen bg-[#F8F9FB] text-[#202124]">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <aside className="w-full border-b border-gray-200 bg-white lg:w-64 lg:border-r lg:border-b-0">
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
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#B91C1C] text-sm font-bold text-white">
                  VO
                </div>
                <div>
                  <p className="text-sm font-bold">Volunteer Member</p>
                  <p className="text-xs text-gray-500">Demo volunteer account</p>
                </div>
              </div>
            </div>

            <p className="mb-3 px-3 text-xs font-bold uppercase tracking-widest text-gray-400">
              Volunteer Menu
            </p>

            <div className="space-y-1">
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
            </div>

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
              href="/profile"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-sm font-extrabold text-[#B91C1C]"
            >
              V
            </Link>
          </header>

          <div className="mx-auto max-w-7xl p-5 sm:p-8">
            <section id="overview">
              <div className="mb-7">
                <h2 className="text-xl font-extrabold">
                  Welcome, Volunteer!
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Thank you for helping connect blood donors with people in need.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                {[
                  {
                    label: "Total Requests",
                    value: requests.length,
                    icon: "♡",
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
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-gray-500">
                        {stat.label}
                      </p>
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg font-bold ${stat.color}`}
                      >
                        {stat.icon}
                      </span>
                    </div>
                    <p className="mt-4 text-3xl font-extrabold">
                      {stat.value}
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
                <div className="rounded-2xl border border-gray-200 bg-white p-5">
                  <h3 className="font-extrabold">Request Status Summary</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Overview of current donation requests
                  </p>

                  <div className="mt-5 space-y-5">
                    {[
                      { label: "Pending", count: pendingCount },
                      { label: "In Progress", count: inProgressCount },
                      { label: "Completed", count: completedCount },
                      { label: "Canceled", count: canceledCount },
                    ].map((item) => (
                      <div key={item.label}>
                        <div className="mb-2 flex justify-between text-sm">
                          <span className="font-medium text-gray-600">
                            {item.label}
                          </span>
                          <span className="font-bold">{item.count}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                          <div
                            className="h-full rounded-full bg-[#B91C1C]"
                            style={{
                              width: `${
                                requests.length
                                  ? (item.count / requests.length) * 100
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5">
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
                    Review requests and help coordinate donations.
                  </p>
                </div>

                <span className="text-sm font-semibold text-gray-500">
                  {filteredRequests.length} request(s) found
                </span>
              </div>

              <div className="mb-5 grid gap-3 md:grid-cols-2">
                <input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search recipient, hospital, district..."
                  className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#B91C1C]"
                />

                <select
                  value={activeFilter}
                  onChange={(event) => selectFilter(event.target.value)}
                  className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-[#B91C1C]"
                >
                  <option value="All">All Request Statuses</option>
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-4">
                {visibleRequests.map((request) => (
                  <article
                    key={request.id}
                    className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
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
                            {request.status}
                          </span>
                        </div>

                        <h3 className="text-lg font-extrabold">
                          {request.recipient}
                        </h3>

                        <p className="mt-1 text-sm text-gray-600">
                          {request.hospital}
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                          {request.district}, {request.upazila}
                        </p>

                        <p className="mt-2 text-sm text-gray-500">
                          <strong>Date:</strong> {request.date}
                          <span className="mx-2">·</span>
                          <strong>Time:</strong> {request.time}
                        </p>

                        <button
                          onClick={() =>
                            setExpandedId(
                              expandedId === request.id ? null : request.id
                            )
                          }
                          className="mt-4 text-sm font-bold text-[#B91C1C] hover:underline"
                        >
                          {expandedId === request.id
                            ? "Hide request details ↑"
                            : "View request details ↓"}
                        </button>

                        {expandedId === request.id && (
                          <div className="mt-4 rounded-xl bg-gray-50 p-4">
                            <p className="text-sm text-gray-600">
                              <strong>Full address:</strong> {request.address}
                            </p>
                            <p className="mt-2 text-sm text-gray-600">
                              <strong>Requester:</strong> {request.requester}
                            </p>
                            <p className="mt-2 text-sm leading-6 text-gray-600">
                              <strong>Message:</strong> {request.message}
                            </p>
                            {request.donor && (
                              <p className="mt-2 text-sm text-gray-600">
                                <strong>Donor:</strong> {request.donor}
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 lg:w-48">
                        {request.status === "Pending" && (
                          <button
                            onClick={() => acceptRequest(request.id)}
                            className="rounded-xl bg-[#B91C1C] px-4 py-3 text-sm font-bold text-white hover:bg-red-800"
                          >
                            Accept Request
                          </button>
                        )}

                        {request.status === "In Progress" && (
                          <>
                            <button
                              onClick={() =>
                                updateStatus(request.id, "Done")
                              }
                              className="rounded-xl bg-green-600 px-4 py-3 text-sm font-bold text-white hover:bg-green-700"
                            >
                              Mark as Done
                            </button>
                            <button
                              onClick={() =>
                                updateStatus(request.id, "Canceled")
                              }
                              className="rounded-xl border border-gray-200 px-4 py-3 text-sm font-bold text-gray-600 hover:border-red-400 hover:text-red-600"
                            >
                              Cancel Request
                            </button>
                          </>
                        )}

                        {(request.status === "Done" ||
                          request.status === "Canceled") && (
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

              {filteredRequests.length > itemsPerPage && (
                <div className="mt-6 flex items-center justify-between">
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

            <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
              <strong>Demo mode:</strong> These sample donation requests are
              not connected to MongoDB. Status changes are temporary and reset
              when the page is refreshed. Real volunteer permissions and
              database updates must be connected before deployment.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
