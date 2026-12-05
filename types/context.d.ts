//=============================== Workspace Types ===============================//
type WorkspaceContextValue = {
  data: WorkspaceData;
  can: (module: ModuleId, action: Action) => boolean;
  resetDemo: () => void;
  updateCompany: (patch: Partial<WorkspaceData["company"]>) => void;
  updatePreferences: (patch: Partial<WorkspaceData["preferences"]>) => void;
  togglePermission: (role: RoleId, module: ModuleId, action: Action) => void;
  updateWorkflow: (workflow: Workflow) => void;
  setUserRole: (userId: string, role: RoleId) => void;
  setUserStatus: (
    userId: string,
    status: WorkspaceData["users"][number]["status"],
  ) => void;
  saveEmployee: (employee: Employee, isNew: boolean) => void;
  archiveEmployee: (id: string) => void;
  saveDepartment: (department: Department, isNew: boolean) => void;
  checkIn: (employeeId: string) => void;
  checkOut: (employeeId: string) => void;
  requestCorrection: (employeeId: string, date: string, note: string) => void;
  requestLeave: (
    input: Omit<WorkspaceData["leaves"][number], "id" | "status" | "createdAt">,
  ) => void;
  saveExpense: (
    input: Omit<ExpenseClaim, "id" | "number" | "status"> & {
      status?: ExpenseClaim["status"];
    },
  ) => void;
  payExpense: (id: string) => void;
  savePurchaseRequest: (
    input: Omit<
      PurchaseRequest,
      "id" | "requestNumber" | "status" | "createdAt" | "updatedAt"
    >,
  ) => void;
  createOrderFromRequest: (requestId: string) => void;
  advancePurchaseOrder: (id: string) => void;
  receiveGoods: (orderId: string) => void;
  saveProduct: (product: Product, isNew: boolean) => void;
  saveSupplier: (supplier: Supplier, isNew: boolean) => void;
  saveCustomer: (customer: Customer, isNew: boolean) => void;
  saveMovement: (
    movement: Omit<StockMovement, "id" | "number" | "status"> & {
      status?: StockMovement["status"];
    },
  ) => void;
  confirmTransfer: (id: string) => void;
  adjustStock: (
    productId: string,
    warehouseId: string,
    delta: number,
    note: string,
  ) => void;
  moveLead: (id: string, stage: Lead["stage"]) => void;
  advanceSalesOrder: (id: string) => void;
  acceptQuote: (id: string) => void;
  saveProject: (
    project: WorkspaceData["projects"][number],
    isNew: boolean,
  ) => void;
  moveTask: (id: string, status: Task["status"]) => void;
  saveAsset: (asset: Asset, isNew: boolean) => void;
  addDocument: (
    doc: Omit<DocumentItem, "id" | "version" | "downloads" | "updatedAt">,
  ) => void;
  downloadDocument: (id: string) => void;
  decideApproval: (
    id: string,
    decision: "approve" | "reject" | "revision",
    note: string,
  ) => void;
  markNotification: (id: string) => void;
  markAllNotifications: () => void;
  recordPayment: (invoiceId: string, amount: number) => void;
};

//=============================== Session Types ===============================//
type SessionContextValue = {
  ready: boolean;
  session: SessionUser | null;
  permissions: PermissionMatrix;
  can: (module: ModuleId, action: Action) => boolean;
  savePermissions: (matrix: PermissionMatrix | null) => void;
  signIn: (session: SessionUser, remember: boolean) => void;
  signOut: () => void;
  updateSession: (patch: Partial<SessionUser>) => void;
};

//=============================== Shortcut Types ===============================//
type ShortcutId = (typeof SHORTCUTS)[number]["id"] | "escape";

type Handler = () => void;

type ShortcutContextValue = {
  shortcuts: typeof SHORTCUTS;
  register: (id: ShortcutId, handler: Handler) => () => void;
};

//=============================== SpleshScreen Types ===============================//
type SpleshScreenContextValue = {
  open: boolean;
  show: () => void;
  hide: () => void;
};

//=============================== Theme Types ===============================//
type ThemeChoice = "system" | "light" | "dark";

type ResolvedTheme = "light" | "dark";

type ThemeContextValue = {
  theme: ThemeChoice;
  resolved: ResolvedTheme;
  setTheme: (theme: ThemeChoice) => void;
};
