
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Role = "Donor" | "Volunteer" | "Admin";
type UserStatus = "Active" | "Blocked";

type User = {
  id: number;
  name: string;
  email: string;
  bloodGroup: string;
  district: string;
  role: Role;
  status: UserStatus;
};

type RequestStatus = "Pending" | "In Progress" | "Done" | "Canceled";

type DonationRequest = {
  id: number;
  recipient: string;
  bloodGroup: string;
  hospital: string;
  district: string;
  date: string;
  status: RequestStatus;
};

const initialUsers: User[] = [
  {
    id: 1,
    name: "Rahim Ahmed",
    email: "rahim.demo@example.com",
    bloodGroup: "O+",
    district: "Narsingdi",
    role: "Donor",
    status: "Active",
  },
  {
    id: 2,
    name: "Sadia Rahman",
    email: "sadia.demo@example.com",
    bloodGroup: "A+",
    district: "Dhaka",
    role: "Volunteer",
    status: "Active",
  },
  {
    id: 3,
    name: "Karim Hasan",
    email: "karim.demo@example.com",
    bloodGroup: "B+",
    district: "Gazipur",
    role: "Donor",
    status: "Blocked",
  },
  {
    id: 4,
    name: "Nusrat Jahan",
    email: "nusrat.demo@example.com",
    bloodGroup: "AB+",
    district: "Cumilla",
    role: "Donor",
    status: "Active",
  },
  {
    id: 5,
    name: "Fahim Islam",
    email: "fahim.demo@example.com",
    bloodGroup: "A-",
    district: "Chattogram",
    role: "Admin",
    status: "Active",
  },
  {
    id: 6,
    name: "Ayesha Akter",
    email: "ayesha.demo@example.com",
    bloodGroup: "O-",
    district: "Narsingdi",
    role: "Donor",
    status: "Active",
  },
];

const initialRequests: DonationRequest[] = [
  {
    id: 101,
    recipient: "Mohammad Ali",
    bloodGroup: "O+",
    hospital: "Narsingdi District Hospital",
    district: "Narsingdi",
    date: "2026-12-25",
    status: "Pending",
  },
  {
    id: 102,
    recipient: "Sadia Begum",
    bloodGroup: "A+",
    hospital: "Dhaka Medical College Hospital",
    district: "Dhaka",
    date: "2026-12-26",
    status: "In Progress",
  },
  {
    id: 103,
    recipient: "Hasan Mahmud",
    bloodGroup: "B+",
    hospital: "Gazipur General Hospital",
    district: "Gazipur",
    date: "2026-12-20",
    status: "Done",
  },
  {
    id: 104,
    recipient: "Nusrat Jahan",
    bloodGroup: "AB+",
    hospital: "Square Hospital",
    district: "Dhaka",
    date: "2026-12-18",
    status: "Canceled",
  },
];

const requestStatuses: RequestStatus[] = [
  "Pending",
  "In Progress",
  "Done",
  "Canceled",
];

const roleColors: Record<Role, string> = {
  Donor: "bg-blue-50 text-blue-700",
  Volunteer: "bg-purple-50 text-purple-700",
  Admin: "bg-red-50 text-red-700",
};

const statusColors: Record<UserStatus, string> = {
  Active: "bg-green-50 text-green-700",
  Blocked: "bg-red-50 text-red-700",
};

const requestColors: Record<RequestStatus, string> = {
  Pending: "bg-amber-50 text-amber-700",
  "In Progress": "bg-blue-50 text-blue-700",
  Done: "bg-green-50 text-green-700",
  Canceled: "bg-gray-100 text-gray-600",
};

