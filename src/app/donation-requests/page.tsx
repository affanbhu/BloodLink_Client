"use client";
import Brand from "@/components/brand";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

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
  status: "pending" | "inprogress" | "done" | "canceled";
};

type RequestsResponse = {
  success: boolean;
  count: number;
  data: DonationRequest[];
};

const bloodGroups = [
  "All", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-",
];

export default function DonationRequestsPage() {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [selectedGroup, setSelectedGroup] = useState("All");
  const [selectedDistrict, setSelectedDistrict] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadRequests() {
      try {
        setLoading(true);
        setError("");

        const result = await apiRequest<RequestsResponse>(
          "/api/donation-requests"
        );

        if (!cancelled) {
          setRequests(
            (result.data || []).filter(
              (request) => request.status === "pending"
            )
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load donation requests."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadRequests();

    return () => {
      cancelled = true;
    };
  }, []);

  const districts = useMemo(() => {
    return [
      "All",
      ...Array.from(
        new Set(requests.map((request) => request.recipientDistrict).filter(Boolean))
      ).sort(),
    ];
  }, [requests]);

  const pendingRequests = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return requests.filter((request) => {
      const matchesGroup =
        selectedGroup === "All" || request.bloodGroup === selectedGroup;

      const matchesDistrict =
        selectedDistrict === "All" ||
        request.recipientDistrict === selectedDistrict;

      const matchesSearch =
        !searchText ||
        request.recipientName?.toLowerCase().includes(searchText) ||
        request.hospitalName?.toLowerCase().includes(searchText) ||
        request.recipientDistrict?.toLowerCase().includes(searchText) ||
        request.recipientUpazila?.toLowerCase().includes(searchText);

      return matchesGroup && matchesDistrict && matchesSearch;
    });
  }, [requests, selectedGroup, selectedDistrict, search]);

  return (
    <main className="min-h-screen bg-[#fafafa] text-[#202124]">
      <nav className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Brand />

          <div className="flex flex-wrap items-center justify-end gap-2 text-xs font-medium sm:gap-4 sm:text-sm">
            <Link href="/" className="text-gray-600 hover:text-red-700">
              Home
            </Link>
            <Link href="/search" className="text-gray-600 hover:text-red-700">
              Find Donors
            </Link>
            <Link
              href="/login"
              className="rounded-full bg-[#991b1b] px-5 py-2.5 text-white"
            >
              Login
            </Link>
          </div>
        </div>
      </nav>

      <section className="bg-[#7f1d1d] px-5 py-12 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-200">
            Community requests
          </p>
          <h1 className="mt-3 text-4xl font-extrabold md:text-5xl">
            Blood Donation Requests
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-red-100 md:text-base">
            Find people who need blood donations and discover opportunities
            to support your community.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/dashboard/create-donation-request"
              className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#991b1b] transition hover:bg-red-50"
            >
              + Create a Request
            </Link>
            <Link
              href="/search"
              className="rounded-xl border border-red-300 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-800"
            >
              Find Blood Donors
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Pending requests</p>
            <p className="mt-2 text-3xl font-extrabold text-[#991b1b]">
              {requests.length}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Blood groups</p>
            <p className="mt-2 text-3xl font-extrabold">8</p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Community</p>
            <p className="mt-2 text-3xl font-extrabold">BloodLink</p>
          </div>
        </div>

        <div className="mb-7">
          <h2 className="text-2xl font-bold">Find a donation request</h2>
          <p className="mt-2 text-sm text-gray-500">
            Search and filter real pending requests by blood group or location.
          </p>
        </div>

        <div className="mb-8 grid gap-4 rounded-2xl border border-gray-200 bg-white p-5 md:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-semibold">Search</label>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Recipient, hospital or location"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-red-600"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">Blood group</label>
            <select
              value={selectedGroup}
              onChange={(event) => setSelectedGroup(event.target.value)}
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-red-600"
            >
              {bloodGroups.map((group) => (
                <option key={group} value={group}>
                  {group === "All" ? "All blood groups" : group}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">District</label>
            <select
              value={selectedDistrict}
              onChange={(event) => setSelectedDistrict(event.target.value)}
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-red-600"
            >
              {districts.map((district) => (
                <option key={district} value={district}>
                  {district === "All" ? "All districts" : district}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-bold">Available requests</h3>
          <span className="text-sm text-gray-500">
            {pendingRequests.length} found
          </span>
        </div>

        {loading ? (
          <div className="rounded-2xl border bg-white px-6 py-16 text-center">
            <p className="font-semibold text-gray-500">
              Loading pending donation requests...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
            <h3 className="font-bold text-red-800">Unable to load requests</h3>
            <p className="mt-2 text-sm text-red-700">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-[#991b1b] px-5 py-2 text-sm font-bold text-white"
            >
              Try again
            </button>
          </div>
        ) : pendingRequests.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <div className="text-4xl">♥</div>
            <h3 className="mt-4 text-lg font-bold">No pending requests found</h3>
            <p className="mt-2 text-sm text-gray-500">
              Try changing your search or filter selections.
            </p>
            <button
              onClick={() => {
                setSelectedGroup("All");
                setSelectedDistrict("All");
                setSearch("");
              }}
              className="mt-5 font-semibold text-red-700 hover:underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {pendingRequests.map((request) => (
              <article
                key={request._id}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Recipient
                    </p>
                    <h3 className="mt-1 text-lg font-bold">
                      {request.recipientName}
                    </h3>
                  </div>
                  <span className="flex h-14 min-w-14 items-center justify-center rounded-2xl bg-red-50 px-3 text-lg font-extrabold text-red-700">
                    {request.bloodGroup}
                  </span>
                </div>

                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex gap-3">
                    <span className="text-red-700">⌖</span>
                    <span className="text-gray-600">
                      {request.recipientUpazila}, {request.recipientDistrict}
                    </span>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-red-700">✚</span>
                    <span className="text-gray-600">{request.hospitalName}</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-red-700">▦</span>
                    <span className="text-gray-600">
                      {request.donationDate} · {request.donationTime}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                    Pending
                  </span>
                  <Link
                    href={`/donation-requests/${request._id}`}
                    className="text-sm font-bold text-red-700 hover:underline"
                  >
                    View details →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-gray-200 bg-white px-5 py-7 text-center text-sm text-gray-500">
        © 2026 BloodLink. Connecting donors, saving lives.
      </footer>
    </main>
  );
}
