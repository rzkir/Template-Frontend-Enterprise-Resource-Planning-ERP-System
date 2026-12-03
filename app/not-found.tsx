import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-6">
      <div className="max-w-md text-center">
        <p className="text-sm text-slate-500">404</p>
        <h1 className="mt-2 text-2xl font-semibold">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-sm text-slate-500">Alamat ini tidak ada di ruang kerja Sinar ERP.</p>
        <Link href="/dashboard" className="mt-4 inline-flex h-8 items-center rounded-lg bg-[#2563EB] px-3 text-sm text-white">
          Ke dasbor
        </Link>
      </div>
    </div>
  );
}
