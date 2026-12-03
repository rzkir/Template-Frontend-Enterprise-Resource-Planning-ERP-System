export type RoleId =
  | "super_admin"
  | "director"
  | "manager"
  | "finance"
  | "hr"
  | "procurement"
  | "warehouse"
  | "sales"
  | "employee"
  | "auditor";

export type Action =
  | "view"
  | "create"
  | "update"
  | "delete"
  | "approve"
  | "reject"
  | "export"
  | "manage";

export type ModuleId =
  | "dashboard"
  | "hr"
  | "finance"
  | "inventory"
  | "procurement"
  | "sales"
  | "projects"
  | "assets"
  | "documents"
  | "approvals"
  | "reports"
  | "settings";

export type PermissionMatrix = Record<RoleId, Partial<Record<ModuleId, Action[]>>>;

export type EmploymentType = "permanent" | "contract" | "internship";
export type EmploymentStatus = "active" | "inactive" | "terminated";

export type SessionUser = {
  userId: string;
  employeeId?: string;
  name: string;
  email: string;
  role: RoleId;
};

export type Company = {
  name: string;
  legalName: string;
  npwp: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  timezone: string;
  currency: "IDR";
  fiscalYearStart: number;
};

export type Department = {
  id: string;
  name: string;
  code: string;
  headId?: string;
  parentId?: string;
  budget: number;
  status: "active" | "inactive";
};

export type Position = {
  id: string;
  name: string;
  departmentId: string;
};

export type Employee = {
  id: string;
  employeeNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  departmentId: string;
  positionId: string;
  managerId?: string;
  employmentType: EmploymentType;
  employmentStatus: EmploymentStatus;
  joinDate: string;
  contractEnd?: string;
  birthDate?: string;
  gender?: string;
  address?: string;
  emergencyName?: string;
  emergencyPhone?: string;
  basicSalary: number;
  documents: { id: string; name: string; category: string }[];
  userId?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
};

export type AttendanceRecord = {
  id: string;
  employeeId: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: "present" | "late" | "absent" | "leave" | "early";
  note?: string;
};

export type LeaveRequest = {
  id: string;
  employeeId: string;
  type: "annual" | "sick" | "special";
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: "draft" | "pending" | "approved" | "rejected" | "revision";
  createdAt: string;
};

export type LeaveBalance = {
  employeeId: string;
  annual: number;
  annualUsed: number;
  sick: number;
  sickUsed: number;
  special: number;
  specialUsed: number;
};

export type PayrollRecord = {
  id: string;
  period: string;
  employeeId: string;
  basic: number;
  allowance: number;
  overtime: number;
  deduction: number;
  net: number;
  status: "draft" | "processed" | "paid";
};

export type PerformanceReview = {
  id: string;
  employeeId: string;
  period: string;
  goal: string;
  score: number;
  feedback: string;
  reviewer: string;
  status: "draft" | "submitted" | "completed";
};

export type Account = {
  id: string;
  code: string;
  name: string;
  category: string;
  type: "asset" | "liability" | "equity" | "income" | "expense";
  parentCode?: string;
  openingBalance: number;
  status: "active" | "inactive";
};

export type FinanceTransaction = {
  id: string;
  number: string;
  date: string;
  kind: "income" | "expense" | "transfer";
  category: string;
  method: string;
  description: string;
  amount: number;
  status: "draft" | "posted" | "void";
  attachment?: string;
};

export type Invoice = {
  id: string;
  number: string;
  party: string;
  kind: "receivable" | "payable";
  date: string;
  dueDate: string;
  total: number;
  paid: number;
  status: "draft" | "sent" | "partial" | "paid" | "overdue";
};

export type ExpenseClaim = {
  id: string;
  number: string;
  employeeId: string;
  category: string;
  departmentId: string;
  date: string;
  amount: number;
  description: string;
  receipt?: string;
  status: "draft" | "pending" | "approved" | "rejected" | "paid" | "revision";
};

export type Budget = {
  id: string;
  name: string;
  scope: "annual" | "department" | "project";
  owner: string;
  year: number;
  planned: number;
  actual: number;
  status: "active" | "closed";
};

export type Product = {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit: string;
  cost: number;
  price: number;
  reorderPoint: number;
  batch?: string;
  serial?: string;
  expiry?: string;
  status: "active" | "inactive";
};

export type Warehouse = {
  id: string;
  code: string;
  name: string;
  location: string;
  manager: string;
  status: "active" | "inactive";
};

export type StockBalance = {
  id: string;
  productId: string;
  warehouseId: string;
  quantity: number;
  location: string;
};

export type StockMovement = {
  id: string;
  number: string;
  date: string;
  type: "in" | "out" | "transfer" | "adjustment" | "return";
  productId: string;
  quantity: number;
  fromWarehouseId?: string;
  toWarehouseId?: string;
  status: "draft" | "in_transit" | "completed" | "pending";
  note: string;
};

export type Supplier = {
  id: string;
  name: string;
  category: string;
  email: string;
  phone: string;
  city: string;
  rating: number;
  status: "active" | "inactive";
};

export type PurchaseRequest = {
  id: string;
  requestNumber: string;
  requesterId: string;
  departmentId: string;
  requestDate: string;
  requiredDate: string;
  items: { name: string; quantity: number; estimate: number }[];
  estimatedTotal: number;
  justification: string;
  status: "draft" | "pending" | "approved" | "rejected" | "cancelled";
  createdAt: string;
  updatedAt: string;
};

