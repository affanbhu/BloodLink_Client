
"use client";

import { useState } from "react";

export default function ProfilePage() {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("Rahim Ahmed");
  const [phone, setPhone] = useState("01XXXXXXXXX");
  const [district, setDistrict] = useState("Narsingdi");
  const [upazila, setUpazila] = useState("Narsingdi Sadar");
  const [message, setMessage] = useState("");

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEditing(false);
    setMessage("Demo profile updated successfully. Changes are not saved to a database yet.");
  }

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-[#202124]">
      <nav className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <a href="/" className="text-2xl font-extrabold text-[#B91C1C]">
            BloodLink<span className="text-gray-800">.</span>
          </a>
          <div className="flex gap-5 text-sm font-semibold">
            <a href="/" className="text-gray-600 hover:text-[#B91C1C]">
              Home
            </a>
            <a href="/dashboard" className="text-gray-600 hover:text-[#B91C1C]">
              Dashboard
            </a>
            <a href="/search" className="text-gray-600 hover:text-[#B91C1C]">
              Find donors
            </a>
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-5xl px-5 py-12">
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-widest text-[#B91C1C]">
            Account settings
          </p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            My Profile
          </h1>
          <p className="mt-2 text-gray-500">
            View and manage your donor information.
          </p>
        </div>

        {message && (
          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {message}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-[#8F171D] to-[#B91C1C] px-7 py-9 text-white">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white/40 bg-white text-3xl font-extrabold text-[#B91C1C]">
                {name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-2xl font-bold">{name}</h2>
                <p className="mt-1 text-sm text-red-100">
                  BloodLink Donor
                </p>
                <span className="mt-3 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                  Demo profile
                </span>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-9">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold">Personal information</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Your basic account and donor details.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditing(!editing);
                  setMessage("");
                }}
                className="rounded-lg bg-[#B91C1C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#991B1B]"
              >
                {editing ? "Cancel editing" : "Edit profile"}
              </button>
            </div>

            {editing ? (
              <form onSubmit={handleSave} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Full name
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#B91C1C]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Phone number
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#B91C1C]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    District
                  </label>
                  <input
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#B91C1C]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Upazila
                  </label>
                  <input
                    required
                    value={upazila}
                    onChange={(e) => setUpazila(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#B91C1C]"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-lg bg-[#B91C1C] px-7 py-3 font-semibold text-white hover:bg-[#991B1B]"
                >
                  Save changes
                </button>
              </form>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-gray-500">Full name</p>
                  <p className="mt-1 font-semibold">{name}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Email address</p>
                  <p className="mt-1 font-semibold">rahim.demo@example.com</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Phone number</p>
                  <p className="mt-1 font-semibold">{phone}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Blood group</p>
                  <span className="mt-1 inline-flex rounded-lg bg-red-50 px-4 py-2 font-extrabold text-[#B91C1C]">
                    O+
                  </span>
                </div>

                <div>
                  <p className="text-sm text-gray-500">District</p>
                  <p className="mt-1 font-semibold">{district}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Upazila</p>
                  <p className="mt-1 font-semibold">{upazila}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Account role</p>
                  <p className="mt-1 font-semibold">Donor</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Account status</p>
                  <span className="mt-1 inline-flex rounded-full bg-green-50 px-3 py-1 text-sm font-semibold text-green-700">
                    Active (demo)
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <a
            href="/my-requests"
            className="rounded-2xl border border-gray-200 bg-white p-6 transition hover:border-red-200 hover:shadow-sm"
          >
            <div className="text-2xl">🩸</div>
            <h3 className="mt-3 font-bold">My donation requests</h3>
            <p className="mt-1 text-sm text-gray-500">
              View and manage your donation requests.
            </p>
          </a>

          <a
            href="/search"
            className="rounded-2xl border border-gray-200 bg-white p-6 transition hover:border-red-200 hover:shadow-sm"
          >
            <div className="text-2xl">🔎</div>
            <h3 className="mt-3 font-bold">Find blood donors</h3>
            <p className="mt-1 text-sm text-gray-500">
              Search for donors by blood group and location.
            </p>
          </a>
        </div>

        <p className="mt-6 text-xs leading-5 text-gray-500">
          This is a fictional demonstration profile. Profile changes are
          currently temporary and will be connected to the database later.
        </p>
      </section>
    </main>
  );
}
