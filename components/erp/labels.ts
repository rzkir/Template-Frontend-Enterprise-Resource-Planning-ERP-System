"use client";

import { useWorkspace } from "@/context/workspace.context";

export function useLabels() {
  const { data } = useWorkspace();
  return {
    dept: (id?: string) => data.departments.find((item) => item.id === id)?.name ?? "—",
    position: (id?: string) => data.positions.find((item) => item.id === id)?.name ?? "—",
    person: (id?: string) => {
      const employee = data.employees.find((item) => item.id === id);
      return employee ? `${employee.firstName} ${employee.lastName}` : "—";
    },
    product: (id?: string) => data.products.find((item) => item.id === id)?.name ?? "—",
    warehouse: (id?: string) => data.warehouses.find((item) => item.id === id)?.name ?? "—",
    supplier: (id?: string) => data.suppliers.find((item) => item.id === id)?.name ?? "—",
    customer: (id?: string) => data.customers.find((item) => item.id === id)?.name ?? "—",
  };
}
