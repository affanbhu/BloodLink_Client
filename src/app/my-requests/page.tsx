
"use client";

import Link from "next/link";
import { useState } from "react";

type Status = "pending" | "inprogress" | "done" | "canceled";

type DonationRequest = {
  id: number;
  recipient: string;
  bloodGroup: string;
  hospital: string;
  district: string;
  date: string;
  status: Status;
};

const initialRequests: DonationRequest[] = [
  {
    id: 1,
    recipient: "Karim Ahmed",
    bloodGroup: "O+",
    hospital: "Narsingdi District Hospital",
    district: "Narsingdi",
    date: "2026-12-28",
    status: "pending",
  },
  {
    id: 2,
    recipient: "Sadia Rahman",
    bloodGroup: "A+",
    hospital: "Dhaka Medical College Hospital",
    district: "Dhaka",
    date: "2026-12-25",
    status: "inprogress",
  },
  {
    id: 3,
    recipient: "Hasan Mahmud",
    bloodGroup: "B+",
    hospital: "Narsingdi Sadar Hospital",
    district: "Narsingdi",
    date: "2026-12-18",
    status: "done",
  },
  {
    id: 4,
    recipient: "Nusrat Jahan",
    bloodGroup: "AB+",
    hospital: "Square Hospital",
    district: "Dhaka",
    date: "2026-12-15",
    status: "canceled",
  },
];

const filters = ["all", "pending", "inprogress", "done", "canceled"];

const statusLabels: Record<Status, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Completed",
  canceled: "Canceled",
};

