"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ROLE_LABEL } from "@/lib/permissions";
import { useSession } from "@/context/session.context";
import { createInitialData } from "@/mocks/initial-data";
import { controlClass } from "@/components/erp/ui";

const users = createInitialData().users;

export function LoginScreen() {
  const router = useRouter();
  const { signIn } = useSession();
  const [email, setEmail] = React.useState("aditya@sinarnusantara.co.id");
  const [password, setPassword] = React.useState("demo123");
  const [remember, setRemember] = React.useState(true);
  const [visible, setVisible] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  function enter(nextEmail = email, nextPassword = password) {
    setError("");
    if (!nextEmail.trim() || !nextPassword.trim()) {
      setError("Email dan kata sandi wajib diisi.");
      return;
    }
    if (!nextEmail.includes("@")) {
      setError("Masukkan email yang valid.");
      return;
    }
    setLoading(true);
    window.setTimeout(() => {
      const user = users.find((item) => item.email.toLowerCase() === nextEmail.trim().toLowerCase() && item.password === nextPassword);
      if (!user || user.status !== "active") {
        setLoading(false);
        setError("Email atau kata sandi tidak sesuai.");
        return;
      }
      signIn(
        { userId: user.id, employeeId: user.employeeId, name: user.name, email: user.email, role: user.role },
        remember,
      );
      router.replace("/dashboard");
    }, 500);
  }

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        enter();
      }}
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Masuk ke ruang kerja</h1>
        <p className="mt-1 text-sm text-muted-foreground">PT Sinar Nusantara · satu perusahaan, seluruh departemen.</p>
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
        <Link href="/forgot-password" className="text-[#2563EB]">
          Lupa kata sandi
        </Link>
      </div>
      <Button type="submit" disabled={loading} className="h-9">
        {loading ? <Spinner /> : null}
        Masuk
      </Button>
      <div className="grid gap-2">
        <p className="text-xs text-muted-foreground">Masuk cepat sebagai</p>
        <div className="flex flex-wrap gap-1.5">
          {users.map((user) => (
            <button key={user.id} type="button" className={controlClass + " h-7 w-auto px-2 text-xs"} onClick={() => enter(user.email, user.password)}>
              {ROLE_LABEL[user.role]}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}

export function ForgotScreen() {
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState("");
  const [done, setDone] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  return (
    <form
      className="grid gap-4"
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
          <Button type="submit" disabled={loading} className="h-9">
            {loading ? <Spinner /> : null}
            Kirim tautan
          </Button>
        </>
      )}
      <Link href="/login" className="text-sm text-[#2563EB]">
        Kembali masuk
      </Link>
    </form>
  );
}