export default function AdminDashboardPage() {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [requests, setRequests] =
    useState<DonationRequest[]>(initialRequests);

  const [activeTab, setActiveTab] = useState<"overview" | "users" | "requests">(
    "overview"
  );

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [requestFilter, setRequestFilter] = useState("All");
  const [userPage, setUserPage] = useState(1);
  const [requestPage, setRequestPage] = useState(1);

  const itemsPerPage = 4;

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase()) ||
        user.district.toLowerCase().includes(search.toLowerCase());

      const matchesRole = roleFilter === "All" || user.role === roleFilter;
      const matchesStatus =
        statusFilter === "All" || user.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const filteredRequests = requests.filter(
    (request) =>
      requestFilter === "All" || request.status === requestFilter
  );

  const totalUserPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / itemsPerPage)
  );

  const totalRequestPages = Math.max(
    1,
    Math.ceil(filteredRequests.length / itemsPerPage)
  );

  const visibleUsers = filteredUsers.slice(
    (userPage - 1) * itemsPerPage,
    userPage * itemsPerPage
  );

  const visibleRequests = filteredRequests.slice(
    (requestPage - 1) * itemsPerPage,
    requestPage * itemsPerPage
  );

  function changeRole(id: number, role: Role) {
    setUsers((previous) =>
      previous.map((user) => (user.id === id ? { ...user, role } : user))
    );
  }

  function toggleUserStatus(id: number) {
    setUsers((previous) =>
      previous.map((user) =>
        user.id === id
          ? {
              ...user,
              status: user.status === "Active" ? "Blocked" : "Active",
            }
          : user
      )
    );
  }

  function changeRequestStatus(id: number, status: RequestStatus) {
    setRequests((previous) =>
      previous.map((request) =>
        request.id === id ? { ...request, status } : request
      )
    );
  }

  const activeUsers = users.filter((user) => user.status === "Active").length;
  const blockedUsers = users.filter(
    (user) => user.status === "Blocked"
  ).length;

  const pendingRequests = requests.filter(
    (request) => request.status === "Pending"
  ).length;

  const completedRequests = requests.filter(
    (request) => request.status === "Done"
  ).length;

  const adminCount = users.filter((user) => user.role === "Admin").length;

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
              Administration
            </p>
          </div>

          <div className="p-4">
            <div className="mb-5 rounded-xl bg-red-50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#B91C1C] text-sm font-bold text-white">
                  AD
                </div>
                <div>
                  <p className="text-sm font-bold">Administrator</p>
                  <p className="text-xs text-gray-500">Demo admin account</p>
                </div>
              </div>
            </div>

            <p className="mb-3 px-3 text-xs font-bold uppercase tracking-widest text-gray-400">
              Main Menu
            </p>

            <div className="space-y-1">
              <button
                onClick={() => setActiveTab("overview")}
                className={`w-full rounded-xl px-4 py-3 text-left text-sm font-semibold ${
                  activeTab === "overview"
                    ? "bg-red-50 text-[#B91C1C]"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                ◫ Dashboard Overview
              </button>

              <button
                onClick={() => {
                  setActiveTab("users");
                  setUserPage(1);
                }}
                className={`w-full rounded-xl px-4 py-3 text-left text-sm font-semibold ${
                  activeTab === "users"
                    ? "bg-red-50 text-[#B91C1C]"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                ♙ User Management
              </button>

              <button
                onClick={() => {
                  setActiveTab("requests");
                  setRequestPage(1);
                }}
                className={`w-full rounded-xl px-4 py-3 text-left text-sm font-semibold ${
                  activeTab === "requests"
                    ? "bg-red-50 text-[#B91C1C]"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                ♡ Donation Requests
              </button>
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
                BloodLink Administration
              </p>
              <h1 className="mt-1 text-2xl font-extrabold">
                {activeTab === "overview"
                  ? "Dashboard Overview"
                  : activeTab === "users"
                  ? "User Management"
                  : "Donation Requests"}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
                Demo Admin
              </span>
              <Link
                href="/profile"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-sm font-extrabold text-[#B91C1C]"
              >
                A
              </Link>
            </div>
          </header>

          <div className="mx-auto max-w-7xl p-5 sm:p-8">
            {activeTab === "overview" && (
              <>
                <div className="mb-8">
                  <h2 className="text-xl font-extrabold">Welcome back, Admin</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Here is an overview of your BloodLink platform.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    {
                      label: "Total Users",
                      value: users.length,
                      icon: "♙",
                      color: "bg-blue-50 text-blue-700",
                    },
                    {
                      label: "Active Users",
                      value: activeUsers,
                      icon: "✓",
                      color: "bg-green-50 text-green-700",
                    },
                    {
                      label: "Donation Requests",
                      value: requests.length,
                      icon: "♡",
                      color: "bg-red-50 text-red-700",
                    },
                    {
                      label: "Completed Requests",
                      value: completedRequests,
                      icon: "✓",
                      color: "bg-purple-50 text-purple-700",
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
                    </div>
                  ))}
                </div>

                <div className="mt-8 grid gap-6 xl:grid-cols-2">
                  <div className="rounded-2xl border border-gray-200 bg-white p-5">
                    <div className="mb-5 flex items-center justify-between">
                      <div>
                        <h3 className="font-extrabold">User Statistics</h3>
                        <p className="mt-1 text-xs text-gray-500">
                          Current demo account distribution
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveTab("users")}
                        className="text-sm font-bold text-[#B91C1C]"
                      >
                        Manage Users →
                      </button>
                    </div>

                    {[
                      { label: "Active users", value: activeUsers },
                      { label: "Blocked users", value: blockedUsers },
                      { label: "Administrators", value: adminCount },
                    ].map((item) => (
                      <div key={item.label} className="mb-5 last:mb-0">
                        <div className="mb-2 flex justify-between text-sm">
                          <span className="font-medium text-gray-600">
                            {item.label}
                          </span>
                          <span className="font-bold">{item.value}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                          <div
                            className="h-full rounded-full bg-[#B91C1C]"
                            style={{
                              width: `${
                                users.length
                                  ? (item.value / users.length) * 100
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-gray-200 bg-white p-5">
                    <div className="mb-5 flex items-center justify-between">
                      <div>
                        <h3 className="font-extrabold">Request Overview</h3>
                        <p className="mt-1 text-xs text-gray-500">
                          Donation request status summary
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveTab("requests")}
                        className="text-sm font-bold text-[#B91C1C]"
                      >
                        Manage Requests →
                      </button>
                    </div>

                    {requestStatuses.map((status) => {
                      const count = requests.filter(
                        (request) => request.status === status
                      ).length;

                      return (
                        <div
                          key={status}
                          className="mb-3 flex items-center justify-between rounded-xl bg-gray-50 p-3 last:mb-0"
                        >
                          <span className="text-sm font-semibold text-gray-600">
                            {status}
                          </span>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${requestColors[status]}`}
                          >
                            {count}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5">
                  <h3 className="font-extrabold">Quick Actions</h3>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      onClick={() => setActiveTab("users")}
                      className="rounded-xl bg-[#B91C1C] px-4 py-3 text-sm font-bold text-white hover:bg-red-800"
                    >
                      Manage Users
                    </button>
                    <button
                      onClick={() => setActiveTab("requests")}
                      className="rounded-xl border border-gray-200 px-4 py-3 text-sm font-bold hover:border-[#B91C1C] hover:text-[#B91C1C]"
                    >
                      Review Donation Requests
                    </button>
                  </div>
                </div>
              </>
            )}

            {activeTab === "users" && (
              <>
                <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-xl font-extrabold">All Users</h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Search accounts, update roles, and manage access.
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-gray-500">
                    {filteredUsers.length} user(s) found
                  </span>
                </div>

                <div className="mb-5 grid gap-3 rounded-2xl border border-gray-200 bg-white p-4 md:grid-cols-3">
                  <input
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setUserPage(1);
                    }}
                    placeholder="Search name, email, district..."
                    className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#B91C1C] md:col-span-1"
                  />

                  <select
                    value={roleFilter}
                    onChange={(event) => {
                      setRoleFilter(event.target.value);
                      setUserPage(1);
                    }}
                    className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#B91C1C]"
                  >
                    <option value="All">All Roles</option>
                    <option value="Donor">Donor</option>
                    <option value="Volunteer">Volunteer</option>
                    <option value="Admin">Admin</option>
                  </select>

                  <select
                    value={statusFilter}
                    onChange={(event) => {
                      setStatusFilter(event.target.value);
                      setUserPage(1);
                    }}
                    className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#B91C1C]"
                  >
                    <option value="All">All Account Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Blocked">Blocked</option>
                  </select>
                </div>

                <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left text-sm">
                      <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                        <tr>
                          <th className="px-5 py-4">User</th>
                          <th className="px-5 py-4">Blood Group</th>
                          <th className="px-5 py-4">Role</th>
                          <th className="px-5 py-4">Status</th>
                          <th className="px-5 py-4">Actions</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-100">
                        {visibleUsers.map((user) => (
                          <tr key={user.id}>
                            <td className="px-5 py-4">
                              <p className="font-bold">{user.name}</p>
                              <p className="mt-1 text-xs text-gray-500">
                                {user.email}
                              </p>
                              <p className="mt-1 text-xs text-gray-400">
                                {user.district}
                              </p>
                            </td>

                            <td className="px-5 py-4">
                              <span className="rounded-lg bg-red-50 px-3 py-1.5 font-extrabold text-[#B91C1C]">
                                {user.bloodGroup}
                              </span>
                            </td>

                            <td className="px-5 py-4">
                              <select
                                value={user.role}
                                onChange={(event) =>
                                  changeRole(
                                    user.id,
                                    event.target.value as Role
                                  )
                                }
                                className={`rounded-lg border-0 px-3 py-2 text-xs font-bold outline-none ${roleColors[user.role]}`}
                              >
                                <option value="Donor">Donor</option>
                                <option value="Volunteer">Volunteer</option>
                                <option value="Admin">Admin</option>
                              </select>
                            </td>

                            <td className="px-5 py-4">
                              <span
                                className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusColors[user.status]}`}
                              >
                                {user.status}
                              </span>
                            </td>

                            <td className="px-5 py-4">
                              <button
                                onClick={() => toggleUserStatus(user.id)}
                                className={`rounded-lg px-3 py-2 text-xs font-bold ${
                                  user.status === "Active"
                                    ? "border border-red-200 text-red-600 hover:bg-red-50"
                                    : "border border-green-200 text-green-700 hover:bg-green-50"
                                }`}
                              >
                                {user.status === "Active" ? "Block" : "Unblock"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {visibleUsers.length === 0 && (
                    <p className="p-10 text-center text-sm text-gray-500">
                      No users match your filters.
                    </p>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <p className="text-sm text-gray-500">
                    Page {userPage} of {totalUserPages}
                  </p>
                  <div className="flex gap-2">
                    <button
                      disabled={userPage === 1}
                      onClick={() => setUserPage((page) => page - 1)}
                      className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      disabled={userPage === totalUserPages}
                      onClick={() => setUserPage((page) => page + 1)}
                      className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </>
            )}

            {activeTab === "requests" && (
              <>
                <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-xl font-extrabold">
                      All Donation Requests
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Review requests and update their status.
                    </p>
                  </div>

                  <select
                    value={requestFilter}
                    onChange={(event) => {
                      setRequestFilter(event.target.value);
                      setRequestPage(1);
                    }}
                    className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-[#B91C1C]"
                  >
                    <option value="All">All Statuses</option>
                    {requestStatuses.map((status) => (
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
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                          <div className="mb-2 flex flex-wrap items-center gap-3">
                            <span className="rounded-lg bg-red-50 px-3 py-1.5 text-lg font-extrabold text-[#B91C1C]">
                              {request.bloodGroup}
                            </span>
                            <span
                              className={`rounded-full px-3 py-1.5 text-xs font-bold ${requestColors[request.status]}`}
                            >
                              {request.status}
                            </span>
                          </div>

                          <h3 className="font-extrabold">
                            {request.recipient}
                          </h3>
                          <p className="mt-1 text-sm text-gray-500">
                            {request.hospital}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            {request.district} · {request.date}
                          </p>
                        </div>

                        <div className="flex flex-col gap-2 sm:min-w-40">
                          <label className="text-xs font-bold text-gray-500">
                            Update status
                          </label>
                          <select
                            value={request.status}
                            onChange={(event) =>
                              changeRequestStatus(
                                request.id,
                                event.target.value as RequestStatus
                              )
                            }
                            className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-semibold outline-none focus:border-[#B91C1C]"
                          >
                            {requestStatuses.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </article>
                  ))}

                  {visibleRequests.length === 0 && (
                    <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center text-sm text-gray-500">
                      No donation requests found.
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <p className="text-sm text-gray-500">
                    Page {requestPage} of {totalRequestPages}
                  </p>
                  <div className="flex gap-2">
                    <button
                      disabled={requestPage === 1}
                      onClick={() => setRequestPage((page) => page - 1)}
                      className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      disabled={requestPage === totalRequestPages}
                      onClick={() => setRequestPage((page) => page + 1)}
                      className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </>
            )}

            <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
              <strong>Demo mode:</strong> User accounts, roles, account status,
              and donation requests are sample data. Changes are temporary and
              will reset when the page is refreshed. Real admin permissions and
              database updates must be connected before deployment.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
