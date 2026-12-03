export function readCookie(name: string) {
  if (typeof document === "undefined") return null;
  const part = document.cookie.split("; ").find((item) => item.startsWith(`${name}=`));
  if (!part) return null;
  return decodeURIComponent(part.slice(name.length + 1));
}

export function writeCookie(name: string, value: string, maxAge: number) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}`;
}

export function clearCookie(name: string) {
  document.cookie = `${name}=; path=/; max-age=0`;
}
