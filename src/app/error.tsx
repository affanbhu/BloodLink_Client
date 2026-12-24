"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAFAFA] px-6 py-16">
      <div className="w-full max-w-xl text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-red-50 text-5xl font-light text-[#B91C1C]">
          +
        </div>

        <p className="mt-8 text-sm font-bold tracking-[0.25em] text-[#B91C1C]">
          BLOODLINK
        </p>

        <h1 className="mt-4 text-3xl font-extrabold text-gray-900">
          Something went wrong
        </h1>

        <p className="mx-auto mt-4 max-w-md leading-7 text-gray-500">
          An unexpected error occurred. Please try again. Your journey to
          connecting donors and saving lives can continue.
        </p>

        <button
          onClick={() => reset()}
          className="mt-8 rounded-full bg-[#B91C1C] px-8 py-3 font-semibold text-white transition hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B91C1C]"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