export type SupplierQuote = {
  id: string;
  rfq: string;
  supplierId: string;
  item: string;
  amount: number;
  leadDays: number;
  status: "open" | "selected" | "rejected";
};

export type PurchaseOrder = {
  id: string;
  number: string;
  supplierId: string;
  requestId?: string;
  date: string;
  total: number;
  status:
    | "draft"
    | "pending"
    | "approved"
    | "sent"
    | "partial"
    | "received"
    | "completed"
    | "cancelled";
};

export type GoodsReceipt = {
  id: string;
  number: string;
  orderId: string;
  date: string;
  warehouseId: string;
  status: "draft" | "received" | "partial";
  note: string;
};

export type Customer = {
  id: string;
  name: string;
  industry: string;
  email: string;
  phone: string;
  city: string;
  owner: string;
  status: "active" | "inactive";
};

export type Lead = {
  id: string;
  name: string;
  company: string;
  owner: string;
  value: number;
  stage:
    | "new"
    | "contacted"
    | "qualified"
    | "proposal"
    | "negotiation"
    | "won"
    | "lost";
  updatedAt: string;
};

export type SalesQuote = {
  id: string;
  number: string;
  customerId: string;
  date: string;
  validUntil: string;
  total: number;
  status: "draft" | "sent" | "accepted" | "rejected";
};

export type SalesOrder = {
  id: string;
  number: string;
  customerId: string;
  quoteId?: string;
  date: string;
  total: number;
  status: "draft" | "confirmed" | "prepared" | "delivered" | "invoiced" | "paid" | "returned";
};

export type Project = {
  id: string;
  code: string;
  name: string;
  client: string;
  manager: string;
  startDate: string;
  endDate: string;
  budget: number;
  spent: number;
  progress: number;
  status: "planned" | "active" | "on_hold" | "completed";
};

export type Task = {
  id: string;
  projectId: string;
  title: string;
  assignee: string;
  dueDate: string;
  status: "todo" | "in_progress" | "in_review" | "completed" | "cancelled";
};

export type Milestone = {
  id: string;
  projectId: string;
  name: string;
  date: string;
  done: boolean;
};

export type Asset = {
  id: string;
  code: string;
  name: string;
  category: string;
  location: string;
  assignee?: string;
  acquiredAt: string;
  cost: number;
  condition: "good" | "fair" | "poor";
  status: "available" | "assigned" | "maintenance" | "retired" | "disposed";
};

export type DocumentItem = {
  id: string;
  name: string;
  folder: string;
  category:
    | "company"
    | "employee"
    | "contract"
    | "finance"
    | "procurement"
    | "project"
    | "legal";
  version: string;
  owner: string;
  updatedAt: string;
  expiresAt?: string;
  downloads: number;
};

export type ApprovalStep = { id: string; role: RoleId; name: string };

export type Workflow = {
  id: string;
  name: string;
  module: string;
  steps: ApprovalStep[];
};

export type ApprovalItem = {
  id: string;
  title: string;
  module: string;
  workflowId: string;
  type: "leave" | "expense" | "purchase" | "transfer";
  entityId: string;
  requesterName: string;
  amount?: number;
  summary: string;
  status: "pending" | "approved" | "rejected" | "revision" | "cancelled";
  currentStep: number;
  submittedAt: string;
  href: string;
  timeline: { id: string; actor: string; action: string; note?: string; at: string }[];
};

export type AppNotification = {
  id: string;
  category: "approval" | "hr" | "finance" | "inventory" | "procurement" | "sales" | "project" | "system";
  title: string;
  body: string;
  href: string;
  read: boolean;
  createdAt: string;
};

export type Activity = {
  id: string;
  actor: string;
  action: string;
  module: string;
  target: string;
  description: string;
  at: string;
};

export type AppUser = {
  id: string;
  employeeId?: string;
  name: string;
  email: string;
  role: RoleId;
  department: string;
  status: "active" | "invited" | "disabled";
  password: string;
};

export type Preferences = {
  fiscalYearStart: number;
  emailApprovals: boolean;
  emailHr: boolean;
  compactTables: boolean;
};

export type WorkspaceData = {
  company: Company;
  departments: Department[];
  positions: Position[];
  employees: Employee[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
  leaveBalances: LeaveBalance[];
  payroll: PayrollRecord[];
  reviews: PerformanceReview[];
  accounts: Account[];
  transactions: FinanceTransaction[];
  invoices: Invoice[];
  expenses: ExpenseClaim[];
  budgets: Budget[];
  products: Product[];
  warehouses: Warehouse[];
  stock: StockBalance[];
  movements: StockMovement[];
  suppliers: Supplier[];
  purchaseRequests: PurchaseRequest[];
  quotes: SupplierQuote[];
  purchaseOrders: PurchaseOrder[];
  receipts: GoodsReceipt[];
  customers: Customer[];
  leads: Lead[];
  salesQuotes: SalesQuote[];
  salesOrders: SalesOrder[];
  projects: Project[];
  tasks: Task[];
  milestones: Milestone[];
  assets: Asset[];
  documents: DocumentItem[];
  workflows: Workflow[];
  approvals: ApprovalItem[];
  notifications: AppNotification[];
  activities: Activity[];
  users: AppUser[];
  permissions: PermissionMatrix;
  preferences: Preferences;
};