export default function MyRequestsPage() {
  const [requests, setRequests] = useState(initialRequests);
  const [activeFilter, setActiveFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editRecipient, setEditRecipient] = useState("");
  const [editHospital, setEditHospital] = useState("");

  const itemsPerPage = 3;

  const filteredRequests =
    activeFilter === "all"
      ? requests
      : requests.filter((request) => request.status === activeFilter);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRequests.length / itemsPerPage)
  );

  const visibleRequests = filteredRequests.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  function changeFilter(filter: string) {
    setActiveFilter(filter);
    setCurrentPage(1);
  }

  function updateStatus(id: number, status: Status) {
    setRequests((previous) =>
      previous.map((request) =>
        request.id === id ? { ...request, status } : request
      )
    );
  }

  function deleteRequest(id: number) {
    if (!window.confirm("Are you sure you want to delete this request?")) {
      return;
    }

    setRequests((previous) =>
      previous.filter((request) => request.id !== id)
    );
    setEditingId(null);
    setCurrentPage(1);
  }

  function startEditing(request: DonationRequest) {
    setEditingId(request.id);
    setEditRecipient(request.recipient);
    setEditHospital(request.hospital);
  }

  function saveEdit(id: number) {
    if (!editRecipient.trim() || !editHospital.trim()) {
      alert("Please fill in both fields.");
      return;
    }

    setRequests((previous) =>
      previous.map((request) =>
        request.id === id
          ? {
              ...request,
              recipient: editRecipient.trim(),
              hospital: editHospital.trim(),
            }
          : request
      )
    );

    setEditingId(null);
  }

  const countByStatus = (status: string) =>
    status === "all"
      ? requests.length
      : requests.filter((request) => request.status === status).length;

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-[#202124]">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Link href="/" className="text-2xl font-extrabold tracking-tight text-[#B91C1C]">
            BloodLink<span className="text-gray-900">.</span>
          </Link>
          <nav className="flex items-center gap-5 text-sm font-semibold">
            <Link href="/dashboard" className="text-gray-600 hover:text-[#B91C1C]">
              Dashboard
            </Link>
            <Link href="/profile" className="text-gray-600 hover:text-[#B91C1C]">
              Profile
            </Link>
            <Link href="/donation-requests/create" className="rounded-lg bg-[#B91C1C] px-4 py-2.5 text-white hover:bg-[#991B1B]">
              + New Request
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-widest text-[#B91C1C]">
              Donor Dashboard
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              My Donation Requests
            </h1>
            <p className="mt-2 text-gray-500">
              Manage and track your blood donation requests.
            </p>
          </div>
          <Link
            href="/donation-requests/create"
            className="inline-flex items-center justify-center rounded-xl bg-[#B91C1C] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#991B1B]"
          >
            + Create Donation Request
          </Link>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { label: "Total Requests", value: requests.length },
            { label: "Pending", value: countByStatus("pending") },
            { label: "In Progress", value: countByStatus("inprogress") },
            { label: "Completed", value: countByStatus("done") },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">{item.label}</p>
              <p className="mt-2 text-3xl font-extrabold">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => changeFilter(filter)}
              className={`rounded-full px-4 py-2 text-sm font-semibold capitalize transition ${
                activeFilter === filter
                  ? "bg-[#B91C1C] text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:border-[#B91C1C] hover:text-[#B91C1C]"
              }`}
            >
              {filter === "all" ? "All Requests" : statusLabels[filter as Status]}
              <span className="ml-2 opacity-75">({countByStatus(filter)})</span>
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 className="font-bold">Request History</h2>
            <span className="text-sm text-gray-500">
              {filteredRequests.length} request(s)
            </span>
          </div>

          {visibleRequests.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <p className="text-lg font-bold">No requests found</p>
              <p className="mt-2 text-sm text-gray-500">
                There are no requests in this category yet.
              </p>
              <Link href="/donation-requests/create" className="mt-5 inline-block font-bold text-[#B91C1C]">
                Create a request →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {visibleRequests.map((request) => (
                <article key={request.id} className="p-5 sm:p-6">
                  {editingId === request.id ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="text-sm font-semibold">
                        Recipient name
                        <input
                          value={editRecipient}
                          onChange={(event) => setEditRecipient(event.target.value)}
                          className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-[#B91C1C]"
                        />
                      </label>
                      <label className="text-sm font-semibold">
                        Hospital
                        <input
                          value={editHospital}
                          onChange={(event) => setEditHospital(event.target.value)}
                          className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-[#B91C1C]"
                        />
                      </label>
                      <div className="flex gap-2 sm:col-span-2">
                        <button onClick={() => saveEdit(request.id)} className="rounded-lg bg-[#B91C1C] px-4 py-2 text-sm font-bold text-white">
                          Save Changes
                        </button>
                        <button onClick={() => setEditingId(null)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-bold">
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div>
                          <div className="mb-2 flex flex-wrap items-center gap-3">
                            <span className="rounded-lg bg-red-50 px-3 py-1.5 text-lg font-extrabold text-[#B91C1C]">
                              {request.bloodGroup}
                            </span>
                            <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                              request.status === "pending"
                                ? "bg-amber-50 text-amber-700"
                                : request.status === "inprogress"
                                ? "bg-blue-50 text-blue-700"
                                : request.status === "done"
                                ? "bg-green-50 text-green-700"
                                : "bg-gray-100 text-gray-600"
                            }`}>
                              {statusLabels[request.status]}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold">{request.recipient}</h3>
                          <p className="mt-1 text-sm text-gray-500">{request.hospital}</p>
                          <p className="mt-1 text-sm text-gray-500">{request.district} · {request.date}</p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {request.status === "pending" && (
                            <button onClick={() => startEditing(request)} className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold hover:border-[#B91C1C] hover:text-[#B91C1C]">
                              Edit
                            </button>
                          )}
                          {request.status === "inprogress" && (
                            <>
                              <button onClick={() => updateStatus(request.id, "done")} className="rounded-lg bg-green-600 px-3 py-2 text-sm font-bold text-white hover:bg-green-700">
                                Mark Done
                              </button>
                              <button onClick={() => updateStatus(request.id, "canceled")} className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold hover:border-red-500 hover:text-red-600">
                                Cancel
                              </button>
                            </>
                          )}
                          {request.status !== "inprogress" && (
                            <button onClick={() => deleteRequest(request.id)} className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-600 hover:border-red-500 hover:text-red-600">
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </article>
              ))}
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
                onClick={() => setCurrentPage((page) => page - 1)}
                className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
                className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}

        <p className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
          Demo mode: These sample requests are not connected to MongoDB. Changes
          made here are temporary and will reset when the page is refreshed.
        </p>
      </section>
    </main>
  );
}
