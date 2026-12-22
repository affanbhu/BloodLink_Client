
"use client";

import { useMemo, useState } from "react";

const districts = [
  "Dhaka",
  "Narsingdi",
  "Gazipur",
  "Narayanganj",
  "Chattogram",
  "Cumilla",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Rangpur",
  "Mymensingh",
];

const upazilas: Record<string, string[]> = {
  Dhaka: ["Dhamrai", "Dohar", "Keraniganj", "Savar", "Tejgaon"],
  Narsingdi: [
    "Narsingdi Sadar",
    "Belabo",
    "Monohardi",
    "Palash",
    "Raipura",
    "Shibpur",
  ],
  Gazipur: ["Gazipur Sadar", "Kaliakair", "Kapasia", "Sreepur"],
  Narayanganj: [
    "Narayanganj Sadar",
    "Araihazar",
    "Sonargaon",
    "Rupganj",
  ],
  Chattogram: [
    "Chattogram Sadar",
    "Anwara",
    "Boalkhali",
    "Hathazari",
  ],
  Cumilla: ["Cumilla Sadar", "Daudkandi", "Chandina", "Laksam"],
  Sylhet: ["Sylhet Sadar", "Beanibazar", "Golapganj", "Jaintiapur"],
  Rajshahi: ["Rajshahi Sadar", "Bagha", "Godagari", "Paba"],
  Khulna: ["Khulna Sadar", "Batiaghata", "Dumuria", "Paikgacha"],
  Barishal: ["Barishal Sadar", "Bakerganj", "Babuganj", "Mehendiganj"],
  Rangpur: ["Rangpur Sadar", "Badarganj", "Gangachara", "Mithapukur"],
  Mymensingh: [
    "Mymensingh Sadar",
    "Bhaluka",
    "Gaffargaon",
    "Trishal",
  ],
};

type Donor = {
  id: number;
  name: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  phone: string;
  lastDonation: string;
  available: boolean;
};

const demoDonors: Donor[] = [
  {
    id: 1,
    name: "Rahim Ahmed",
    bloodGroup: "A+",
    district: "Dhaka",
    upazila: "Savar",
    phone: "01XXXXXXXXX",
    lastDonation: "3 months ago",
    available: true,
  },
  {
    id: 2,
    name: "Karim Hasan",
    bloodGroup: "O+",
    district: "Narsingdi",
    upazila: "Narsingdi Sadar",
    phone: "01XXXXXXXXX",
    lastDonation: "4 months ago",
    available: true,
  },
  {
    id: 3,
    name: "Nusrat Jahan",
    bloodGroup: "B+",
    district: "Gazipur",
    upazila: "Kaliakair",
    phone: "01XXXXXXXXX",
    lastDonation: "2 months ago",
    available: true,
  },
  {
    id: 4,
    name: "Sakib Hossain",
    bloodGroup: "O+",
    district: "Narsingdi",
    upazila: "Palash",
    phone: "01XXXXXXXXX",
    lastDonation: "5 months ago",
    available: true,
  },
  {
    id: 5,
    name: "Mim Akter",
    bloodGroup: "AB+",
    district: "Dhaka",
    upazila: "Dhamrai",
    phone: "01XXXXXXXXX",
    lastDonation: "6 months ago",
    available: true,
  },
  {
    id: 6,
    name: "Hasan Mahmud",
    bloodGroup: "A-",
    district: "Narsingdi",
    upazila: "Shibpur",
    phone: "01XXXXXXXXX",
    lastDonation: "1 month ago",
    available: true,
  },
];

const bloodGroups = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

