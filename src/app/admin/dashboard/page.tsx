"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";

type Role = "Donor" | "Volunteer" | "Admin";
type UserStatus = "Active" | "Blocked";
type RequestStatus = "Pending" | "In Progress" | "Done" | "Canceled";

type User = {
  id: string;
  name: string;
  email: string;
  bloodGroup: string;
  district: string;
  role: Role;
  status: UserStatus;
};

type DonationRequest = {
  id: string;
  recipient: string;
  bloodGroup: string;
  hospital: string;
  district: string;
  date: string;
  status: RequestStatus;
};

const requestStatuses: RequestStatus[] = ["Pending", "In Progress", "Done", "Canceled"];

const toRequestStatus = (status: string): RequestStatus => ({
  pending: "Pending",
  inprogress: "In Progress",
  done: "Done",
  canceled: "Canceled",
}[status.toLowerCase()] || "Pending") as RequestStatus;

const toApiStatus = (status: RequestStatus) => ({
  Pending: "pending",
  "In Progress": "inprogress",
  Done: "done",
  Canceled: "canceled",
}[status]);

const roleStyles: Record<Role, string> = {
  Donor: "bg-sky-50 text-sky-700 ring-sky-100",
  Volunteer: "bg-violet-50 text-violet-700 ring-violet-100",
  Admin: "bg-rose-50 text-rose-700 ring-rose-100",
};

const statusStyles: Record<UserStatus, string> = {
  Active: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  Blocked: "bg-rose-50 text-rose-700 ring-rose-100",
};

const requestStyles: Record<RequestStatus, string> = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-100",
  "In Progress": "bg-sky-50 text-sky-700 ring-sky-100",
  Done: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  Canceled: "bg-slate-100 text-slate-600 ring-slate-200",
};

const initials = (name: string) =>
  name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase();

