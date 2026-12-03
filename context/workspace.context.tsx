"use client";

import * as React from "react";
import { toast } from "@/components/ui/toast";
import { useCache } from "@/hooks/cache";
import { allows } from "@/lib/permissions";
import { uid } from "@/lib/format";
import { createInitialData } from "@/mocks/initial-data";
import type {
  Action,
  Activity,
  ApprovalItem,
  Asset,
  Customer,
  Department,
  DocumentItem,
  Employee,
  ExpenseClaim,
  Lead,
  ModuleId,
  Product,
  PurchaseRequest,
  RoleId,
  StockMovement,
  Supplier,
  Task,
  Workflow,
  WorkspaceData,
} from "@/types/erp";
import { useSession } from "@/context/session.context";

type WorkspaceContextValue = {
  data: WorkspaceData;
  can: (module: ModuleId, action: Action) => boolean;
  resetDemo: () => void;
  updateCompany: (patch: Partial<WorkspaceData["company"]>) => void;
  updatePreferences: (patch: Partial<WorkspaceData["preferences"]>) => void;
  togglePermission: (role: RoleId, module: ModuleId, action: Action) => void;
  updateWorkflow: (workflow: Workflow) => void;
  setUserRole: (userId: string, role: RoleId) => void;
  setUserStatus: (userId: string, status: WorkspaceData["users"][number]["status"]) => void;
  saveEmployee: (employee: Employee, isNew: boolean) => void;
  archiveEmployee: (id: string) => void;
  saveDepartment: (department: Department, isNew: boolean) => void;
  checkIn: (employeeId: string) => void;
  checkOut: (employeeId: string) => void;
  requestCorrection: (employeeId: string, date: string, note: string) => void;
  requestLeave: (input: Omit<WorkspaceData["leaves"][number], "id" | "status" | "createdAt">) => void;
  saveExpense: (input: Omit<ExpenseClaim, "id" | "number" | "status"> & { status?: ExpenseClaim["status"] }) => void;
  payExpense: (id: string) => void;
  savePurchaseRequest: (input: Omit<PurchaseRequest, "id" | "requestNumber" | "status" | "createdAt" | "updatedAt">) => void;
  createOrderFromRequest: (requestId: string) => void;
  advancePurchaseOrder: (id: string) => void;
  receiveGoods: (orderId: string) => void;
  saveProduct: (product: Product, isNew: boolean) => void;
  saveSupplier: (supplier: Supplier, isNew: boolean) => void;
  saveCustomer: (customer: Customer, isNew: boolean) => void;
  saveMovement: (movement: Omit<StockMovement, "id" | "number" | "status"> & { status?: StockMovement["status"] }) => void;
  confirmTransfer: (id: string) => void;
  adjustStock: (productId: string, warehouseId: string, delta: number, note: string) => void;
  moveLead: (id: string, stage: Lead["stage"]) => void;
  advanceSalesOrder: (id: string) => void;
  acceptQuote: (id: string) => void;
  saveProject: (project: WorkspaceData["projects"][number], isNew: boolean) => void;
  moveTask: (id: string, status: Task["status"]) => void;
  saveAsset: (asset: Asset, isNew: boolean) => void;
  addDocument: (doc: Omit<DocumentItem, "id" | "version" | "downloads" | "updatedAt">) => void;
  downloadDocument: (id: string) => void;
  decideApproval: (id: string, decision: "approve" | "reject" | "revision", note: string) => void;
  markNotification: (id: string) => void;
  markAllNotifications: () => void;
  recordPayment: (invoiceId: string, amount: number) => void;
};

const WorkspaceContext = React.createContext<WorkspaceContextValue | null>(null);

