"use client";

import { useState } from "react";
import Link from "next/link";

const districts = [
  "Dhaka", "Narsingdi", "Gazipur", "Narayanganj", "Cumilla",
  "Chattogram", "Sylhet", "Rajshahi", "Khulna", "Barishal",
  "Rangpur", "Mymensingh", "Bogura", "Faridpur", "Tangail",
  "Jashore", "Cox's Bazar", "Noakhali", "Feni", "Pabna",
  "Kushtia", "Dinajpur", "Brahmanbaria", "Chandpur",
  "Manikganj", "Munshiganj", "Jamalpur", "Sherpur",
  "Kishoreganj", "Madaripur", "Gopalganj", "Satkhira",
];

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function CreateDonationRequestPage() {
  const [message, setMessage] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage(
      "Your form is complete. The donation request has not been saved because backend database connection is not yet available."
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f8fa] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/dashboard"
          className="text-sm font-semibold text-[#991b1b] hover:underline"
        >
          ← Back to dashboard
        </Link>

        <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-9">
          <div className="border-b border-gray-100 pb-6">
            <p className="text-sm font-bold uppercase tracking-widest text-[#991b1b]">
              BloodLink · Donor portal
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900">
              Create donation request
            </h1>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              Provide accurate information so eligible donors can respond to
              the blood donation request.
            </p>
          </div>

          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Demo mode: this form is not connected to the database yet.
            Submitting it will not publish a real donation request.
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-8">
            <section>
              <h2 className="mb-5 text-lg font-bold text-gray-900">
                Requester information
              </h2>

              <div>
                <label htmlFor="requester" className="mb-2 block text-sm font-semibold text-gray-700">
                  Requester name
                </label>
                <input
                  id="requester"
                  value="Demo donor account"
                  readOnly
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500"
                />
                <p className="mt-1 text-xs text-gray-400">
                  This will automatically use your logged-in account after authentication is connected.
                </p>
              </div>
            </section>

            <section>
              <h2 className="mb-5 text-lg font-bold text-gray-900">
                Recipient information
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="recipientName" className="mb-2 block text-sm font-semibold text-gray-700">
                    Recipient name *
                  </label>
                  <input
                    id="recipientName"
                    name="recipientName"
                    required
                    placeholder="Enter recipient's full name"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div>
                  <label htmlFor="bloodGroup" className="mb-2 block text-sm font-semibold text-gray-700">
                    Required blood group *
                  </label>
                  <select
                    id="bloodGroup"
                    name="bloodGroup"
                    required
                    defaultValue=""
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100"
                  >
                    <option value="" disabled>Select blood group</option>
                    {bloodGroups.map((group) => (
                      <option key={group} value={group}>{group}</option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            <section>
              <h2 className="mb-5 text-lg font-bold text-gray-900">
                Donation location
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="district" className="mb-2 block text-sm font-semibold text-gray-700">
                    District *
                  </label>
                  <select
                    id="district"
                    name="district"
                    required
                    defaultValue=""
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100"
                  >
                    <option value="" disabled>Select district</option>
                    {districts.map((district) => (
                      <option key={district} value={district}>{district}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="upazila" className="mb-2 block text-sm font-semibold text-gray-700">
                    Upazila *
                  </label>
                  <input
                    id="upazila"
                    name="upazila"
                    required
                    placeholder="Enter upazila"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div>
                  <label htmlFor="hospital" className="mb-2 block text-sm font-semibold text-gray-700">
                    Hospital name *
                  </label>
                  <input
                    id="hospital"
                    name="hospital"
                    required
                    placeholder="Enter hospital or medical center"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div>
                  <label htmlFor="address" className="mb-2 block text-sm font-semibold text-gray-700">
                    Full address *
                  </label>
                  <input
                    id="address"
                    name="address"
                    required
                    placeholder="Hospital address and area"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100"
                  />
                </div>
              </div>
            </section>

            <section>
              <h2 className="mb-5 text-lg font-bold text-gray-900">
                Donation schedule
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="donationDate" className="mb-2 block text-sm font-semibold text-gray-700">
                    Required donation date *
                  </label>
                  <input
                    id="donationDate"
                    name="donationDate"
                    type="date"
                    required
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div>
                  <label htmlFor="donationTime" className="mb-2 block text-sm font-semibold text-gray-700">
                    Required donation time *
                  </label>
                  <input
                    id="donationTime"
                    name="donationTime"
                    type="time"
                    required
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100"
                  />
                </div>
              </div>
            </section>

            <section>
              <h2 className="mb-5 text-lg font-bold text-gray-900">
                Additional information
              </h2>

              <div>
                <label htmlFor="message" className="mb-2 block text-sm font-semibold text-gray-700">
                  Request message *
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={5}
                  placeholder="Explain the situation and provide any useful information for potential donors..."
                  className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-red-700 focus:ring-2 focus:ring-red-100"
                />
              </div>
            </section>

            {message && (
              <div
                role="status"
                className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"
              >
                {message}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
              <Link
                href="/dashboard"
                className="rounded-lg border border-gray-300 px-6 py-3 text-center text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </Link>

              <button
                type="submit"
                className="rounded-lg bg-[#991b1b] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#7f1d1d] focus:outline-none focus:ring-4 focus:ring-red-100"
              >
                Submit donation request
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
