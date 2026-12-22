import Link from "next/link";

const requests = [
  { id: "BL-DEMO-001", blood: "A+", hospital: "Demo Medical College Hospital", date: "25 Dec 2026", status: "Pending" },
  { id: "BL-DEMO-002", blood: "O-", hospital: "Demo General Hospital", date: "28 Dec 2026", status: "In Progress" },
  { id: "BL-DEMO-003", blood: "B+", hospital: "Demo City Hospital", date: "30 Dec 2026", status: "Done" },
];

const links = [
  ["Overview", "/dashboard"],
  ["My Profile", "/profile"],
  ["Create Donation Request", "/donation-requests/create"],
  ["My Requests", "/my-requests"],
  ["Find Donors", "/search"],
];

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-[#f8f8fa] text-gray-900">
      <header className="border-b bg-white px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="text-2xl font-extrabold">
            Blood<span className="text-[#991b1b]">Link</span>
          </Link>
          <Link href="/login" className="rounded-lg border px-4 py-2 text-sm font-semibold">
            Sign in
          </Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl md:grid-cols-[230px_1fr]">
        <aside className="border-b bg-white p-5 md:min-h-screen md:border-b-0 md:border-r">
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-400">
            Donor workspace
          </p>
          <nav className="flex flex-wrap gap-2 md:flex-col">
            {links.map(([label, href], index) => (
              <Link
                key={href}
                href={href}
                className={`rounded-lg px-4 py-3 text-sm font-semibold transition hover:bg-red-50 hover:text-[#991b1b] ${
                  index === 0 ? "bg-red-50 text-[#991b1b]" : "text-gray-600"
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>
        </aside>

        <section className="p-5 sm:p-8">
          <p className="text-sm font-bold tracking-widest text-[#991b1b]">
            DONOR OVERVIEW
          </p>
          <h1 className="mt-2 text-3xl font-extrabold">
            Welcome to your dashboard
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage your donor profile and donation activity.
          </p>

          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Demo dashboard: all displayed profile and request information is sample data, not live patient information.
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["Blood Group", "A+"],
              ["Total Requests", "03"],
              ["Completed Donations", "01"],
              ["Account Status", "Active"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">{label}</p>
                <p className="mt-3 text-2xl font-extrabold text-gray-900">{value}</p>
                <p className="mt-1 text-xs text-gray-400">Demo information</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
            <div className="overflow-hidden rounded-xl border bg-white">
              <div className="flex items-center justify-between border-b p-5">
                <div>
                  <h2 className="font-bold">Recent donation requests</h2>
                  <p className="mt-1 text-xs text-gray-500">Latest three sample records</p>
                </div>
                <Link href="/my-requests" className="text-sm font-bold text-[#991b1b]">
                  View all →
                </Link>
              </div>

              {requests.map((request) => (
                <div key={request.id} className="flex flex-wrap items-center justify-between gap-3 border-b p-5 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-red-50 font-bold text-[#991b1b]">
                      {request.blood}
                    </div>
                    <div>
                      <p className="text-sm font-bold">{request.hospital}</p>
                      <p className="mt-1 text-xs text-gray-500">{request.date} · {request.id}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold">
                    {request.status}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-xl border bg-white p-5">
              <h2 className="font-bold">Quick actions</h2>
              <p className="mt-1 text-sm text-gray-500">Useful donor shortcuts</p>
              <div className="mt-5 space-y-3">
                <Link href="/donation-requests/create" className="block rounded-lg bg-[#991b1b] p-4 text-center text-sm font-bold text-white hover:bg-[#7f1d1d]">
                  + Create donation request
                </Link>
                <Link href="/search" className="block rounded-lg border p-4 text-center text-sm font-semibold hover:bg-red-50">
                  Find blood donors →
                </Link>
                <Link href="/profile" className="block rounded-lg border p-4 text-center text-sm font-semibold hover:bg-red-50">
                  Update my profile →
                </Link>
              </div>
              <div className="mt-6 rounded-lg bg-[#8f171d] p-5 text-white">
                <h3 className="text-lg font-bold">Be someone's reason to smile.</h3>
                <p className="mt-2 text-sm leading-6 text-red-100">
                  Your willingness to donate can make a meaningful difference.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
