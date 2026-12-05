import type { Metadata } from "next";

import data from "@/constants/data.json";

export const metadata: Metadata = {
  title: {
    default: "Sinar ERP",
    template: "%s · Sinar ERP",
  },
  description:
    "Sistem ERP PT Sinar Nusantara untuk operasional, keuangan, SDM, dan pengadaan.",
};

export type PageMeta = {
  title: string;
  description: string;
  role: ModuleId;
};

export function pageMetadata({ title, description, role }: PageMeta): Metadata {
  return {
    title,
    description,
    other: { role },
  };
}

export function detailMetadata(
  title: string,
  role: ModuleId,
  description = "",
): Metadata {
  return pageMetadata({ title, description, role });
}

export const pages: Record<string, PageMeta> = {
  "/hr/employees/new": {
    title: "Karyawan baru",
    description: "Lengkapi data pribadi, kepegawaian, dan dokumen.",
    role: "hr",
  },
  "/login": {
    title: "Masuk",
    description: "Masuk ke ruang kerja.",
    role: "dashboard",
  },
  "/forgot-password": {
    title: "Lupa kata sandi",
    description: "Pulihkan akses akun.",
    role: "dashboard",
  },
};

for (const nav of data.navigation) {
  for (const item of nav.items) {
    pages[item.href] = {
      title: item.label,
      description: item.description,
      role: nav.id as ModuleId,
    };
  }
}

pages["/shortcut"] = {
  title: "Pintasan",
  description: "Daftar pintasan keyboard di ruang kerja.",
  role: "dashboard",
};

export const routeMeta: { pattern: string; meta: PageMeta }[] = [
  ...Object.entries(pages).map(([pattern, meta]) => ({ pattern, meta })),
  {
    pattern: "/hr/employees/:id",
    meta: {
      title: "Detail karyawan",
      description: "Profil, kehadiran, cuti, dan riwayat.",
      role: "hr",
    },
  },
  {
    pattern: "/dashboard/project/:id",
    meta: {
      title: "Detail proyek",
      description: "Tugas, tonggak, dan anggaran.",
      role: "projects",
    },
  },
];

export function meta(href: string): Metadata {
  const page = pages[href];
  if (!page) throw new Error(`Metadata tidak ada untuk ${href}`);
  return pageMetadata(page);
}

export function employeeDetailTitle(id: string) {
  const employee = data.employees.find((item) => item.id === id);
  return {
    title: employee
      ? `${employee.firstName} ${employee.lastName}`
      : "Karyawan tidak ditemukan",
    description: employee?.employeeNumber ?? "Profil karyawan",
  };
}

export function projectDetailTitle(id: string) {
  const project = data.projects.find((item) => item.id === id);
  return {
    title: project?.name ?? "Proyek tidak ditemukan",
    description: project?.code ?? "Tugas, tonggak, dan anggaran.",
  };
}