function stamp() {
  return new Date().toISOString();
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { session } = useSession();
  const [data, setData] = React.useState<WorkspaceData>(() => createInitialData());
  const [storedPrefs, setStoredPrefs] = useCache("erp.prefs");
  const preferences = React.useMemo(() => {
    if (!storedPrefs) return data.preferences;
    try {
      return { ...data.preferences, ...(JSON.parse(storedPrefs) as WorkspaceData["preferences"]) };
    } catch {
      return data.preferences;
    }
  }, [data.preferences, storedPrefs]);
  const workspace = React.useMemo(() => ({ ...data, preferences }), [data, preferences]);

  const actor = session?.name ?? "Sistem";

  const log = React.useCallback(
    (current: WorkspaceData, activity: Omit<Activity, "id" | "at" | "actor">): WorkspaceData => ({
      ...current,
      activities: [{ id: uid("ac"), actor, at: stamp(), ...activity }, ...current.activities],
    }),
    [actor],
  );

  const can = React.useCallback(
    (module: ModuleId, action: Action) => {
      if (!session) return false;
      return allows(data.permissions, session.role, module, action);
    },
    [data.permissions, session],
  );

  const api = React.useMemo<WorkspaceContextValue>(() => {
    const notify = (title: string, description?: string, type?: "success" | "error" | "info" | "warning") => {
      toast.add({ title, description, type: type ?? "success" });
    };

    return {
      data: workspace,
      can,
      resetDemo: () => {
        setStoredPrefs(null);
        setData(createInitialData());
        notify("Data demo dikembalikan", "Perubahan prototipe di memori telah direset.", "info");
      },
      updateCompany: (patch) => {
        setData((current) => log({ ...current, company: { ...current.company, ...patch } }, { action: "Memperbarui profil", module: "Pengaturan", target: "Perusahaan", description: "Profil perusahaan diperbarui." }));
        notify("Profil perusahaan disimpan");
      },
      updatePreferences: (patch) => {
        const next = { ...preferences, ...patch };
        setStoredPrefs(JSON.stringify(next));
        setData((current) => ({ ...current, preferences: next }));
        notify("Preferensi disimpan");
      },
      togglePermission: (role, module, action) => {
        if (role === "super_admin") return;
        setData((current) => {
          const existing = new Set(current.permissions[role]?.[module] ?? []);
          if (existing.has(action)) existing.delete(action);
          else existing.add(action);
          return {
            ...current,
            permissions: {
              ...current.permissions,
              [role]: { ...current.permissions[role], [module]: [...existing] },
            },
          };
        });
      },
      updateWorkflow: (workflow) => {
        setData((current) => ({
          ...current,
          workflows: current.workflows.map((item) => (item.id === workflow.id ? workflow : item)),
        }));
        notify("Alur kerja diperbarui", "Langkah persetujuan berlaku untuk pengajuan berikutnya.");
      },
      setUserRole: (userId, role) => {
        setData((current) => ({
          ...current,
          users: current.users.map((user) => (user.id === userId ? { ...user, role } : user)),
        }));
        notify("Peran pengguna diperbarui");
      },
      setUserStatus: (userId, status) => {
        setData((current) => ({
          ...current,
          users: current.users.map((user) => (user.id === userId ? { ...user, status } : user)),
        }));
      },
      saveEmployee: (employee, isNew) => {
        setData((current) => {
          const employees = isNew
            ? [employee, ...current.employees]
            : current.employees.map((item) => (item.id === employee.id ? employee : item));
          return log(
            { ...current, employees },
            {
              action: isNew ? "Membuat karyawan" : "Memperbarui karyawan",
              module: "SDM",
              target: employee.employeeNumber,
              description: `${employee.firstName} ${employee.lastName}`,
            },
          );
        });
        notify(isNew ? "Karyawan tersimpan" : "Perubahan karyawan tersimpan");
      },
      archiveEmployee: (id) => {
        setData((current) => ({
          ...current,
          employees: current.employees.map((item) =>
            item.id === id ? { ...item, deletedAt: stamp(), employmentStatus: "inactive", updatedAt: stamp() } : item,
          ),
        }));
        notify("Karyawan diarsipkan");
      },
      saveDepartment: (department, isNew) => {
        setData((current) => ({
          ...current,
          departments: isNew ? [department, ...current.departments] : current.departments.map((item) => (item.id === department.id ? department : item)),
        }));
        notify(isNew ? "Departemen dibuat" : "Departemen diperbarui");
      },
      checkIn: (employeeId) => {
        const today = "2026-12-04";
        setData((current) => {
          const existing = current.attendance.find((item) => item.employeeId === employeeId && item.date === today);
          const attendance = existing
            ? current.attendance.map((item) => (item.id === existing.id ? { ...item, checkIn: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }), status: "present" as const } : item))
            : [{ id: uid("att"), employeeId, date: today, checkIn: "08:05", status: "present" as const }, ...current.attendance];
          return { ...current, attendance };
        });
        notify("Check-in tercatat", "Waktu mengikuti zona Asia/Jakarta.");
      },
      checkOut: (employeeId) => {
        setData((current) => ({
          ...current,
          attendance: current.attendance.map((item) =>
            item.employeeId === employeeId && item.date === "2026-12-04"
              ? { ...item, checkOut: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }) }
              : item,
          ),
        }));
        notify("Check-out tercatat");
      },
      requestCorrection: (employeeId, date, note) => {
        setData((current) =>
          log(current, { action: "Mengajukan koreksi absensi", module: "SDM", target: date, description: note || employeeId }),
        );
        notify("Koreksi absensi diajukan");
      },
      requestLeave: (input) => {
        const id = uid("lv");
        const approval: ApprovalItem = {
          id: uid("ap"),
          title: `Cuti ${input.type}`,
          module: "SDM",
          workflowId: "wf_leave",
          type: "leave",
          entityId: id,
          requesterName: actor,
          summary: input.reason,
          status: "pending",
          currentStep: 0,
          submittedAt: stamp(),
          href: "/hr/leave",
          timeline: [{ id: uid("tl"), actor, action: "Mengajukan", at: stamp() }],
        };
        setData((current) => ({
          ...current,
          leaves: [{ ...input, id, status: "pending", createdAt: stamp() }, ...current.leaves],
          approvals: [approval, ...current.approvals],
        }));
        notify("Pengajuan cuti terkirim");
      },
      saveExpense: (input) => {
        const id = uid("exp");
        setData((current) => ({
          ...current,
          expenses: [
            {
              ...input,
              id,
              number: `EXP-2026-${String(current.expenses.length + 60).padStart(3, "0")}`,
              status: input.status ?? "pending",
            },
            ...current.expenses,
          ],
          approvals: [
            {
              id: uid("ap"),
              title: `Klaim ${input.category}`,
              module: "Keuangan",
              workflowId: "wf_expense",
              type: "expense",
              entityId: id,
              requesterName: actor,
              amount: input.amount,
              summary: input.description,
              status: "pending",
              currentStep: 0,
              submittedAt: stamp(),
              href: "/finance/expenses",
              timeline: [{ id: uid("tl"), actor, action: "Mengajukan", at: stamp() }],
            },
            ...current.approvals,
          ],
        }));
        notify("Klaim biaya diajukan");
      },
      payExpense: (id) => {
        setData((current) => ({
          ...current,
          expenses: current.expenses.map((item) => (item.id === id ? { ...item, status: "paid" } : item)),
        }));
        notify("Penggantian dicatat", "Status berubah menjadi dibayar. Pencairan aktual ada di luar prototipe.");
      },
      savePurchaseRequest: (input) => {
        const id = uid("pr");
        setData((current) => ({
          ...current,
          purchaseRequests: [
            {
              ...input,
              id,
              requestNumber: `PR-2026-${120 + current.purchaseRequests.length}`,
              status: "pending",
              createdAt: stamp(),
              updatedAt: stamp(),
            },
            ...current.purchaseRequests,
          ],
          approvals: [
            {
              id: uid("ap"),
              title: `Permintaan ${input.justification.slice(0, 42)}`,
              module: "Pengadaan",
              workflowId: "wf_purchase",
              type: "purchase",
              entityId: id,
              requesterName: actor,
              amount: input.estimatedTotal,
              summary: input.justification,
              status: "pending",
              currentStep: 0,
              submittedAt: stamp(),
              href: "/procurement/requests",
              timeline: [{ id: uid("tl"), actor, action: "Mengajukan", at: stamp() }],
            },
            ...current.approvals,
          ],
        }));
        notify("Permintaan pembelian diajukan");
      },
      createOrderFromRequest: (requestId) => {
        setData((current) => {
          const request = current.purchaseRequests.find((item) => item.id === requestId);
          if (!request) return current;
          return {
            ...current,
            purchaseOrders: [
              {
                id: uid("po"),
                number: `PO-2026-${90 + current.purchaseOrders.length}`,
                supplierId: current.suppliers[0]?.id ?? "sup_1",
                requestId,
                date: "2026-12-04",
                total: request.estimatedTotal,
                status: "draft",
              },
              ...current.purchaseOrders,
            ],
          };
        });
        notify("Pesanan pembelian dibuat", "Status awal masih draf.");
      },
      advancePurchaseOrder: (id) => {
        const order = ["draft", "pending", "approved", "sent", "partial", "received", "completed"] as const;
        setData((current) => ({
          ...current,
          purchaseOrders: current.purchaseOrders.map((item) => {
            if (item.id !== id) return item;
            const index = order.indexOf(item.status as (typeof order)[number]);
            const next = order[Math.min(index + 1, order.length - 1)];
            return { ...item, status: next };
          }),
        }));
        notify("Status pesanan diperbarui");
      },
      receiveGoods: (orderId) => {
        setData((current) => ({
          ...current,
          receipts: [
            {
              id: uid("gr"),
              number: `GR-2026-${60 + current.receipts.length}`,
              orderId,
              date: "2026-12-04",
              warehouseId: "wh_jkt",
              status: "received",
              note: "Diterima di Gudang Sudirman.",
            },
            ...current.receipts,
          ],
          purchaseOrders: current.purchaseOrders.map((item) => (item.id === orderId ? { ...item, status: "received" } : item)),
        }));
        notify("Barang diterima", "Saldo ilustratif perlu dikonfirmasi di modul stok.");
      },
      saveProduct: (product, isNew) => {
        setData((current) => ({
          ...current,
          products: isNew ? [product, ...current.products] : current.products.map((item) => (item.id === product.id ? product : item)),
        }));
        notify(isNew ? "Produk disimpan" : "Produk diperbarui");
      },
      saveSupplier: (supplier, isNew) => {
        setData((current) => ({
          ...current,
          suppliers: isNew ? [supplier, ...current.suppliers] : current.suppliers.map((item) => (item.id === supplier.id ? supplier : item)),
        }));
        notify("Pemasok disimpan");
      },
      saveCustomer: (customer, isNew) => {
        setData((current) => ({
          ...current,
          customers: isNew ? [customer, ...current.customers] : current.customers.map((item) => (item.id === customer.id ? customer : item)),
        }));
        notify("Pelanggan disimpan");
      },
      saveMovement: (movement) => {
        setData((current) => ({
          ...current,
          movements: [
            {
              ...movement,
              id: uid("mv"),
              number: `MOV-2026-${320 + current.movements.length}`,
              status: movement.status ?? (movement.type === "transfer" ? "pending" : "completed"),
            },
            ...current.movements,
          ],
        }));
        notify("Pergerakan stok dicatat");
      },
      confirmTransfer: (id) => {
        setData((current) => ({
          ...current,
          movements: current.movements.map((item) => (item.id === id ? { ...item, status: "completed" } : item)),
        }));
        notify("Penerimaan gudang tujuan dikonfirmasi");
      },
      adjustStock: (productId, warehouseId, delta, note) => {
        setData((current) => {
          const stock = current.stock.some((item) => item.productId === productId && item.warehouseId === warehouseId)
            ? current.stock.map((item) =>
                item.productId === productId && item.warehouseId === warehouseId
                  ? { ...item, quantity: Math.max(0, item.quantity + delta) }
                  : item,
              )
            : [...current.stock, { id: uid("stk"), productId, warehouseId, quantity: Math.max(0, delta), location: "Umum" }];
          return log(
            {
              ...current,
              stock,
              movements: [
                {
                  id: uid("mv"),
                  number: `MOV-2026-${330 + current.movements.length}`,
                  date: "2026-12-04",
                  type: "adjustment",
                  productId,
                  quantity: delta,
                  fromWarehouseId: warehouseId,
                  status: "completed",
                  note,
                },
                ...current.movements,
              ],
            },
            { action: "Menyesuaikan stok", module: "Inventaris", target: productId, description: note },
          );
        });
        notify("Stok disesuaikan");
      },
      moveLead: (id, stage) => {
        setData((current) => ({
          ...current,
          leads: current.leads.map((item) => (item.id === id ? { ...item, stage, updatedAt: "2026-12-04" } : item)),
        }));
      },
      advanceSalesOrder: (id) => {
        const order = ["draft", "confirmed", "prepared", "delivered", "invoiced", "paid"] as const;
        setData((current) => ({
          ...current,
          salesOrders: current.salesOrders.map((item) => {
            if (item.id !== id) return item;
            const index = order.indexOf(item.status as (typeof order)[number]);
            return { ...item, status: order[Math.min(index + 1, order.length - 1)] };
          }),
        }));
        notify("Status pesanan penjualan diperbarui");
      },
      acceptQuote: (id) => {
        setData((current) => {
          const quote = current.salesQuotes.find((item) => item.id === id);
          if (!quote) return current;
          return {
            ...current,
            salesQuotes: current.salesQuotes.map((item) => (item.id === id ? { ...item, status: "accepted" } : item)),
            salesOrders: [
              {
                id: uid("so"),
                number: `SO-2026-${200 + current.salesOrders.length}`,
                customerId: quote.customerId,
                quoteId: quote.id,
                date: "2026-12-04",
                total: quote.total,
                status: "confirmed",
              },
              ...current.salesOrders,
            ],
          };
        });
        notify("Penawaran diterima", "Pesanan penjualan dibuat.");
      },
      saveProject: (project, isNew) => {
        setData((current) => ({
          ...current,
          projects: isNew ? [project, ...current.projects] : current.projects.map((item) => (item.id === project.id ? project : item)),
        }));
        notify(isNew ? "Proyek dibuat" : "Proyek diperbarui");
      },
      moveTask: (id, status) => {
        setData((current) => ({
          ...current,
          tasks: current.tasks.map((item) => (item.id === id ? { ...item, status } : item)),
        }));
      },
      saveAsset: (asset, isNew) => {
        setData((current) => ({
          ...current,
          assets: isNew ? [asset, ...current.assets] : current.assets.map((item) => (item.id === asset.id ? asset : item)),
        }));
        notify("Aset disimpan");
      },
      addDocument: (doc) => {
        setData((current) => ({
          ...current,
          documents: [{ ...doc, id: uid("doc"), version: "1.0", downloads: 0, updatedAt: "2026-12-04" }, ...current.documents],
        }));
        notify("Metadata dokumen ditambahkan", "Berkas tidak diunggah ke penyimpanan produksi.");
      },
      downloadDocument: (id) => {
        setData((current) => ({
          ...current,
          documents: current.documents.map((item) => (item.id === id ? { ...item, downloads: item.downloads + 1 } : item)),
        }));
        notify("Unduhan dicatat", "Berkas prototipe tidak berisi dokumen asli.", "info");
      },
      decideApproval: (id, decision, note) => {
        setData((current) => {
          const approval = current.approvals.find((item) => item.id === id);
          if (!approval || approval.status !== "pending") return current;
          const workflow = current.workflows.find((item) => item.id === approval.workflowId);
          const steps = workflow?.steps.length ?? 1;
          const isLast = decision !== "approve" || approval.currentStep + 1 >= steps;
          const status = decision === "approve" ? (isLast ? "approved" : "pending") : decision === "reject" ? "rejected" : "revision";
          const actionLabel = decision === "approve" ? "Menyetujui" : decision === "reject" ? "Menolak" : "Meminta revisi";
          const nextApproval: ApprovalItem = {
            ...approval,
            status,
            currentStep: decision === "approve" && !isLast ? approval.currentStep + 1 : approval.currentStep,
            timeline: [...approval.timeline, { id: uid("tl"), actor, action: actionLabel, note, at: stamp() }],
          };
          const apply = <T extends { id: string; status: string }>(rows: T[], next: string) =>
            rows.map((item) => (item.id === approval.entityId ? { ...item, status: next } : item));
          let next = { ...current, approvals: current.approvals.map((item) => (item.id === id ? nextApproval : item)) };
          if (isLast || decision !== "approve") {
            const mapped = decision === "approve" ? "approved" : decision === "reject" ? "rejected" : "revision";
            if (approval.type === "leave") next = { ...next, leaves: apply(next.leaves, mapped) };
            if (approval.type === "expense") next = { ...next, expenses: apply(next.expenses, mapped) };
            if (approval.type === "purchase") next = { ...next, purchaseRequests: apply(next.purchaseRequests, decision === "approve" ? "approved" : mapped) };
            if (approval.type === "transfer") {
              next = {
                ...next,
                movements: next.movements.map((item) =>
                  item.id === approval.entityId ? { ...item, status: decision === "approve" ? "in_transit" : "draft" } : item,
                ),
              };
            }
          }
          return log(next, { action: actionLabel, module: "Persetujuan", target: approval.title, description: note || approval.summary });
        });
        notify(decision === "approve" ? "Persetujuan dicatat" : decision === "reject" ? "Pengajuan ditolak" : "Revisi diminta");
      },
      markNotification: (id) => {
        setData((current) => ({
          ...current,
          notifications: current.notifications.map((item) => (item.id === id ? { ...item, read: true } : item)),
        }));
      },
      markAllNotifications: () => {
        setData((current) => ({
          ...current,
          notifications: current.notifications.map((item) => ({ ...item, read: true })),
        }));
      },
      recordPayment: (invoiceId, amount) => {
        setData((current) => ({
          ...current,
          invoices: current.invoices.map((item) => {
            if (item.id !== invoiceId) return item;
            const paid = Math.min(item.total, item.paid + amount);
            const status = paid >= item.total ? "paid" : paid > 0 ? "partial" : item.status;
            return { ...item, paid, status };
          }),
        }));
        notify("Pembayaran dicatat", "Angka ini ilustratif dan belum menjadi jurnal.");
      },
    };
  }, [actor, can, log, preferences, setStoredPrefs, workspace]);

  return <WorkspaceContext.Provider value={api}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = React.useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace harus berada di dalam WorkspaceProvider");
  return context;
}