export default function AdminDashboardPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState("");
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [requestsError, setRequestsError] = useState("");
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "requests">("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [requestFilter, setRequestFilter] = useState("All");
  const [userPage, setUserPage] = useState(1);
  const [requestPage, setRequestPage] = useState(1);

  useEffect(() => {
    let cancelled = false;

    async function loadUsers() {
      try {
        setUsersLoading(true);
        setUsersError("");

        const result = await apiRequest<{
          data: Array<{
            id: string;
            name?: string;
            email?: string;
            bloodGroup?: string;
            district?: string;
            role?: string;
            status?: string;
          }>;
        }>("/api/users?page=1&limit=50");

        if (cancelled) return;

        setUsers(result.data.map((user) => ({
          id: user.id,
          name: user.name || "Unnamed user",
          email: user.email || "",
          bloodGroup: user.bloodGroup || "—",
          district: user.district || "—",
          role: (
            (user.role || "donor").charAt(0).toUpperCase() +
            (user.role || "donor").slice(1).toLowerCase()
          ) as Role,
          status: (
            (user.status || "active").charAt(0).toUpperCase() +
            (user.status || "active").slice(1).toLowerCase()
          ) as UserStatus,
        })));
      } catch (error) {
        if (!cancelled) {
          setUsersError(
            error instanceof Error ? error.message : "Failed to load users."
          );
        }
      } finally {
        if (!cancelled) setUsersLoading(false);
      }
    }

    loadUsers();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadRequests() {
      try {
        setRequestsLoading(true);
        setRequestsError("");

        const result = await apiRequest<{
          data: Array<{
            _id: string;
            recipientName?: string;
            bloodGroup?: string;
            hospitalName?: string;
            recipientDistrict?: string;
            donationDate?: string;
            status?: string;
          }>;
        }>("/api/donation-requests/admin/all?page=1&limit=50");

        if (cancelled) return;

        setRequests(result.data.map((request) => ({
          id: request._id,
          recipient: request.recipientName || "Unknown recipient",
          bloodGroup: request.bloodGroup || "—",
          hospital: request.hospitalName || "—",
          district: request.recipientDistrict || "—",
          date: request.donationDate || "—",
          status: toRequestStatus(request.status || "pending"),
        })));
      } catch (error) {
        if (!cancelled) {
          setRequestsError(
            error instanceof Error ? error.message : "Failed to load donation requests."
          );
        }
      } finally {
        if (!cancelled) setRequestsLoading(false);
      }
    }

    loadRequests();

    return () => {
      cancelled = true;
    };
  }, []);

  const itemsPerPage = 5;

  const filteredUsers = useMemo(() => users.filter((user) => {
    const term = search.toLowerCase();
    const matchesSearch =
      user.name.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term) ||
      user.district.toLowerCase().includes(term);
    return matchesSearch &&
      (roleFilter === "All" || user.role === roleFilter) &&
      (statusFilter === "All" || user.status === statusFilter);
  }), [users, search, roleFilter, statusFilter]);

  const filteredRequests = requests.filter(
    (request) => requestFilter === "All" || request.status === requestFilter
  );

  const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / itemsPerPage));
  const totalRequestPages = Math.max(1, Math.ceil(filteredRequests.length / itemsPerPage));

  const visibleUsers = filteredUsers.slice((userPage - 1) * itemsPerPage, userPage * itemsPerPage);
  const visibleRequests = filteredRequests.slice((requestPage - 1) * itemsPerPage, requestPage * itemsPerPage);

  const activeUsers = users.filter((user) => user.status === "Active").length;
  const blockedUsers = users.filter((user) => user.status === "Blocked").length;
  const pendingRequests = requests.filter((request) => request.status === "Pending").length;
  const completedRequests = requests.filter((request) => request.status === "Done").length;
  const adminCount = users.filter((user) => user.role === "Admin").length;

  async function changeRole(id: string, role: Role) {
    try {
      await apiRequest(`/api/users/${id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: role.toLowerCase() }),
      });

      setUsers((previous) =>
        previous.map((user) => user.id === id ? { ...user, role } : user)
      );
    } catch (error) {
      alert(error instanceof Error ? error.message : "Could not update user role.");
    }
  }

  async function toggleUserStatus(id: string) {
    const currentUser = users.find((user) => user.id === id);
    if (!currentUser) return;

    const nextStatus = currentUser.status === "Active" ? "blocked" : "active";

    try {
      await apiRequest(`/api/users/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });

      setUsers((previous) =>
        previous.map((user) =>
          user.id === id
            ? {
                ...user,
                status: nextStatus === "active" ? "Active" : "Blocked",
              }
            : user
        )
      );
    } catch (error) {
      alert(error instanceof Error ? error.message : "Could not update account status.");
    }
  }

  async function changeRequestStatus(id: string, status: RequestStatus) {
    const previousRequest = requests.find((request) => request.id === id);
    if (!previousRequest) return;

    try {
      await apiRequest(`/api/donation-requests/admin/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: toApiStatus(status) }),
      });

      setRequests((previous) =>
        previous.map((request) =>
          request.id === id ? { ...request, status } : request
        )
      );
    } catch (error) {
      alert(error instanceof Error ? error.message : "Could not update donation request status.");
    }
  }

  function openTab(tab: "overview" | "users" | "requests") {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    if (tab === "users") setUserPage(1);
    if (tab === "requests") setRequestPage(1);
  }

  const pageTitle = activeTab === "overview"
    ? "Dashboard overview"
    : activeTab === "users"
      ? "User management"
      : "Donation requests";

  const navItems = [
    { id: "overview" as const, label: "Overview", icon: "▦" },
    { id: "users" as const, label: "User management", icon: "♙" },
    { id: "requests" as const, label: "Donation requests", icon: "♡" },
  ];

  const stats = [
    { label: "Total users", value: users.length, icon: "♙", note: "Registered accounts", tone: "bg-blue-50 text-blue-700", accent: "bg-blue-500" },
    { label: "Active users", value: activeUsers, icon: "✓", note: "Currently active", tone: "bg-emerald-50 text-emerald-700", accent: "bg-emerald-500" },
    { label: "Donation requests", value: requests.length, icon: "♡", note: `${pendingRequests} awaiting attention`, tone: "bg-rose-50 text-rose-700", accent: "bg-rose-500" },
    { label: "Completed requests", value: completedRequests, icon: "✦", note: "Successfully completed", tone: "bg-violet-50 text-violet-700", accent: "bg-violet-500" },
  ];

  return (
    <main className="min-h-screen bg-[#f4f6fa] text-slate-900">
      <div className="flex min-h-screen">
        {mobileMenuOpen && (
          <button
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          />
        )}

        <aside className={`fixed inset-y-0 left-0 z-40 flex w-[275px] flex-col bg-[#111827] text-white shadow-2xl transition-transform duration-300 lg:static lg:translate-x-0 ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="border-b border-white/10 px-7 py-7">
            <Link href="/" className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#c51f36] text-2xl font-black shadow-lg shadow-red-950/30">♥</span>
              <span>
                <span className="block text-2xl font-black tracking-tight">BloodLink<span className="text-rose-400">.</span></span>
                <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.24em] text-slate-400">Administration</span>
              </span>
            </Link>
          </div>

          <div className="px-5 py-6">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-red-800 text-sm font-extrabold shadow-lg">AD</div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white">Administrator</p>
                  <p className="mt-1 text-xs text-slate-400">Admin workspace</p>
                </div>
                <span className="ml-auto h-2 w-2 rounded-full bg-emerald-400 ring-4 ring-emerald-400/10" />
              </div>
            </div>
          </div>

          <nav className="flex-1 px-4">
            <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[0.2em] text-slate-500">Workspace</p>
            <div className="space-y-1.5">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => openTab(item.id)}
                  className={`group flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-left text-sm font-semibold transition-all ${
                    activeTab === item.id
                      ? "bg-[#c51f36] text-white shadow-lg shadow-red-950/30"
                      : "text-slate-400 hover:bg-white/[0.07] hover:text-white"
                  }`}
                >
                  <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-lg ${activeTab === item.id ? "bg-white/15" : "bg-white/[0.06] group-hover:bg-white/10"}`}>{item.icon}</span>
                  {item.label}
                  {activeTab === item.id && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />}
                </button>
              ))}
            </div>

            <div className="my-7 border-t border-white/10" />
            <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[0.2em] text-slate-500">Platform</p>
            <Link href="/" className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-slate-400 transition hover:bg-white/[0.07] hover:text-white">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.06]">↗</span>
              Back to website
            </Link>
          </nav>

          <div className="m-5 rounded-2xl border border-rose-400/15 bg-gradient-to-br from-rose-950/60 to-slate-900 p-4">
            <div className="mb-2 flex items-center gap-2 text-rose-300">
              <span>♥</span><span className="text-xs font-bold uppercase tracking-wider">Every drop matters</span>
            </div>
            <p className="text-xs leading-5 text-slate-400">Helping communities connect with the gift of life.</p>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
            <div className="flex min-h-[82px] items-center justify-between gap-4 px-5 sm:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <button onClick={() => setMobileMenuOpen(true)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-xl text-slate-700 lg:hidden" aria-label="Open navigation">☰</button>
                <div className="min-w-0">
                  <p className="hidden text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#c51f36] sm:block">BloodLink / Administration</p>
                  <h1 className="truncate text-xl font-extrabold tracking-tight text-slate-900 sm:mt-1 sm:text-2xl">{pageTitle}</h1>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <div className="hidden text-right sm:block">
                  <p className="text-xs font-bold text-slate-800">Administrator</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">Control panel</p>
                </div>
                <Link href="/profile" className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 text-sm font-black text-[#b91c36] ring-4 ring-rose-50">A</Link>
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] space-y-7 p-5 sm:p-8">
            {activeTab === "overview" && (
              <>
                <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#a9142d] via-[#c51f36] to-[#791629] p-6 text-white shadow-xl shadow-rose-900/10 sm:p-9">
                  <div className="relative z-10 max-w-2xl">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-rose-50">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> Admin workspace
                    </span>
                    <h2 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">Welcome back, Admin.</h2>
                    <p className="mt-3 max-w-xl text-sm leading-6 text-rose-100 sm:text-base">Here&apos;s your BloodLink platform overview. Keep track of community activity and manage your workspace.</p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <button onClick={() => openTab("users")} className="rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[#a9142d] shadow-lg transition hover:-translate-y-0.5 hover:bg-rose-50">Manage users <span className="ml-2">→</span></button>
                      <button onClick={() => openTab("requests")} className="rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20">View requests</button>
                    </div>
                  </div>
                  <div className="pointer-events-none absolute -right-12 -top-24 hidden h-96 w-96 rounded-full border-[36px] border-white/[0.07] lg:block" />
                  <div className="pointer-events-none absolute -bottom-44 right-24 hidden h-80 w-80 rounded-full border-[28px] border-white/[0.06] lg:block" />
                  <div className="pointer-events-none absolute right-16 top-12 hidden text-[170px] font-black leading-none text-white/[0.08] lg:block">♥</div>
                </section>

                <section>
                  <div className="mb-4 flex items-end justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-extrabold tracking-tight text-slate-900">Platform at a glance</h2>
                      <p className="mt-1 text-xs text-slate-500">A snapshot of your BloodLink platform activity</p>
                    </div>

                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                    {stats.map((stat, index) => (
                      <article key={stat.label} className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/60">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-xs font-semibold text-slate-500">{stat.label}</p>
                            <p className="mt-3 text-3xl font-black tracking-tight text-slate-900">{stat.value.toLocaleString()}</p>
                          </div>
                          <span className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-bold ${stat.tone}`}>{stat.icon}</span>
                        </div>
                        <p className="mt-4 flex items-center gap-2 text-[11px] font-medium text-slate-500"><span className={`h-1.5 w-1.5 rounded-full ${stat.accent}`} />{stat.note}</p>
                        <div className="absolute bottom-0 left-0 h-[3px] w-full bg-slate-100"><div className={`h-full ${stat.accent} transition-all`} style={{ width: `${Math.max(12, Math.min(100, (stat.value / Math.max(users.length, requests.length, 1)) * 100))}%` }} /></div>
                        <span className="absolute -bottom-7 -right-4 text-7xl font-black text-slate-50 transition group-hover:text-slate-100">{index + 1}</span>
                      </article>
                    ))}
                  </div>
                </section>

                <div className="grid gap-5 xl:grid-cols-2">
                  <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                    <div className="mb-6 flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-extrabold text-slate-900">User statistics</h3>
                        <p className="mt-1 text-xs text-slate-500">Account status distribution</p>
                      </div>
                      <button onClick={() => openTab("users")} className="text-xs font-extrabold text-[#bd1e36] hover:text-rose-800">Manage users →</button>
                    </div>
                    {[
                      { label: "Active users", value: activeUsers, color: "bg-emerald-500" },
                      { label: "Blocked users", value: blockedUsers, color: "bg-rose-500" },
                      { label: "Administrators", value: adminCount, color: "bg-violet-500" },
                    ].map((item) => (
                      <div key={item.label} className="mb-6 last:mb-0">
                        <div className="mb-2 flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-600">{item.label}</span>
                          <span className="font-extrabold text-slate-900">{item.value} <span className="font-medium text-slate-400">/ {users.length}</span></span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                          <div className={`h-full rounded-full ${item.color} transition-all duration-500`} style={{ width: `${users.length ? (item.value / users.length) * 100 : 0}%` }} />
                        </div>
                      </div>
                    ))}
                    <div className="mt-7 grid grid-cols-3 gap-2 border-t border-slate-100 pt-5">
                      <div><p className="text-xl font-black text-slate-900">{users.filter((u) => u.role === "Donor").length}</p><p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Donors</p></div>
                      <div><p className="text-xl font-black text-slate-900">{users.filter((u) => u.role === "Volunteer").length}</p><p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Volunteers</p></div>
                      <div><p className="text-xl font-black text-slate-900">{adminCount}</p><p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Admins</p></div>
                    </div>
                  </section>

                  <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                    <div className="mb-6 flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-extrabold text-slate-900">Request overview</h3>
                        <p className="mt-1 text-xs text-slate-500">Donation request status summary</p>
                      </div>
                      <button onClick={() => openTab("requests")} className="text-xs font-extrabold text-[#bd1e36] hover:text-rose-800">View requests →</button>
                    </div>
                    <div className="space-y-3">
                      {requestStatuses.map((status) => {
                        const count = requests.filter((request) => request.status === status).length;
                        const percentage = requests.length ? (count / requests.length) * 100 : 0;
                        return (
                          <div key={status} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                            <div className="mb-2 flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-700">{status}</span>
                              <span className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ring-1 ${requestStyles[status]}`}>{count}</span>
                            </div>
                            <div className="h-1.5 overflow-hidden rounded-full bg-slate-200/70"><div className="h-full rounded-full bg-[#c51f36]" style={{ width: `${percentage}%` }} /></div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </div>

                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="font-extrabold text-slate-900">Quick actions</h3>
                      <p className="mt-1 text-xs text-slate-500">Jump directly to the tools you use most</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => openTab("users")} className="rounded-xl bg-[#bd1e36] px-4 py-3 text-xs font-extrabold text-white shadow-md shadow-rose-900/10 transition hover:bg-[#9f182d]">♙ Manage users</button>
                      <button onClick={() => openTab("requests")} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-extrabold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-[#bd1e36]">♡ Review requests</button>
                    </div>
                  </div>
                </section>
              </>
            )}

            {activeTab === "users" && (
              <>
                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                  <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900">All users</h2>
                      <p className="mt-1 text-xs text-slate-500">Search accounts, update roles and manage access.</p>
                      {usersLoading && <p className="mt-2 text-xs text-sky-600">Loading users from the server...</p>}
                      {usersError && <p className="mt-2 text-xs font-semibold text-rose-600">{usersError}</p>}
                    </div>
                    <span className="w-fit rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">{filteredUsers.length} users found</span>
                  </div>
                  <div className="mb-5 grid gap-3 md:grid-cols-3">
                    <input value={search} onChange={(event) => { setSearch(event.target.value); setUserPage(1); }} placeholder="Search name, email or district..." className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-rose-400 focus:bg-white focus:ring-4 focus:ring-rose-50" />
                    <select value={roleFilter} onChange={(event) => { setRoleFilter(event.target.value); setUserPage(1); }} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none focus:border-rose-400 focus:ring-4 focus:ring-rose-50">
                      <option value="All">All roles</option><option value="Donor">Donor</option><option value="Volunteer">Volunteer</option><option value="Admin">Admin</option>
                    </select>
                    <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setUserPage(1); }} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none focus:border-rose-400 focus:ring-4 focus:ring-rose-50">
                      <option value="All">All account statuses</option><option value="Active">Active</option><option value="Blocked">Blocked</option>
                    </select>
                  </div>
                  <div className="overflow-hidden rounded-xl border border-slate-100">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[760px] text-left text-sm">
                        <thead className="bg-slate-50 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
                          <tr><th className="px-5 py-4">User</th><th className="px-5 py-4">Blood group</th><th className="px-5 py-4">Role</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Action</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {visibleUsers.map((user) => (
                            <tr key={user.id} className="transition hover:bg-slate-50/80">
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-3">
                                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-100 to-orange-100 text-xs font-black text-[#b91c36]">{initials(user.name)}</span>
                                  <div><p className="font-bold text-slate-800">{user.name}</p><p className="mt-1 text-xs text-slate-500">{user.email}</p><p className="mt-1 text-[10px] text-slate-400">{user.district}</p></div>
                                </div>
                              </td>
                              <td className="px-5 py-4"><span className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-black text-[#bd1e36]">{user.bloodGroup}</span></td>
                              <td className="px-5 py-4"><select value={user.role} onChange={(event) => changeRole(user.id, event.target.value as Role)} className={`rounded-lg px-3 py-2 text-xs font-bold ring-1 outline-none ${roleStyles[user.role]}`}><option value="Donor">Donor</option><option value="Volunteer">Volunteer</option><option value="Admin">Admin</option></select></td>
                              <td className="px-5 py-4"><span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-extrabold ring-1 ${statusStyles[user.status]}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{user.status}</span></td>
                              <td className="px-5 py-4"><button onClick={() => toggleUserStatus(user.id)} className={`rounded-lg border px-3 py-2 text-xs font-bold transition ${user.status === "Active" ? "border-rose-200 text-rose-600 hover:bg-rose-50" : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"}`}>{user.status === "Active" ? "Block user" : "Unblock"}</button></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {visibleUsers.length === 0 && <p className="p-12 text-center text-sm text-slate-500">No users match your filters.</p>}
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-3">
                    <p className="text-xs font-medium text-slate-500">Page {userPage} of {totalUserPages}</p>
                    <div className="flex gap-2">
                      <button disabled={userPage === 1} onClick={() => setUserPage((page) => page - 1)} className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
                      <button disabled={userPage === totalUserPages} onClick={() => setUserPage((page) => page + 1)} className="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40">Next</button>
                    </div>
                  </div>
                </section>
              </>
            )}

            {activeTab === "requests" && (
              <>
                <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                  <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900">All donation requests</h2>
                      <p className="mt-1 text-xs text-slate-500">Review real donation requests and update their status.</p>
                      {requestsLoading && <p className="mt-2 text-xs text-sky-600">Loading donation requests...</p>}
                      {requestsError && <p className="mt-2 text-xs font-semibold text-rose-600">{requestsError}</p>}
                    </div>
                    <select value={requestFilter} onChange={(event) => { setRequestFilter(event.target.value); setRequestPage(1); }} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none focus:border-rose-400 focus:ring-4 focus:ring-rose-50">
                      <option value="All">All statuses</option>
                      {requestStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                  </div>
                  <div className="grid gap-4 xl:grid-cols-2">
                    {visibleRequests.map((request) => (
                      <article key={request.id} className="group rounded-2xl border border-slate-200 p-5 transition hover:border-rose-200 hover:shadow-lg hover:shadow-rose-900/5">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                          <div className="min-w-0">
                            <div className="mb-4 flex flex-wrap items-center gap-2">
                              <span className="flex h-11 min-w-12 items-center justify-center rounded-xl bg-rose-50 px-3 text-lg font-black text-[#bd1e36]">{request.bloodGroup}</span>
                              <span className={`rounded-full px-3 py-1.5 text-[10px] font-extrabold ring-1 ${requestStyles[request.status]}`}>{request.status}</span>
                            </div>
                            <h3 className="font-extrabold text-slate-900">{request.recipient}</h3>
                            <p className="mt-1 text-sm text-slate-500">{request.hospital}</p>
                            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-medium text-slate-400"><span>⌖ {request.district}</span><span>▦ {request.date}</span><span>#{request.id}</span></div>
                          </div>
                          <div className="w-full shrink-0 sm:w-40">
                            <label className="mb-2 block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Update status</label>
                            <select value={request.status} onChange={(event) => changeRequestStatus(request.id, event.target.value as RequestStatus)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs font-bold text-slate-700 outline-none focus:border-rose-400 focus:ring-4 focus:ring-rose-50">
                              {requestStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                            </select>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                  {visibleRequests.length === 0 && <div className="rounded-2xl border border-slate-200 bg-slate-50 p-12 text-center text-sm text-slate-500">No donation requests found.</div>}
                  <div className="mt-5 flex items-center justify-between gap-3">
                    <p className="text-xs font-medium text-slate-500">Page {requestPage} of {totalRequestPages}</p>
                    <div className="flex gap-2">
                      <button disabled={requestPage === 1} onClick={() => setRequestPage((page) => page - 1)} className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
                      <button disabled={requestPage === totalRequestPages} onClick={() => setRequestPage((page) => page + 1)} className="rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40">Next</button>
                    </div>
                  </div>
                </section>
              </>
            )}

            <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-[11px] text-slate-400 sm:flex-row sm:items-center">
              <p>© 2026 BloodLink. Connecting donors, saving lives.</p>
              <p className="font-semibold">Administration workspace · Demo data</p>
            </footer>
          </div>
        </section>
      </div>
    </main>
  );
}
