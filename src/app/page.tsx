const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const requests = [
  {
    name: "Urgent blood request",
    patient: "Patient at Square Hospital",
    group: "A+",
    location: "Panthapath, Dhaka",
    date: "24 Dec 2026",
    urgency: "Urgent",
  },
  {
    name: "Blood needed for surgery",
    patient: "Patient at United Hospital",
    group: "O-",
    location: "Gulshan, Dhaka",
    date: "25 Dec 2026",
    urgency: "Critical",
  },
  {
    name: "Blood donation request",
    patient: "Patient at Dhaka Medical College",
    group: "B+",
    location: "Bakshibazar, Dhaka",
    date: "26 Dec 2026",
    urgency: "Normal",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-[#202124]">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
          <a href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B91C1C] text-2xl font-bold text-white">
              +
            </div>
            <div>
              <span className="block text-xl font-extrabold tracking-tight">
                Blood<span className="text-[#B91C1C]">Link</span>
              </span>
              <span className="block text-[10px] font-medium tracking-[0.18em] text-gray-500">
                CONNECT. DONATE. SAVE LIVES.
              </span>
            </div>
          </a>

          <div className="hidden items-center gap-5 text-sm font-medium text-gray-600 xl:flex">
            <a href="/" className="text-[#B91C1C]">Home</a>
            <a href="/search" className="transition hover:text-[#B91C1C]">Find Donors</a>
            <a href="/donation-requests" className="transition hover:text-[#B91C1C]">Blood Requests</a>
            <a href="/funding" className="transition hover:text-[#B91C1C]">Funding</a>
            <a href="/chatbot" className="transition hover:text-[#B91C1C]">AI Assistant</a>
            <a href="#how-it-works" className="transition hover:text-[#B91C1C]">How It Works</a>
            <a href="#about" className="transition hover:text-[#B91C1C]">About Us</a>
          </div>

          <div className="flex items-center gap-3">
            <a href="/login" className="hidden rounded-lg px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 sm:block">
              Sign In
            </a>
            <a href="/register" className="rounded-lg bg-[#B91C1C] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#991B1B]">
              Become a Donor <span className="ml-1">→</span>
            </a>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="overflow-hidden bg-[#FAFAFA]">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-red-100 bg-white px-4 py-2 text-xs font-semibold tracking-wide text-[#B91C1C]">
              <span className="h-2 w-2 rounded-full bg-[#B91C1C]" />
              A COMMUNITY THAT SAVES LIVES
            </div>

            <h1 className="text-5xl leading-[1.12] font-extrabold tracking-tight text-[#191919] sm:text-6xl lg:text-[68px]">
              A small act.
              <br />
              <span className="text-[#B91C1C]">A second chance</span>
              <br />
              at life.
            </h1>

            <p className="mt-7 max-w-lg text-lg leading-8 text-gray-500">
              Connect with blood donors in your community. When every second
              matters, finding the right donor should be simple.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <a href="/search" className="rounded-lg bg-[#B91C1C] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-red-900/10 transition hover:-translate-y-0.5 hover:bg-[#991B1B]">
                Find a Blood Donor <span className="ml-2">→</span>
              </a>
              <a href="/register" className="rounded-lg border border-gray-200 bg-white px-7 py-4 text-sm font-bold text-gray-800 transition hover:border-gray-400 hover:bg-gray-50">
                Join as a Donor
              </a>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-6 border-t border-gray-200 pt-7">
              <div>
                <p className="text-2xl font-extrabold text-gray-900">8</p>
                <p className="mt-1 text-xs text-gray-500">Blood groups</p>
              </div>
              <div className="h-10 w-px bg-gray-200" />
              <div>
                <p className="text-2xl font-extrabold text-gray-900">24/7</p>
                <p className="mt-1 text-xs text-gray-500">Community access</p>
              </div>
              <div className="h-10 w-px bg-gray-200" />
              <div>
                <p className="text-2xl font-extrabold text-gray-900">One</p>
                <p className="mt-1 text-xs text-gray-500">Life-saving mission</p>
              </div>
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -right-8 -top-8 h-64 w-64 rounded-full bg-red-100/70 blur-3xl" />
            <div className="absolute -bottom-10 -left-8 h-56 w-56 rounded-full bg-orange-100/60 blur-3xl" />

            <div className="relative overflow-hidden rounded-[28px] bg-[#8F171D] p-8 text-white shadow-2xl shadow-red-950/20 sm:p-12">
              <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" />
              <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full border border-white/10" />

              <div className="relative">
                <p className="text-xs font-semibold tracking-[0.22em] text-red-100">
                  THE POWER OF DONATION
                </p>
                <h2 className="mt-5 max-w-sm text-4xl leading-tight font-bold sm:text-5xl">
                  Your blood can be someone&apos;s tomorrow.
                </h2>
                <p className="mt-5 max-w-sm text-sm leading-7 text-red-100">
                  A single donation can make a meaningful difference to people
                  who need blood. Be there when it matters most.
                </p>

                <div className="my-10 flex items-center justify-center">
                  <div className="flex h-48 w-48 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-inner backdrop-blur-sm sm:h-56 sm:w-56">
                    <div className="flex h-32 w-32 items-center justify-center rounded-full bg-white shadow-xl sm:h-40 sm:w-40">
                      <span className="text-8xl leading-none font-light text-[#B91C1C]">+</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/20 pt-6">
                  <span className="text-sm font-medium text-red-100">
                    Give blood. Give hope.
                  </span>
                  <span className="text-2xl">♥</span>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-6 -left-5 rounded-xl border border-gray-100 bg-white p-4 shadow-xl sm:-left-10">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-xl text-[#B91C1C]">
                  ♥
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">Be a lifesaver</p>
                  <p className="mt-1 text-xs text-gray-500">Your help matters</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Blood groups */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-[#B91C1C]">
              FIND YOUR MATCH
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Search by blood group
            </h2>
            <p className="mt-3 text-gray-500">
              Choose a blood group to start finding potential donors.
            </p>
          </div>
          <a href="/search" className="text-sm font-bold text-[#B91C1C] hover:underline">
            Advanced donor search →
          </a>
        </div>

        <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {bloodGroups.map((group) => (
            <a
              key={group}
              href={`/search?bloodGroup=${encodeURIComponent(group)}`}
              className="group rounded-xl border border-gray-200 bg-white p-5 text-center transition hover:-translate-y-1 hover:border-red-200 hover:shadow-lg hover:shadow-red-900/5"
            >
              <span className="text-3xl font-extrabold text-[#B91C1C] transition group-hover:scale-110">
                {group}
              </span>
              <span className="mt-2 block text-xs font-medium text-gray-400">
                Blood group
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Requests */}
      <section className="border-y border-gray-100 bg-[#FAFAFA]">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-[#B91C1C]">
                HELP SOMEONE TODAY
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                Recent blood requests
              </h2>
              <p className="mt-3 text-gray-500">
                Explore requests and see where your donation may help.
              </p>
            </div>
            <a href="/donation-requests" className="text-sm font-bold text-[#B91C1C] hover:underline">
              View all requests →
            </a>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {requests.map((request) => (
              <article key={request.patient} className="rounded-2xl border border-gray-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-gray-900/5">
                <div className="flex items-start justify-between gap-3">
                  <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-[#B91C1C]">
                    {request.urgency}
                  </span>
                  <span className="text-xs font-medium text-gray-400">
                    {request.date}
                  </span>
                </div>

                <div className="mt-6 flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#B91C1C] text-2xl font-extrabold text-white">
                    {request.group}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{request.name}</h3>
                    <p className="mt-1 text-sm text-gray-500">{request.patient}</p>
                  </div>
                </div>

                <div className="mt-6 border-t border-gray-100 pt-5">
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                    Location
                  </p>
                  <p className="mt-2 text-sm font-semibold text-gray-700">
                    {request.location}
                  </p>
                </div>

                <a href="/donation-requests" className="mt-6 flex w-full items-center justify-between rounded-lg border border-gray-200 px-4 py-3 text-sm font-bold text-gray-700 transition hover:border-[#B91C1C] hover:text-[#B91C1C]">
                  View request <span>→</span>
                </a>
              </article>
            ))}
          </div>
          <p className="mt-5 text-xs text-gray-400">
            Preview content only. These are sample requests for layout demonstration, not live patient information.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-[#B91C1C]">
            SIMPLE. MEANINGFUL. HUMAN.
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            How BloodLink works
          </h2>
          <p className="mt-4 leading-7 text-gray-500">
            Three simple steps bring donors and people in need closer together.
          </p>
        </div>

        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {[
            {
              number: "01",
              title: "Find a donor",
              description: "Search by blood group and location to find potential donors in your area.",
            },
            {
              number: "02",
              title: "Connect",
              description: "Explore donation requests and connect with people who need support.",
            },
            {
              number: "03",
              title: "Make a difference",
              description: "Donate blood through an appropriate medical facility and help save lives.",
            },
          ].map((step) => (
            <div key={step.number} className="border-t-2 border-red-100 pt-6">
              <span className="text-sm font-extrabold tracking-widest text-[#B91C1C]">
                {step.number}
              </span>
              <h3 className="mt-5 text-xl font-bold text-gray-900">{step.title}</h3>
              <p className="mt-3 leading-7 text-gray-500">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section id="about" className="px-6 pb-20 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-2xl bg-[#8F171D] px-8 py-14 text-center text-white sm:px-14">
          <p className="text-xs font-bold tracking-[0.2em] text-red-100">
            YOUR COMMUNITY NEEDS YOU
          </p>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl leading-tight font-bold sm:text-4xl">
            Someone out there may be waiting for your help.
          </h2>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-red-100">
            Become part of a community that believes every life is worth saving.
          </p>
          <a href="/register" className="mt-8 inline-flex rounded-lg bg-white px-7 py-4 text-sm font-bold text-[#991B1B] transition hover:bg-red-50">
            Become a Blood Donor →
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-[#FAFAFA]">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-3 lg:px-8">
          <div>
            <a href="/" className="text-2xl font-extrabold tracking-tight">
              Blood<span className="text-[#B91C1C]">Link</span>
            </a>
            <p className="mt-4 max-w-xs text-sm leading-7 text-gray-500">
              Connecting blood donors with people in need. Together, we can make a difference.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-gray-900">Explore</h3>
            <div className="mt-4 flex flex-col gap-3 text-sm text-gray-500">
              <a href="/search" className="hover:text-[#B91C1C]">Find Donors</a>
              <a href="/donation-requests" className="hover:text-[#B91C1C]">Blood Requests</a>
              <a href="/funding" className="hover:text-[#B91C1C]">Funding</a>
              <a href="/chatbot" className="hover:text-[#B91C1C]">AI Assistant</a>
              <a href="/register" className="hover:text-[#B91C1C]">Become a Donor</a>
            </div>
          </div>
          <div>
            <h3 className="font-bold text-gray-900">Our mission</h3>
            <p className="mt-4 max-w-xs text-sm leading-7 text-gray-500">
              Making it easier for communities across Bangladesh to connect through voluntary blood donation.
            </p>
          </div>
        </div>
        <div className="border-t border-gray-200 px-6 py-5 text-center text-xs text-gray-400">
          © 2026 BloodLink. Connecting people. Saving lives.
        </div>
      </footer>
    </main>
  );
}