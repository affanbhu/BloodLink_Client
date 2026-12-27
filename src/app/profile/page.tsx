"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

type Profile = {
  id?: string;
  name: string;
  email: string;
  image?: string;
  role?: string;
  status?: string;
  bloodGroup?: string;
  district: string;
  upazila: string;
};

type ProfileResponse = {
  success: boolean;
  message?: string;
  data: Profile;
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const result = await apiRequest<ProfileResponse>("/api/users/me");
        setProfile(result.data);
        setName(result.data.name || "");
        setImage(result.data.image || "");
        setBloodGroup(result.data.bloodGroup || "");
        setDistrict(result.data.district || "");
        setUpazila(result.data.upazila || "");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  function cancelEditing() {
    if (profile) {
      setName(profile.name || "");
      setImage(profile.image || "");
      setBloodGroup(profile.bloodGroup || "");
      setDistrict(profile.district || "");
      setUpazila(profile.upazila || "");
    }
    setEditing(false);
    setError("");
    setMessage("");
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const result = await apiRequest<ProfileResponse>("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name,
          image,
          bloodGroup,
          district,
          upazila,
        }),
      });

      setProfile(result.data);
      setName(result.data.name || "");
      setImage(result.data.image || "");
      setBloodGroup(result.data.bloodGroup || "");
      setDistrict(result.data.district || "");
      setUpazila(result.data.upazila || "");
      setEditing(false);
      setMessage("Your profile has been saved successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save your profile.");
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#B91C1C]";

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-[#202124]">
      <nav className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/" className="text-2xl font-extrabold text-[#B91C1C]">
            BloodLink<span className="text-gray-800">.</span>
          </Link>
          <div className="flex gap-5 text-sm font-semibold">
            <Link href="/" className="text-gray-600 hover:text-[#B91C1C]">Home</Link>
            <Link href="/dashboard" className="text-gray-600 hover:text-[#B91C1C]">Dashboard</Link>
            <Link href="/search" className="text-gray-600 hover:text-[#B91C1C]">Find donors</Link>
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-5xl px-5 py-12">
        <p className="text-sm font-bold uppercase tracking-widest text-[#B91C1C]">
          Account settings
        </p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">My Profile</h1>
        <p className="mt-2 text-gray-500">View and manage your saved donor information.</p>

        {message && (
          <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {message}
          </div>
        )}
        {error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-8 rounded-2xl border bg-white p-10 text-center text-gray-500">
            Loading your profile...
          </div>
        ) : !profile ? (
          <div className="mt-8 rounded-2xl border bg-white p-10 text-center">
            <p className="font-semibold">Your profile could not be loaded.</p>
            <p className="mt-2 text-sm text-gray-500">Please sign in and try again.</p>
            <Link href="/login" className="mt-5 inline-block font-semibold text-[#B91C1C]">
              Go to sign in
            </Link>
          </div>
        ) : (
          <div className="mt-8 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="bg-gradient-to-r from-[#8F171D] to-[#B91C1C] px-7 py-9 text-white">
              <div className="flex items-center gap-5">
                {image ? (
                  <img src={image} alt="Profile" className="h-20 w-20 rounded-full border-4 border-white/40 object-cover" />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white/40 bg-white text-3xl font-extrabold text-[#B91C1C]">
                    {name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h2 className="text-2xl font-bold">{profile.name}</h2>
                  <p className="mt-1 text-sm text-red-100">{profile.email}</p>
                  <span className="mt-3 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                    {profile.role || "Member"}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-9">
              <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold">Personal information</h3>
                  <p className="mt-1 text-sm text-gray-500">Your saved account and donor details.</p>
                </div>
                {!editing && (
                  <button
                    type="button"
                    onClick={() => { setEditing(true); setMessage(""); setError(""); }}
                    className="rounded-lg bg-[#B91C1C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#991B1B]"
                  >
                    Edit profile
                  </button>
                )}
              </div>

              {editing ? (
                <form onSubmit={handleSave} className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-semibold">Full name</label>
                    <input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-semibold">Profile image URL (optional)</label>
                    <input type="url" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-semibold">Blood group</label>
                    <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} className={inputClass}>
                      <option value="">Select blood group</option>
                      {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
                        <option key={group} value={group}>{group}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-semibold">District</label>
                    <input required value={district} onChange={(e) => setDistrict(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-semibold">Upazila</label>
                    <input required value={upazila} onChange={(e) => setUpazila(e.target.value)} className={inputClass} />
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button disabled={saving} type="submit" className="rounded-lg bg-[#B91C1C] px-7 py-3 font-semibold text-white hover:bg-[#991B1B] disabled:opacity-60">
                      {saving ? "Saving..." : "Save changes"}
                    </button>
                    <button disabled={saving} type="button" onClick={cancelEditing} className="rounded-lg border border-gray-300 px-7 py-3 font-semibold text-gray-700">
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2">
                  <div><p className="text-sm text-gray-500">Full name</p><p className="mt-1 font-semibold">{profile.name}</p></div>
                  <div><p className="text-sm text-gray-500">Email address</p><p className="mt-1 font-semibold">{profile.email}</p></div>
                  <div><p className="text-sm text-gray-500">Blood group</p><p className="mt-1 font-semibold">{profile.bloodGroup || "Not provided"}</p></div>
                  <div><p className="text-sm text-gray-500">District</p><p className="mt-1 font-semibold">{profile.district || "Not provided"}</p></div>
                  <div><p className="text-sm text-gray-500">Upazila</p><p className="mt-1 font-semibold">{profile.upazila || "Not provided"}</p></div>
                  <div><p className="text-sm text-gray-500">Account role</p><p className="mt-1 font-semibold capitalize">{profile.role || "Member"}</p></div>
                  <div><p className="text-sm text-gray-500">Account status</p><p className="mt-1 font-semibold capitalize">{profile.status || "Unknown"}</p></div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <Link href="/my-requests" className="rounded-2xl border border-gray-200 bg-white p-6 transition hover:border-red-200 hover:shadow-sm">
            <div className="text-2xl">🩸</div>
            <h3 className="mt-3 font-bold">My donation requests</h3>
            <p className="mt-1 text-sm text-gray-500">View and manage your donation requests.</p>
          </Link>
          <Link href="/search" className="rounded-2xl border border-gray-200 bg-white p-6 transition hover:border-red-200 hover:shadow-sm">
            <div className="text-2xl">🔎</div>
            <h3 className="mt-3 font-bold">Find blood donors</h3>
            <p className="mt-1 text-sm text-gray-500">Search for donors by blood group and location.</p>
          </Link>
        </div>
      </section>
    </main>
  );
}
