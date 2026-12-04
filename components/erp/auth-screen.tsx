"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { LoginDialog } from "@/components/dialog/login.dialog";
import { useSession } from "@/context/session.context";
import { useSpleshScreen } from "@/context/spleshscreen.context";
import { toast } from "@/components/ui/toast";
import raw from "@/constants/data.json";

const PHOTO = "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80";
const users = raw.users as AppUser[];

export function LoginScreen() {
  const router = useRouter();
  const { signIn } = useSession();
  const splash = useSpleshScreen();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [remember, setRemember] = React.useState(true);
  const [visible, setVisible] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  function pick(user: AppUser) {
    setEmail(user.email);
    setPassword(user.password);
    setError("");
  }

  function enter() {
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Email dan kata sandi wajib diisi.");
      return;
    }
    if (!email.includes("@")) {
      setError("Masukkan email yang valid.");
      return;
    }
    setLoading(true);
    splash.show();
    window.setTimeout(() => {
      const user = users.find((item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password);
      if (!user || user.status !== "active") {
        setLoading(false);
        splash.hide();
        setError("Email atau kata sandi tidak sesuai.");
        return;
      }
      signIn(
        { userId: user.id, employeeId: user.employeeId, name: user.name, email: user.email, role: user.role },
        remember,
      );
      toast.add({ title: `Selamat datang, ${user.name}`, type: "success" });
      router.replace("/dashboard");
    }, 500);
  }

  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-2">
      <section className="relative hidden overflow-hidden lg:block">
        <img src={PHOTO} alt="Kantor PT Sinar Nusantara" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-slate-950/90 via-slate-950/40 to-slate-950/10" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-white/15 font-semibold backdrop-blur">S</div>
            <span className="font-semibold">Sinar ERP</span>
          </div>
          <div className="max-w-lg">
            <h2 className="text-4xl leading-tight font-semibold tracking-tight">Satu ruang kerja untuk seluruh PT.</h2>
            <p className="mt-4 text-sm text-white/75">SDM, keuangan, inventaris, pengadaan, penjualan, proyek, dan persetujuan dalam satu antarmuka.</p>
          </div>
        </div>
      </section>
      <section className="flex items-center justify-center px-6 py-12">
        <form
          className="grid w-full max-w-sm gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            enter();
          }}
        >
          <div>
            <div className="mb-6 grid size-11 place-items-center rounded-xl bg-primary font-semibold text-primary-foreground lg:hidden">S</div>
            <h1 className="text-2xl font-semibold tracking-tight">Masuk ke ruang kerja</h1>
            <p className="mt-1 text-sm text-muted-foreground">PT Sinar Nusantara · seluruh departemen.</p>
          </div>
          {error ? (
            <Alert variant="destructive">
              <AlertTitle>Tidak dapat masuk</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
          <label className="grid gap-1.5 text-[13px] font-medium">
            Email
            <Input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required aria-invalid={Boolean(error)} />
          </label>
          <label className="grid gap-1.5 text-[13px] font-medium">
            Kata sandi
            <span className="relative">
              <Input type={visible ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required className="pr-10" />
              <button type="button" className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground" onClick={() => setVisible((value) => !value)} aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}>
                {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </span>
          </label>
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
              Ingat saya
            </label>
            <Link href="/forgot-password" className="text-primary hover:underline">
              Lupa kata sandi
            </Link>
          </div>
          <Button type="submit" disabled={loading} className="h-10">
            {loading ? "Memproses…" : "Masuk"}
          </Button>
          <LoginDialog users={users} onPick={pick} />
        </form>
      </section>
    </div>
  );
}

export function ForgotScreen() {
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState("");
  const [done, setDone] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  return (
    <div className="grid min-h-dvh place-items-center bg-background px-6 py-12">
      <form
        className="grid w-full max-w-sm gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!email.includes("@")) {
            setError("Masukkan email yang valid.");
            return;
          }
          setError("");
          setLoading(true);
          window.setTimeout(() => {
            setLoading(false);
            setDone(true);
          }, 400);
        }}
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Pulihkan kata sandi</h1>
          <p className="mt-1 text-sm text-muted-foreground">Kami menampilkan konfirmasi yang sama untuk semua email. Pengiriman surat belum terhubung.</p>
        </div>
        {error ? (
          <Alert variant="destructive">
            <AlertTitle>Periksa email</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
        {done ? (
          <Alert>
            <AlertTitle>Permintaan diterima</AlertTitle>
            <AlertDescription>Jika akun terdaftar, tautan pemulihan akan dikirim. Pada prototipe ini tidak ada email yang benar-benar terkirim.</AlertDescription>
          </Alert>
        ) : (
          <>
            <label className="grid gap-1.5 text-[13px] font-medium">
              Email kerja
              <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </label>
            <Button type="submit" disabled={loading} className="h-10">
              {loading ? <Spinner /> : null}
              Kirim tautan
            </Button>
          </>
        )}
        <Link href="/login" className="text-sm text-primary hover:underline">
          Kembali masuk
        </Link>
      </form>
    </div>
  );
}
