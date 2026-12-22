
"use client";

import { useMemo, useState } from "react";

type DonationRequest = {
  id: number;
  recipient: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  hospital: string;
  address: string;
  date: string;
  time: string;
  message: string;
  requester: string;
  status: "Pending" | "In Progress";
};

const demoRequests: DonationRequest[] = [
  {
    id: 1,
    recipient: "Karim Ahmed",
    bloodGroup: "O+",
    district: "Narsingdi",
    upazila: "Narsingdi Sadar",
    hospital: "Narsingdi Sadar Hospital",
    address: "Hospital Road, Narsingdi",
    date: "2026-12-24",
    time: "10:00 AM",
    message: "Urgently looking for a voluntary blood donor.",
    requester: "Rahim Ahmed",
    status: "Pending",
  },
  {
    id: 2,
    recipient: "Fatema Begum",
    bloodGroup: "A+",
    district: "Dhaka",
    upazila: "Dhanmondi",
    hospital: "Popular Medical College Hospital",
    address: "Dhanmondi, Dhaka",
    date: "2026-12-25",
    time: "11:30 AM",
    message: "Blood is needed for a scheduled medical procedure.",
    requester: "Sadia Islam",
    status: "Pending",
  },
  {
    id: 3,
    recipient: "Hasan Mahmud",
    bloodGroup: "B+",
    district: "Narsingdi",
    upazila: "Madhabdi",
    hospital: "Madhabdi General Hospital",
    address: "Madhabdi, Narsingdi",
    date: "2026-12-26",
    time: "09:00 AM",
    message: "Looking for a donor. Please contact the requester.",
    requester: "Nusrat Jahan",
    status: "Pending",
  },
  {
    id: 4,
    recipient: "Nadia Akter",
    bloodGroup: "AB+",
    district: "Gazipur",
    upazila: "Tongi",
    hospital: "Tongi General Hospital",
    address: "Tongi, Gazipur",
    date: "2026-12-27",
    time: "02:00 PM",
    message: "A voluntary donor is requested.",
    requester: "Mehedi Hasan",
    status: "Pending",
  },
  {
    id: 5,
    recipient: "Imran Hossain",
    bloodGroup: "O-",
    district: "Dhaka",
    upazila: "Uttara",
    hospital: "Uttara Adhunik Medical College Hospital",
    address: "Uttara, Dhaka",
    date: "2026-12-28",
    time: "08:30 AM",
    message: "Urgent request for a compatible blood donor.",
    requester: "Tanvir Rahman",
    status: "In Progress",
  },
  {
    id: 6,
    recipient: "Rokeya Khatun",
    bloodGroup: "B-",
    district: "Narsingdi",
    upazila: "Palash",
    hospital: "Palash Upazila Health Complex",
    address: "Palash, Narsingdi",
    date: "2026-12-29",
    time: "12:00 PM",
    message: "Please help us find a voluntary donor.",
    requester: "Mim Akter",
    status: "Pending",
  },
];

