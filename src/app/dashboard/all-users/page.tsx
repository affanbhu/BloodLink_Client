"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

type User = {
  id: string;
  name: string;
  email: string;
  role: "donor" | "volunteer" | "admin";
  status: "active" | "blocked";
  image?: string;
  bloodGroup?: string;
};

type UsersResponse = {
  success: boolean;
  data: User[];
  pagination: {
    page: number;
    totalUsers: number;
    totalPages: number;
  };
};

export default function AllUsersPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });
      if (search.trim()) params.set("search", search.trim());
      if (status !== "all") params.set("status", status);

      const result = await apiRequest<UsersResponse>(
        `/api/users?${params.toString()}`
      );
      setUsers(result.data || []);
      setTotalPages(result.pagination?.totalPages || 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    if (!isPending && !session?.user) router.replace("/login");
  }, [isPending, session, router]);

  useEffect(() => {
    if (!isPending && session?.user) loadUsers();
  }, [isPending, session, loadUsers]);

  async function updateUser(id: string, endpoint: "role" | "status", value: string) {
    const action = endpoint === "role"
      ? `Change this user's role to ${value}?`
      : `${value === "blocked" ? "Block" : "Unblock"} this account?`;

    if (!window.confirm(action)) return;

    try {
      setActionId(id);
      setError("");
      setMessage("");

      await apiRequest(`/api/users/${encodeURIComponent(id)}/${endpoint}`, {
        method: "PATCH",
        body: JSON.stringify({ [endpoint]: value }),
      });

      setMessage("User updated successfully.");
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update user.");
    } finally {
      setActionId("");
    }
  }

  if (isPending || loading && !users.length && !error) {
    return <main className="flex min-h-screen items-center justify-center">Loading users...</main>;
  }

  return (
    <main className="min-h-screen bg-[#f8f8fa] px-4 py-8 text-gray-900 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <Link href="/dashboard" className="font-semibold text-red-800">← Admin Dashboard</Link>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-red-800">Administration</p>
            <h1 className="mt-2 text-3xl font-extrabold">All Users</h1>
            <p className="mt-2 text-gray-600">Manage BloodLink accounts, roles and access.</p>
          </div>
          <button onClick={loadUsers} className="rounded-xl border bg-white px-4 py-2 font-semibold hover:bg-gray-50">
            Refresh
          </button>
        </div>

        {error && <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {message && <p className="mt-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">{message}</p>}

        <section className="mt-6 rounded-2xl border bg-white p-4 shadow-sm">
          <div className="grid gap-3 md:grid-cols-[1fr_220px]">
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by name or email..."
              className="w-full rounded-xl border px-4 py-3 outline-none focus:border-red-700"
            />
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="rounded-xl border px-4 py-3"
            >
              <option value="all">All account statuses</option>
              <option value="active">Active</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {user.image ? (
                          <img src={user.image} alt="" className="h-10 w-10 rounded-full object-cover" />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 font-bold text-red-800">
                            {(user.name || "U").charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="font-bold">{user.name || "Unnamed user"}</p>
                          <p className="text-xs text-gray-500">{user.bloodGroup || "Blood group not set"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">{user.email}</td>
                    <td className="p-4">
                      <select
                        value={user.role}
                        disabled={actionId === user.id}
                        onChange={(e) => updateUser(user.id, "role", e.target.value)}
                        className="rounded-lg border px-2 py-2"
                      >
                        <option value="donor">Donor</option>
                        <option value="volunteer">Volunteer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="p-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${user.status === "active" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                        {user.status || "active"}
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        disabled={actionId === user.id}
                        onClick={() => updateUser(user.id, "status", user.status === "blocked" ? "active" : "blocked")}
                        className={`rounded-lg px-3 py-2 text-xs font-bold text-white disabled:opacity-50 ${user.status === "blocked" ? "bg-green-700" : "bg-red-700"}`}
                      >
                        {actionId === user.id ? "Saving..." : user.status === "blocked" ? "Unblock" : "Block"}
                      </button>
                    </td>
                  </tr>
                ))}
                {!loading && users.length === 0 && (
                  <tr><td colSpan={5} className="p-8 text-center text-gray-500">No users found.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              <button disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)} className="rounded-lg border px-4 py-2 disabled:opacity-40">Previous</button>
              <button disabled={page >= totalPages || loading} onClick={() => setPage((p) => p + 1)} className="rounded-lg border px-4 py-2 disabled:opacity-40">Next</button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
