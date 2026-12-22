
"use client";

import { useMemo, useState } from "react";

const presetAmounts = [100, 200, 500, 1000];

type Payment = {
  id: number;
  amount: number;
  date: string;
  status: "Successful" | "Pending";
};

export default function FundingPage() {
  const [amount, setAmount] = useState(200);
  const [customAmount, setCustomAmount] = useState("");
  const [name, setName] = useState("Rahim Ahmed");
  const [email, setEmail] = useState("rahim.demo@example.com");
  const [payments, setPayments] = useState<Payment[]>([
    {
      id: 1,
      amount: 500,
      date: "Dec 18, 2026",
      status: "Successful",
    },
    {
      id: 2,
      amount: 200,
      date: "Dec 12, 2026",
      status: "Successful",
    },
  ]);
  const [message, setMessage] = useState("");

  const finalAmount = useMemo(
    () => (customAmount.trim() ? Number(customAmount) : amount),
    [amount, customAmount]
  );

  function selectAmount(value: number) {
    setAmount(value);
    setCustomAmount("");
    setMessage("");
  }

  function handlePayment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim() || !email.trim()) {
      setMessage("Please provide your name and email.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage("Please enter a valid email address.");
      return;
    }

    if (!Number.isFinite(finalAmount) || finalAmount < 10) {
      setMessage("Please enter an amount of at least ৳10.");
      return;
    }

    const newPayment: Payment = {
      id: Date.now(),
      amount: finalAmount,
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      status: "Pending",
    };

    setPayments((previous) => [newPayment, ...previous]);
    setMessage(
      "Demo payment created successfully. No real money was charged. Payment history is temporary and resets when the page reloads."
    );
  }

  return (
    <main className="min-h-screen bg-[#fafafa] text-[#202124]">
      <nav className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <a href="/" className="text-2xl font-extrabold tracking-tight text-[#991b1b]">
            BloodLink<span className="text-gray-900">.</span>
          </a>
          <div className="flex items-center gap-5 text-sm font-medium">
            <a href="/dashboard" className="text-gray-600 hover:text-red-700">
              Dashboard
            </a>
            <a href="/profile" className="text-gray-600 hover:text-red-700">
              Profile
            </a>
            <a
              href="/funding"
              className="rounded-full bg-[#991b1b] px-5 py-2.5 text-white"
            >
              Funding
            </a>
          </div>
        </div>
      </nav>

      <section className="bg-[#7f1d1d] px-5 py-14 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-red-200">
            Support our mission
          </p>
          <h1 className="max-w-2xl text-4xl font-extrabold leading-tight md:text-5xl">
            Your contribution can help save lives.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-red-100">
            Support BloodLink and help us connect blood donors with people who
            need blood. Every contribution makes a difference.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-12 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
          <div className="mb-7">
            <p className="text-sm font-semibold text-red-700">MAKE A CONTRIBUTION</p>
            <h2 className="mt-2 text-2xl font-bold">Choose your amount</h2>
            <p className="mt-2 text-sm text-gray-500">
              Select an amount or enter a custom contribution.
            </p>
          </div>

          <form onSubmit={handlePayment} className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {presetAmounts.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => selectAmount(value)}
                  className={`rounded-xl border px-3 py-4 text-lg font-bold transition ${
                    amount === value && !customAmount
                      ? "border-red-700 bg-red-50 text-red-800"
                      : "border-gray-200 bg-white text-gray-700 hover:border-red-400"
                  }`}
                >
                  ৳{value.toLocaleString("en-BD")}
                </button>
              ))}
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Custom amount (BDT)
              </label>
              <input
                type="number"
                min="10"
                value={customAmount}
                onChange={(event) => {
                  setCustomAmount(event.target.value);
                  setMessage("");
                }}
                placeholder="Enter your amount"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Your name
                </label>
                <input
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-red-600"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Email address
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-red-600"
                />
              </div>
            </div>

            <div className="rounded-xl bg-gray-50 p-5">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>Contribution amount</span>
                <span>৳{Number.isFinite(finalAmount) ? finalAmount.toLocaleString("en-BD") : "0"}</span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-gray-200 pt-3 text-lg font-bold">
                <span>Total</span>
                <span className="text-red-700">
                  ৳{Number.isFinite(finalAmount) ? finalAmount.toLocaleString("en-BD") : "0"}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#991b1b] px-6 py-4 font-bold text-white transition hover:bg-[#7f1d1d]"
            >
              Continue to Payment
            </button>

            {message && (
              <p
                role="status"
                className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"
              >
                {message}
              </p>
            )}

            <p className="text-center text-xs leading-5 text-gray-400">
              Demo interface only. No real payment is processed.
            </p>
          </form>
        </div>

        <aside className="space-y-6">
          <div className="rounded-3xl bg-[#202124] p-7 text-white">
            <div className="text-3xl">♥</div>
            <h3 className="mt-5 text-xl font-bold">Why support BloodLink?</h3>
            <ul className="mt-5 space-y-4 text-sm leading-6 text-gray-300">
              <li>• Help improve access to blood donation information.</li>
              <li>• Support a stronger community of voluntary donors.</li>
              <li>• Help maintain and improve the BloodLink platform.</li>
            </ul>
          </div>

          <div className="rounded-3xl border border-gray-200 bg-white p-7">
            <h3 className="text-lg font-bold">Your support matters</h3>
            <p className="mt-3 text-sm leading-7 text-gray-500">
              BloodLink aims to make it easier for donors and recipients to
              connect. Your support helps this mission grow.
            </p>
          </div>
        </aside>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16">
        <div className="mb-6">
          <p className="text-sm font-semibold text-red-700">TRANSACTION RECORDS</p>
          <h2 className="mt-2 text-2xl font-bold">Payment history</h2>
          <p className="mt-2 text-sm text-gray-500">
            Your recent demo contribution records.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="hidden grid-cols-4 gap-4 bg-gray-50 px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500 sm:grid">
            <span>Transaction</span>
            <span>Amount</span>
            <span>Date</span>
            <span>Status</span>
          </div>

          {payments.map((payment) => (
            <div
              key={payment.id}
              className="grid gap-3 border-t border-gray-100 px-6 py-5 sm:grid-cols-4 sm:items-center sm:gap-4"
            >
              <span className="text-sm font-semibold text-gray-700">
                BL-{payment.id.toString().slice(-6)}
              </span>
              <span className="font-bold">
                ৳{payment.amount.toLocaleString("en-BD")}
              </span>
              <span className="text-sm text-gray-500">{payment.date}</span>
              <span>
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                    payment.status === "Successful"
                      ? "bg-green-50 text-green-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {payment.status}
                </span>
              </span>
            </div>
          ))}
        </div>

        <p className="mt-4 text-xs text-gray-400">
          Sample records are for interface demonstration only. They are not verified transactions.
        </p>
      </section>

      <footer className="border-t border-gray-200 bg-white px-5 py-7 text-center text-sm text-gray-500">
        © 2026 BloodLink. Connecting donors, saving lives.
      </footer>
    </main>
  );
}