export default function SearchDonorsPage() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [searched, setSearched] = useState(false);

  const results = useMemo(() => {
    if (!searched) return [];

    return demoDonors.filter((donor) => {
      return (
        (!bloodGroup || donor.bloodGroup === bloodGroup) &&
        (!district || donor.district === district) &&
        (!upazila || donor.upazila === upazila) &&
        donor.available
      );
    });
  }, [bloodGroup, district, upazila, searched]);

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearched(true);
  }

  function handleReset() {
    setBloodGroup("");
    setDistrict("");
    setUpazila("");
    setSearched(false);
  }

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-[#202124]">
      <nav className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <a href="/" className="text-2xl font-extrabold text-[#B91C1C]">
            BloodLink<span className="text-gray-800">.</span>
          </a>

          <div className="flex items-center gap-5 text-sm font-semibold">
            <a href="/" className="text-gray-600 hover:text-[#B91C1C]">
              Home
            </a>
            <a href="/login" className="text-gray-600 hover:text-[#B91C1C]">
              Login
            </a>
            <a
              href="/register"
              className="rounded-lg bg-[#B91C1C] px-4 py-2.5 text-white hover:bg-[#991B1B]"
            >
              Become a donor
            </a>
          </div>
        </div>
      </nav>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-14">
          <div className="max-w-2xl">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#B91C1C]">
              Find a blood donor
            </p>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Find the right donor.
              <span className="text-[#B91C1C]"> Save a life.</span>
            </h1>
            <p className="mt-5 leading-7 text-gray-500">
              Search for blood donors by blood group and location.
              Connect with potential donors when every moment matters.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-9">
          <div className="mb-7">
            <h2 className="text-xl font-bold">Search blood donors</h2>
            <p className="mt-1 text-sm text-gray-500">
              Select your required blood group and location.
            </p>
          </div>

          <form onSubmit={handleSearch}>
            <div className="grid gap-5 md:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Blood group
                </label>
                <select
                  value={bloodGroup}
                  onChange={(event) => setBloodGroup(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#B91C1C] focus:ring-2 focus:ring-red-100"
                >
                  <option value="">All blood groups</option>
                  {bloodGroups.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  District
                </label>
                <select
                  value={district}
                  onChange={(event) => {
                    setDistrict(event.target.value);
                    setUpazila("");
                  }}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#B91C1C] focus:ring-2 focus:ring-red-100"
                >
                  <option value="">All districts</option>
                  {districts.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Upazila
                </label>
                <select
                  value={upazila}
                  onChange={(event) => setUpazila(event.target.value)}
                  disabled={!district}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#B91C1C] focus:ring-2 focus:ring-red-100 disabled:cursor-not-allowed disabled:bg-gray-100"
                >
                  <option value="">All upazilas</option>
                  {(upazilas[district] || []).map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="submit"
                className="rounded-lg bg-[#B91C1C] px-7 py-3 font-semibold text-white transition hover:bg-[#991B1B]"
              >
                Search donors
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border border-gray-300 px-7 py-3 font-semibold text-gray-600 transition hover:bg-gray-50"
              >
                Reset filters
              </button>
            </div>
          </form>
        </div>

        {searched && (
          <div className="mt-12">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">Search results</h2>
                <p className="mt-1 text-sm text-gray-500">
                  {results.length} demo donor
                  {results.length === 1 ? "" : "s"} found
                </p>
              </div>
              <span className="rounded-full bg-red-50 px-4 py-2 text-sm font-semibold text-[#B91C1C]">
                Demo data
              </span>
            </div>

            {results.length > 0 ? (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {results.map((donor) => (
                  <article
                    key={donor.id}
                    className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-lg font-bold text-[#B91C1C]">
                          {donor.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-bold">{donor.name}</h3>
                          <p className="text-sm text-gray-500">
                            {donor.district}, {donor.upazila}
                          </p>
                        </div>
                      </div>

                      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#B91C1C] text-sm font-extrabold text-white">
                        {donor.bloodGroup}
                      </span>
                    </div>

                    <div className="mt-6 space-y-3 border-t border-gray-100 pt-5 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Last donation</span>
                        <span className="font-semibold">
                          {donor.lastDonation}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Availability</span>
                        <span className="font-semibold text-green-600">
                          Available
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled
                      className="mt-6 w-full cursor-not-allowed rounded-lg bg-gray-100 px-4 py-3 text-sm font-bold text-gray-500"
                      title="Contact feature will be connected later"
                    >
                      Contact feature coming soon
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
                <div className="text-4xl">🩸</div>
                <h3 className="mt-4 text-lg font-bold">
                  No matching demo donors
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Try another blood group or location.
                </p>
              </div>
            )}

            <p className="mt-6 text-xs leading-5 text-gray-500">
              These are fictional demonstration profiles, not real donors.
              Do not use the displayed information to contact anyone.
              Real donor records will be loaded from the database later.
            </p>
          </div>
        )}

        {!searched && (
          <div className="mt-10 rounded-xl bg-red-50 p-6">
            <p className="text-sm leading-6 text-red-900">
              <strong>How it works:</strong> Choose a blood group and
              location, then search to view matching demonstration
              profiles. Real donor search will be enabled after backend
              and database integration.
            </p>
          </div>
        )}
      </section>

      <footer className="mt-10 border-t border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-5 py-7 text-sm text-gray-500 sm:flex-row">
          <p>
            © 2026 BloodLink. Every drop matters.
          </p>
          <a href="/" className="font-semibold text-[#B91C1C]">
            Back to home
          </a>
        </div>
      </footer>
    </main>
  );
}