const bloodGroups = ["All", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function DonationRequestsPage() {
  const [selectedGroup, setSelectedGroup] = useState("All");
  const [selectedDistrict, setSelectedDistrict] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedRequest, setSelectedRequest] =
    useState<DonationRequest | null>(null);

  const pendingRequests = useMemo(() => {
    return demoRequests.filter((request) => {
      const matchesGroup =
        selectedGroup === "All" || request.bloodGroup === selectedGroup;

      const matchesDistrict =
        selectedDistrict === "All" ||
        request.district === selectedDistrict;

      const searchText = search.toLowerCase();

      const matchesSearch =
        request.recipient.toLowerCase().includes(searchText) ||
        request.hospital.toLowerCase().includes(searchText) ||
        request.district.toLowerCase().includes(searchText) ||
        request.upazila.toLowerCase().includes(searchText);

      return (
        request.status === "Pending" &&
        matchesGroup &&
        matchesDistrict &&
        matchesSearch
      );
    });
  }, [selectedGroup, selectedDistrict, search]);

  return (
    <main className="min-h-screen bg-[#fafafa] text-[#202124]">
      <nav className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <a href="/" className="text-2xl font-extrabold tracking-tight text-[#991b1b]">
            BloodLink<span className="text-gray-900">.</span>
          </a>

          <div className="flex items-center gap-4 text-sm font-medium">
            <a href="/" className="text-gray-600 hover:text-red-700">
              Home
            </a>
            <a href="/search" className="text-gray-600 hover:text-red-700">
              Find Donors
            </a>
            <a
              href="/login"
              className="rounded-full bg-[#991b1b] px-5 py-2.5 text-white"
            >
              Login
            </a>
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
            <a
              href="/donation-requests/create"
              className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#991b1b] transition hover:bg-red-50"
            >
              + Create a Request
            </a>
            <a
              href="/search"
              className="rounded-xl border border-red-300 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-800"
            >
              Find Blood Donors
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Pending requests</p>
            <p className="mt-2 text-3xl font-extrabold text-[#991b1b]">
              {demoRequests.filter((r) => r.status === "Pending").length}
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
            Search and filter pending requests by blood group or location.
          </p>
        </div>

        <div className="mb-8 grid gap-4 rounded-2xl border border-gray-200 bg-white p-5 md:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Search
            </label>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Recipient, hospital or location"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-red-600"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Blood group
            </label>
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
            <label className="mb-2 block text-sm font-semibold">
              District
            </label>
            <select
              value={selectedDistrict}
              onChange={(event) => setSelectedDistrict(event.target.value)}
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-red-600"
            >
              <option value="All">All districts</option>
              <option value="Narsingdi">Narsingdi</option>
              <option value="Dhaka">Dhaka</option>
              <option value="Gazipur">Gazipur</option>
            </select>
          </div>
        </div>

        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-bold">Available requests</h3>
          <span className="text-sm text-gray-500">
            {pendingRequests.length} found
          </span>
        </div>

        {pendingRequests.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <div className="text-4xl">♥</div>
            <h3 className="mt-4 text-lg font-bold">No requests found</h3>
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
                key={request.id}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Recipient
                    </p>
                    <h3 className="mt-1 text-lg font-bold">
                      {request.recipient}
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
                      {request.upazila}, {request.district}
                    </span>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-red-700">✚</span>
                    <span className="text-gray-600">{request.hospital}</span>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-red-700">▦</span>
                    <span className="text-gray-600">
                      {request.date} · {request.time}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                    Pending
                  </span>
                  <button
                    onClick={() => setSelectedRequest(request)}
                    className="text-sm font-bold text-red-700 hover:underline"
                  >
                    View details →
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="text-sm leading-6 text-amber-900">
            <strong>Demo notice:</strong> These sample requests are fictional
            and are provided only to demonstrate the interface. They are not
            real patient records or verified medical requests.
          </p>
        </div>
      </section>

      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedRequest(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-red-700">
                  Request details
                </p>
                <h2 id="request-title" className="mt-2 text-2xl font-extrabold">
                  {selectedRequest.recipient}
                </h2>
              </div>
              <button
                onClick={() => setSelectedRequest(null)}
                aria-label="Close details"
                className="rounded-full bg-gray-100 px-3 py-2 text-gray-600 hover:bg-gray-200"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 rounded-2xl bg-red-50 p-5 text-center">
              <p className="text-sm font-medium text-red-700">Required blood group</p>
              <p className="mt-1 text-4xl font-extrabold text-red-800">
                {selectedRequest.bloodGroup}
              </p>
            </div>

            <div className="mt-6 space-y-4 text-sm">
              <p><strong>District:</strong> {selectedRequest.district}</p>
              <p><strong>Upazila:</strong> {selectedRequest.upazila}</p>
              <p><strong>Hospital:</strong> {selectedRequest.hospital}</p>
              <p><strong>Address:</strong> {selectedRequest.address}</p>
              <p><strong>Donation date:</strong> {selectedRequest.date}</p>
              <p><strong>Preferred time:</strong> {selectedRequest.time}</p>
              <p><strong>Requester:</strong> {selectedRequest.requester}</p>
              <p><strong>Message:</strong> {selectedRequest.message}</p>
            </div>

            <div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">
              This is a fictional demonstration request. Donor acceptance and
              contact details will be connected to the backend later.
            </div>

            <a
              href="/login"
              className="mt-5 block rounded-xl bg-[#991b1b] px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-[#7f1d1d]"
            >
              Login to respond as a donor
            </a>
          </div>
        </div>
      )}

      <footer className="border-t border-gray-200 bg-white px-5 py-7 text-center text-sm text-gray-500">
        © 2026 BloodLink. Connecting donors, saving lives.
      </footer>
    </main>
  );
}
