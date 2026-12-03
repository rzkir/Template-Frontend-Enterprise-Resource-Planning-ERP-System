"use client";

import { EmptyBlock } from "@/components/erp/ui";
import { ActivityPage, AnalyticsPage, DashboardPage } from "@/components/erp/dashboard-pages";
import {
  AttendancePage,
  DepartmentsPage,
  EmployeeDetailPage,
  EmployeesPage,
  LeavePage,
  NewEmployeePage,
  PayrollPage,
  PerformancePage,
} from "@/components/erp/hr-pages";
import {
  AccountsPage,
  BudgetsPage,
  ExpensesPage,
  FinanceHomePage,
  FinanceReportsPage,
  InvoicesPage,
  TransactionsPage,
} from "@/components/erp/finance-pages";
import { AdjustmentsPage, MovementsPage, ProductsPage, StockPage, WarehousesPage } from "@/components/erp/inventory-pages";
import { OrdersPage, QuotationsPage, ReceiptsPage, RequestsPage, SuppliersPage } from "@/components/erp/procurement-pages";
import { CustomersPage, LeadsPage, SalesOrdersPage, SalesQuotesPage } from "@/components/erp/sales-pages";
import { ProjectDetailPage, ProjectsPage } from "@/components/erp/project-pages";
import {
  ApprovalsPage,
  AssetsPage,
  CompanyPage,
  DocumentsPage,
  PermissionsPage,
  PreferencesPage,
  ReportsPage,
  RolesPage,
  UsersPage,
  WorkflowsPage,
} from "@/components/erp/admin-pages";

export function WorkspaceRouter({ slug }: { slug: string[] }) {
  const path = `/${slug.join("/")}`;
  if (path === "/dashboard") return <DashboardPage />;
  if (path === "/dashboard/analytics") return <AnalyticsPage />;
  if (path === "/dashboard/activity") return <ActivityPage />;
  if (path === "/hr/employees") return <EmployeesPage />;
  if (path === "/hr/employees/new") return <NewEmployeePage />;
  if (slug[0] === "hr" && slug[1] === "employees" && slug[2]) return <EmployeeDetailPage id={decodeURIComponent(slug[2])} />;
  if (path === "/hr/departments") return <DepartmentsPage />;
  if (path === "/hr/attendance") return <AttendancePage />;
  if (path === "/hr/leave") return <LeavePage />;
  if (path === "/hr/payroll") return <PayrollPage />;
  if (path === "/hr/performance") return <PerformancePage />;
  if (path === "/finance") return <FinanceHomePage />;
  if (path === "/finance/accounts") return <AccountsPage />;
  if (path === "/finance/transactions") return <TransactionsPage />;
  if (path === "/finance/invoices") return <InvoicesPage />;
  if (path === "/finance/expenses") return <ExpensesPage />;
  if (path === "/finance/budgets") return <BudgetsPage />;
  if (path === "/finance/reports") return <FinanceReportsPage />;
  if (path === "/inventory/products") return <ProductsPage />;
  if (path === "/inventory/warehouses") return <WarehousesPage />;
  if (path === "/inventory/stock") return <StockPage />;
  if (path === "/inventory/movements") return <MovementsPage />;
  if (path === "/inventory/adjustments") return <AdjustmentsPage />;
  if (path === "/procurement/requests") return <RequestsPage />;
  if (path === "/procurement/suppliers") return <SuppliersPage />;
  if (path === "/procurement/quotations") return <QuotationsPage />;
  if (path === "/procurement/orders") return <OrdersPage />;
  if (path === "/procurement/receipts") return <ReceiptsPage />;
  if (path === "/sales/customers") return <CustomersPage />;
  if (path === "/sales/leads") return <LeadsPage />;
  if (path === "/sales/quotations") return <SalesQuotesPage />;
  if (path === "/sales/orders") return <SalesOrdersPage />;
  if (path === "/projects") return <ProjectsPage />;
  if (slug[0] === "projects" && slug[1]) return <ProjectDetailPage id={decodeURIComponent(slug[1])} />;
  if (path === "/assets") return <AssetsPage />;
  if (path === "/documents") return <DocumentsPage />;
  if (path === "/approvals") return <ApprovalsPage />;
  if (path === "/approvals/history") return <ApprovalsPage history />;
  if (path === "/reports") return <ReportsPage />;
  if (path === "/settings/company") return <CompanyPage />;
  if (path === "/settings/users") return <UsersPage />;
  if (path === "/settings/roles") return <RolesPage />;
  if (path === "/settings/permissions") return <PermissionsPage />;
  if (path === "/settings/workflows") return <WorkflowsPage />;
  if (path === "/settings/preferences") return <PreferencesPage />;
  return <EmptyBlock title="Halaman tidak ditemukan" description="Pilih menu di samping untuk kembali ke modul yang tersedia." />;
}
