import React from "react";
import { clsx } from "clsx";

type TableProps = React.TableHTMLAttributes<HTMLTableElement>;

type Column<T> = {
  key: keyof T | string;
  header: string;
  render?: (value: T[keyof T] | undefined, row: T) => React.ReactNode;
};

type DataTableProps<T> = {
  columns: Column<T>[];
  data: T[];
  getRowKey?: (row: T) => string;
};

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  getRowKey,
}: DataTableProps<T>) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-[0_18px_70px_-50px_rgba(34,211,238,0.45)] ring-1 ring-white/5">
      <table className="w-full border-collapse text-sm">
        <thead className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-left text-muted">
          <tr>
            {columns.map((col) => (
              <th
                key={String(col.key)}
                className="px-4 py-3 text-[13px] font-semibold uppercase tracking-[0.04em] text-muted"
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr
              key={getRowKey ? getRowKey(row) : String(idx)}
              className={clsx(
                idx % 2 === 0 ? "bg-slate-950/80" : "bg-slate-900/70",
                "transition hover:bg-white/5",
              )}
            >
              {columns.map((col) => {
                const value =
                  col.key in row ? row[col.key as keyof T] : undefined;
                return (
                  <td
                    key={String(col.key)}
                    className="px-4 py-3 text-slate-50/90"
                  >
                    {col.render ? col.render(value, row) : String(value ?? "")}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TableActions({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center gap-2">{children}</div>;
}
