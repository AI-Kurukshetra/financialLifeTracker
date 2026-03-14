export default function GlobalLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8f6f2] text-slate-700">
      <div className="space-y-3 text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-teal-500 border-t-transparent" />
        <p className="text-sm font-semibold tracking-wide">Preparing your Financial Life Tracker…</p>
      </div>
    </div>
  );
}
