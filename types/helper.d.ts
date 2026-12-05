//=============================== Table Helper Types ===============================//
type Column<T> = {
  id: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  align?: "left" | "right" | "center";
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  exportValue?: (row: T) => string;
  width?: string;
  mono?: boolean;
  tooltip?: string;
};

type Filter<T> = {
  id: string;
  label: string;
  value: (row: T) => string;
  options: { value: string; label: string }[];
};

type Props<T> = {
  rows: T[];
  columns: Column<T>[];
  getRowId: (row: T) => string;
  getSearchText?: (row: T) => string;
  filters?: Filter<T>[];
  onRowClick?: (row: T) => void;
  pageSize?: number;
  title?: string;
  filename?: string;
  toolbarEnd?: React.ReactNode;
  selectable?: boolean;
  bulkActions?: { label: string; onClick: (rows: T[]) => void }[];
  emptyTitle?: string;
  emptyDescription?: string;
};

//=============================== Navigation Types ===============================//
type NavItem = {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
};

type NavModule = {
  id: ModuleId;
  label: string;
  icon: LucideIcon;
  href: string;
  items: NavItem[];
};

type Crumb = { href: string; label: string };

type RouteMeta = {
  title: string;
  description: string;
  crumbs: Crumb[];
  module: ModuleId;
};
