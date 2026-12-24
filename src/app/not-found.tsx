import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAFAFA] px-6 py-16">
      <div className="w-full max-w-xl text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-red-50 text-5xl font-light text-[#B91C1C]">
          +
        </div>

        <p className="mt-8 text-sm font-bold tracking-[0.25em] text-[#B91C1C]">
          BLOODLINK
        </p>

        <h1 className="mt-4 text-8xl font-extrabold tracking-tight text-gray-900">
          404
        </h1>

        <h2 className="mt-4 text-2xl font-bold text-gray-900">
          This page couldn&apos;t be found
        </h2>

        <p className="mx-auto mt-4 max-w-md leading-7 text-gray-500">
          The page you&apos;re looking for may have moved or no longer exists.
          Let&apos;s get you back to connecting donors and saving lives.
        </p>

        <Link
          href="/"
          className="mt-8 inline-flex items-center justify-center rounded-full bg-[#B91C1C] px-8 py-3 font-semibold text-white transition hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B91C1C]"
        >
          Back to homepage
        </Link>
      </div>
    </main>
  );
}
