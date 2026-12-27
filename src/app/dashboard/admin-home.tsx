"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

type Stats = {
  users: {
    totalDonors: number;
    totalVolunteers: number;
    totalAdmins: number;
    blockedUsers: number;
  };
  donationRequests: {
    totalRequests: number;
    pendingRequests: number;
    inProgressRequests: number;
    completedRequests: number;
    canceledRequests: number;
  };
  funding: {
    totalAmount: number;
    totalTransactions: number;
  };
};

type StatsResponse = {
  success: boolean;
  data: Stats;
};

export default function AdminHome({
  name,
  role,
}: {
  name: string;
  role: string;
}) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<StatsResponse>("/api/users/admin/stats")
      .then((result) => setStats(result.data))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Could not load statistics.")
      )
      .finally(() => setLoading(false));
  }, []);

  const totalUsers = stats
    ? stats.users.totalDonors +
      stats.users.totalVolunteers +
      stats.users.totalAdmins
    : 0;

  const cards = [
    {
      title: "Total Users / Donors",
      value: totalUsers,
      icon: "👥",
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Total Funding",
      value: stats
        ? `৳${stats.funding.totalAmount.toLocaleString("en-BD")}`
        : "৳0",
      icon: "💰",
      color: "bg-amber-50 text-amber-700",
    },
    {
      title: "Blood Donation Requests",
      value: stats?.donationRequests.totalRequests ?? 0,
      icon: "🩸",
      color: "bg-red-50 text-red-700",
    },
  ];

  return (
    <main className="min-h-screen bg-[#f8f8fa] text-gray-900">
      <header className="border-b bg-white px-5 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="text-2xl font-extrabold">
            Blood<span className="text-[#991b1b]">Link</span>
          </Link>
          <span className="text-sm font-semibold text-gray-600">{name}</span>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-red-800">
            {role === "admin" ? "Administration" : "Volunteer Dashboard"}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold">
            Welcome back, {name}!
          </h1>
          <p className="mt-2 text-gray-600">
            {role === "admin"
              ? "Manage BloodLink users and blood donation requests from here."
              : "View blood donation requests and help coordinate donation status updates."}
          </p>
        </div>

        {error && (
          <p className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="grid gap-5 md:grid-cols-3">
          {cards.map((card) => (
            <section key={card.title} className="rounded-2xl border bg-white p-6 shadow-sm">
              <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${card.color}`}>
                {card.icon}
              </div>
              <p className="text-sm font-medium text-gray-500">{card.title}</p>
              <p className="mt-2 text-3xl font-extrabold">
                {loading ? "..." : card.value}
              </p>
              {card.title === "Total Funding" && !loading && stats && (
                <p className="mt-2 text-sm text-gray-500">
                  {stats.funding.totalTransactions} successful transactions
                </p>
              )}
            </section>
          ))}
        </div>

        {stats && (
          <section className="mt-8 rounded-2xl border bg-white p-6">
            <h2 className="text-xl font-bold">Donation Request Overview</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Pending", stats.donationRequests.pendingRequests],
                ["In Progress", stats.donationRequests.inProgressRequests],
                ["Completed", stats.donationRequests.completedRequests],
                ["Canceled", stats.donationRequests.canceledRequests],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-gray-50 p-4">
                  <p className="text-sm text-gray-500">{label}</p>
                  <p className="mt-1 text-2xl font-bold">{value}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-8 grid gap-5 md:grid-cols-2">
          {role === "admin" && (
          <Link
            href="/dashboard/all-users"
            className="rounded-2xl border bg-white p-6 transition hover:border-red-300 hover:shadow-md"
          >
            <span className="text-3xl">👥</span>
            <h2 className="mt-4 text-xl font-bold">All Users</h2>
            <p className="mt-2 text-sm text-gray-600">
              View users, block or unblock accounts, and manage roles.
            </p>
            <span className="mt-5 inline-block font-bold text-red-800">
              Manage Users →
            </span>
          </Link>
          )}

          <Link
            href="/dashboard/all-blood-donation-request"
            className="rounded-2xl border bg-white p-6 transition hover:border-red-300 hover:shadow-md"
          >
            <span className="text-3xl">🩸</span>
            <h2 className="mt-4 text-xl font-bold">All Blood Donation Requests</h2>
            <p className="mt-2 text-sm text-gray-600">
              {role === "admin"
                ? "View and manage donation requests submitted by all users."
                : "View all donation requests, filter them, and update their statuses."}
            </p>
            <span className="mt-5 inline-block font-bold text-red-800">
              Manage Requests →
            </span>
          </Link>
        </section>
      </div>
    </main>
  );
}
