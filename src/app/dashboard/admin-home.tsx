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
        setError(
          err instanceof Error
            ? err.message
            : "Could not load dashboard statistics."
        )
      )
      .finally(() => setLoading(false));
  }, []);

  const totalUsers = stats
    ? stats.users.totalDonors +
      stats.users.totalVolunteers +
      stats.users.totalAdmins
    : 0;

  const requestBars = stats
    ? [
        {
          label: "Pending",
          value: stats.donationRequests.pendingRequests,
          color: "bg-amber-500",
        },
        {
          label: "In Progress",
          value: stats.donationRequests.inProgressRequests,
          color: "bg-blue-500",
        },
        {
          label: "Completed",
          value: stats.donationRequests.completedRequests,
          color: "bg-green-500",
        },
        {
          label: "Canceled",
          value: stats.donationRequests.canceledRequests,
          color: "bg-gray-400",
        },
      ]
    : [];

  const userBars = stats
    ? [
        {
          label: "Donors",
          value: stats.users.totalDonors,
          color: "bg-red-600",
        },
        {
          label: "Volunteers",
          value: stats.users.totalVolunteers,
          color: "bg-blue-500",
        },
        {
          label: "Admins",
          value: stats.users.totalAdmins,
          color: "bg-amber-500",
        },
      ]
    : [];

  const cards = [
    {
      title: "Total Users",
      value: totalUsers.toLocaleString("en-BD"),
      icon: "👥",
      color: "bg-blue-50 text-blue-700",
      description: "Registered platform users",
    },
    {
      title: "Total Funding",
      value: stats
        ? `৳${stats.funding.totalAmount.toLocaleString("en-BD")}`
        : "৳0",
      icon: "💰",
      color: "bg-amber-50 text-amber-700",
      description: `${stats?.funding.totalTransactions ?? 0} successful transactions`,
    },
    {
      title: "Donation Requests",
      value: (
        stats?.donationRequests.totalRequests ?? 0
      ).toLocaleString("en-BD"),
      icon: "🩸",
      color: "bg-red-50 text-red-700",
      description: "Total submitted requests",
    },
  ];

  return (
    <main className="min-h-screen w-full bg-[#f8f8fa] text-gray-900">
      <header className="border-b border-gray-200 bg-white">
        <div className="flex w-full flex-col justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <Link href="/" className="text-2xl font-extrabold">
            Blood<span className="text-[#991b1b]">Link</span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 font-bold text-red-800">
              {name.charAt(0).toUpperCase()}
            </span>
            <div>
              <p className="text-sm font-bold">{name}</p>
              <p className="text-xs capitalize text-gray-500">{role}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="w-full px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-red-800">
            {role === "admin" ? "Administration" : "Volunteer Dashboard"}
          </p>

          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            Welcome back, {name}!
          </h1>

          <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-600 sm:text-base">
            {role === "admin"
              ? "Monitor BloodLink activity, manage users, and oversee blood donation requests."
              : "Monitor donation requests and help coordinate blood donation activities."}
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <section aria-label="Platform statistics" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <article
              key={card.title}
              className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-gray-500">
                  {card.title}
                </p>
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${card.color}`}
                >
                  {card.icon}
                </span>
              </div>

              <p className="mt-4 break-words text-3xl font-extrabold">
                {loading ? "..." : card.value}
              </p>

              <p className="mt-2 text-sm text-gray-500">
                {loading ? "Loading statistics..." : card.description}
              </p>
            </article>
          ))}
        </section>

        {stats && (
          <>
            <section className="mt-8 grid gap-6 xl:grid-cols-2">
              <article className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold">
                      Donation Request Analytics
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Distribution of all donation request statuses
                    </p>
                  </div>
                  <span className="rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-red-800">
                    {stats.donationRequests.totalRequests} Total
                  </span>
                </div>

                <div className="mt-7 space-y-6">
                  {requestBars.map((item) => {
                    const percentage = stats.donationRequests.totalRequests
                      ? (item.value /
                          stats.donationRequests.totalRequests) *
                        100
                      : 0;

                    return (
                      <div key={item.label}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <span className="text-sm font-semibold text-gray-700">
                            {item.label}
                          </span>
                          <span className="text-sm font-bold tabular-nums">
                            {item.value}
                          </span>
                        </div>

                        <div
                          className="h-3 overflow-hidden rounded-full bg-gray-100"
                          role="progressbar"
                          aria-label={`${item.label} donation requests`}
                          aria-valuemin={0}
                          aria-valuemax={stats.donationRequests.totalRequests}
                          aria-valuenow={item.value}
                        >
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="mt-6 text-xs text-gray-400">
                  Based on platform donation request statistics.
                </p>
              </article>

              <article className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                <div>
                  <h2 className="text-lg font-extrabold">
                    User Distribution
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Registered users by account role
                  </p>
                </div>

                <div className="mt-7 space-y-6">
                  {userBars.map((item) => {
                    const percentage = totalUsers
                      ? (item.value / totalUsers) * 100
                      : 0;

                    return (
                      <div key={item.label}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <span className="text-sm font-semibold text-gray-700">
                            {item.label}
                          </span>
                          <span className="text-sm font-bold tabular-nums">
                            {item.value}
                          </span>
                        </div>

                        <div
                          className="h-3 overflow-hidden rounded-full bg-gray-100"
                          role="progressbar"
                          aria-label={`${item.label} user accounts`}
                          aria-valuemin={0}
                          aria-valuemax={totalUsers}
                          aria-valuenow={item.value}
                        >
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 flex flex-wrap gap-4 text-xs text-gray-500">
                  <span>
                    Blocked accounts:{" "}
                    <strong className="text-gray-800">
                      {stats.users.blockedUsers}
                    </strong>
                  </span>
                  <span>
                    Total accounts:{" "}
                    <strong className="text-gray-800">{totalUsers}</strong>
                  </span>
                </div>
              </article>
            </section>

            <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-lg font-extrabold">
                Donation Request Overview
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Current platform request totals
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {requestBars.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-gray-50 p-4"
                  >
                    <p className="text-sm font-medium text-gray-500">
                      {item.label}
                    </p>
                    <p className="mt-2 text-2xl font-extrabold">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        <section className="mt-8 grid gap-5 md:grid-cols-2">
          {role === "admin" && (
            <Link
              href="/dashboard/all-users"
              className="rounded-2xl border border-gray-200 bg-white p-6 transition hover:border-red-300 hover:shadow-md"
            >
              <span className="text-3xl">👥</span>
              <h2 className="mt-4 text-xl font-bold">All Users</h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                View users, block or unblock accounts, and manage roles.
              </p>
              <span className="mt-5 inline-block font-bold text-red-800">
                Manage Users →
              </span>
            </Link>
          )}

          <Link
            href="/dashboard/all-blood-donation-request"
            className="rounded-2xl border border-gray-200 bg-white p-6 transition hover:border-red-300 hover:shadow-md"
          >
            <span className="text-3xl">🩸</span>
            <h2 className="mt-4 text-xl font-bold">
              All Blood Donation Requests
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-600">
              {role === "admin"
                ? "View and manage donation requests submitted by all users."
                : "View donation requests, filter them, and update their statuses."}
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
