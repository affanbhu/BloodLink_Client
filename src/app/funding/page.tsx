"use client";
import Brand from "@/components/brand";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

const presetAmounts = [100, 200, 500, 1000];

type Profile = {
  id: string;
  name: string;
  email: string;
};

type Funding = {
  name: string;
  tranId: string;
  amount: number;
  currency: "BDT";
  status: "pending" | "success" | "failed" | "canceled";
  createdAt: string;
  validatedAt?: string;
};

type ProfileResponse = {
  success: boolean;
  data: Profile;
};

type FundingResponse = {
  success: boolean;
  data: Funding[];
};

type InitiateResponse = {
  success: boolean;
  data: {
    gatewayUrl: string;
    tranId: string;
  };
};

const statusStyles: Record<Funding["status"], string> = {
  pending: "bg-amber-50 text-amber-700",
  success: "bg-green-50 text-green-700",
  failed: "bg-red-50 text-red-700",
  canceled: "bg-gray-100 text-gray-600",
};

const statusLabels: Record<Funding["status"], string> = {
  pending: "Pending",
  success: "Successful",
  failed: "Failed",
  canceled: "Canceled",
};

export default function FundingPage() {
  const router = useRouter();
  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [payments, setPayments] = useState<Funding[]>([]);
  const [amount, setAmount] = useState(200);
  const [customAmount, setCustomAmount] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Dhaka");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const finalAmount = customAmount.trim()
    ? Number(customAmount)
    : amount;

  const loadFundingData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [profileResult, fundingResult] = await Promise.all([
        apiRequest<ProfileResponse>("/api/users/me"),
        apiRequest<FundingResponse>("/api/funding"),
      ]);

      setProfile(profileResult.data);
      setPayments(fundingResult.data || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your funding information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (sessionLoading) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    loadFundingData();

    const status = new URLSearchParams(window.location.search).get("status");

    if (status === "success") {
      setMessage(
        "Payment submitted. Your transaction will appear as successful after gateway verification."
      );
    } else if (status === "failed") {
      setError("The payment was unsuccessful. You can try again.");
    } else if (status === "review") {
      setMessage(
        "Your payment is being reviewed. Please refresh your transaction history shortly."
      );
    } else if (status === "invalid") {
      setError(
        "We could not verify this payment. Please contact BloodLink support if money was deducted."
      );
    }
  }, [sessionLoading, session, router, loadFundingData]);

  function selectAmount(value: number) {
    setAmount(value);
    setCustomAmount("");
    setError("");
  }

  async function handlePayment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!Number.isFinite(finalAmount) || finalAmount < 10 || finalAmount > 500000) {
      setError("Enter an amount between ৳10 and ৳500,000.");
      return;
    }

    if (!Number.isInteger(finalAmount * 100)) {
      setError("Please enter a valid amount with up to two decimal places.");
      return;
    }

    if (phone.trim().length < 6 || phone.trim().length > 20) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (address.trim().length < 5 || address.trim().length > 150) {
      setError("Please enter an address between 5 and 150 characters.");
      return;
    }

    if (!city.trim() || city.trim().length > 80) {
      setError("Please enter a valid city.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      const result = await apiRequest<InitiateResponse>(
        "/api/funding/initiate",
        {
          method: "POST",
          body: JSON.stringify({
            amount: finalAmount,
            phone: phone.trim(),
            address: address.trim(),
            city: city.trim(),
          }),
        }
      );

      if (!result.data?.gatewayUrl) {
        throw new Error("The payment gateway did not return a checkout URL.");
      }

      window.location.assign(result.data.gatewayUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to start the payment. Please try again."
      );
      setSubmitting(false);
    }
  }

  if (sessionLoading || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-sm font-medium text-gray-600">
          Loading your funding account...
        </p>
      </main>
    );
  }

  if (!session?.user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-600">Redirecting to login...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fafafa] text-gray-900">
      <nav className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Brand />

          <div className="flex flex-wrap items-center justify-end gap-2 text-xs font-medium sm:gap-5 sm:text-sm">
            <Link href="/dashboard" className="text-gray-600 hover:text-red-700">
              Dashboard
            </Link>
            <Link href="/profile" className="text-gray-600 hover:text-red-700">
              Profile
            </Link>
            <span className="rounded-full bg-red-800 px-5 py-2.5 text-white">
              Funding
            </span>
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
            <p className="text-sm font-semibold text-red-700">
              MAKE A CONTRIBUTION
            </p>
            <h2 className="mt-2 text-2xl font-bold">Choose your amount</h2>
            <p className="mt-2 text-sm text-gray-500">
              Contribute securely through SSLCOMMERZ.
            </p>
          </div>

          <form onSubmit={handlePayment} className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {presetAmounts.map((value) => (
                <button
                  key={value}
                  type="button"
                  disabled={submitting}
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
                max="500000"
                step="0.01"
                value={customAmount}
                disabled={submitting}
                onChange={(event) => {
                  setCustomAmount(event.target.value);
                  setError("");
                }}
                placeholder="Enter your amount"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
              />
            </div>

            <div className="rounded-xl bg-gray-50 p-5">
              <p className="text-sm font-semibold text-gray-700">
                Account information
              </p>
              <p className="mt-3 text-sm text-gray-600">
                Name: <strong>{profile?.name || "Your account"}</strong>
              </p>
              <p className="mt-2 text-sm text-gray-600">
                Email: <strong>{profile?.email || "Not available"}</strong>
              </p>
              <p className="mt-2 text-xs text-gray-500">
                Your name and email are taken from your logged-in account.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Phone number
                </label>
                <input
                  required
                  value={phone}
                  disabled={submitting}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  City
                </label>
                <input
                  required
                  value={city}
                  disabled={submitting}
                  onChange={(event) => setCity(event.target.value)}
                  placeholder="Your city"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-red-600"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Address
              </label>
              <input
                required
                value={address}
                disabled={submitting}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Enter your address"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-red-600"
              />
            </div>

            <div className="rounded-xl bg-gray-50 p-5">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>Contribution amount</span>
                <span>
                  ৳{Number.isFinite(finalAmount)
                    ? finalAmount.toLocaleString("en-BD")
                    : "0"}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-gray-200 pt-3 text-lg font-bold">
                <span>Total</span>
                <span className="text-red-700">
                  ৳{Number.isFinite(finalAmount)
                    ? finalAmount.toLocaleString("en-BD")
                    : "0"}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#991b1b] px-6 py-4 font-bold text-white transition hover:bg-[#7f1d1d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Connecting to SSLCOMMERZ..." : "Continue to Secure Payment"}
            </button>

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                {error}
              </p>
            )}

            {message && (
              <p role="status" className="rounded-xl bg-green-50 p-4 text-sm leading-6 text-green-800">
                {message}
              </p>
            )}

            <p className="text-center text-xs leading-5 text-gray-400">
              Payments are processed through the SSLCOMMERZ sandbox while
              BloodLink is in testing mode.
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
          <p className="text-sm font-semibold text-red-700">
            TRANSACTION RECORDS
          </p>
          <h2 className="mt-2 text-2xl font-bold">Payment history</h2>
          <p className="mt-2 text-sm text-gray-500">
            Your recent contributions and their payment status.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
          {payments.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-gray-500">
              {loading
                ? "Loading transactions..."
                : "No contributions have been recorded yet."}
            </p>
          ) : (
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-gray-50">
                <tr className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  <th className="px-6 py-4">Donor Name</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {payments.map((payment) => (
                  <tr key={payment.tranId} className="hover:bg-gray-50">
                    <td className="px-6 py-5">
                      <span className="block text-sm font-semibold text-gray-800">
                        {payment.name || "Anonymous donor"}
                      </span>
                      <span className="mt-1 block break-all text-xs text-gray-400">
                        Ref: {payment.tranId}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-5 text-sm font-bold text-gray-800">
                      ৳{payment.amount.toLocaleString("en-BD")}
                    </td>
                    <td className="whitespace-nowrap px-6 py-5 text-sm text-gray-500">
                      {new Date(payment.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${statusStyles[payment.status]}`}
                      >
                        {statusLabels[payment.status]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <button
          type="button"
          onClick={loadFundingData}
          disabled={loading}
          className="mt-4 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:border-red-400 disabled:opacity-50"
        >
          Refresh payment history
        </button>
      </section>

      <footer className="border-t border-gray-200 bg-white px-5 py-7 text-center text-sm text-gray-500">
        © 2026 BloodLink. Connecting donors, saving lives.
      </footer>
    </main>
  );
}
