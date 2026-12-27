export default function Brand() {
  return (
    <a href="/" className="flex shrink-0 items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B91C1C] text-2xl font-bold text-white">
        +
      </div>

      <div>
        <span className="block text-xl font-extrabold tracking-tight text-[#202124]">
          Blood<span className="text-[#B91C1C]">Link</span>
        </span>
        <span className="block text-[10px] font-medium tracking-[0.18em] text-gray-500">
          CONNECT. DONATE. SAVE LIVES.
        </span>
      </div>
    </a>
  );
}
