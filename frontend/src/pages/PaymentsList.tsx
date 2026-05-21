import { useState, useCallback } from "react";
import { usePayments } from "../hooks/usePayments";
import DataTable, { Column } from "../components/DataTable";
import Pagination from "../components/Pagination";

export default function PaymentsList() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const { payments, total, pages, loading, refetch } = usePayments({
    page,
    per_page: 15,
    search,
    sort_by: sortBy,
    sort_dir: sortDir,
  });

  const handleSort = useCallback(
    (key: string) => {
      if (sortBy === key) {
        setSortDir((d) => (d === "asc" ? "desc" : "asc"));
      } else {
        setSortBy(key);
        setSortDir("desc");
      }
      setPage(1);
    },
    [sortBy],
  );

  const handleSearch = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setPage(1);
      refetch({ search, page: 1 });
    },
    [search, refetch],
  );

  const clearSearch = useCallback(() => {
    setSearch("");
    setPage(1);
    refetch({ search: "", page: 1 });
  }, [refetch]);

  const columns: Column<(typeof payments)[number]>[] = [
    { key: "reference", header: "Reference", sortable: true },
    { key: "student_name", header: "Student", sortable: true },
    { key: "school_name", header: "School", sortable: true },
    {
      key: "amount",
      header: "Amount",
      sortable: true,
      render: (p) => (
        <span className="font-mono font-medium">R{p.amount.toFixed(2)}</span>
      ),
    },
    {
      key: "knit_fee",
      header: "Fee",
      render: (p) => (
        <span className="font-mono text-gray-500">R{p.knit_fee.toFixed(2)}</span>
      ),
    },
    {
      key: "school_amount",
      header: "School Payout",
      render: (p) => (
        <span className="font-mono text-green-600 font-medium">
          R{p.school_amount.toFixed(2)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (p) => (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
          {p.status}
        </span>
      ),
    },
    {
      key: "created_at",
      header: "Date",
      sortable: true,
      render: (p) => (
        <span className="text-gray-500">
          {new Date(p.created_at).toLocaleDateString("en-ZA", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </span>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Payment History</h2>
        <p className="text-sm text-gray-500 mt-1">
          {total} transaction{total !== 1 ? "s" : ""} processed
        </p>
      </div>

      <form onSubmit={handleSearch} className="mb-4 flex gap-2">
        <div className="relative flex-1">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by reference, student name, or amount..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 text-sm focus:border-knit-500 focus:ring-1 focus:ring-knit-500 outline-none transition-colors"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 bg-knit-500 text-white rounded-lg text-sm font-medium hover:bg-knit-600 transition-colors"
        >
          Search
        </button>
        {search && (
          <button
            type="button"
            onClick={clearSearch}
            className="px-3 py-2 text-gray-500 hover:text-gray-700 text-sm font-medium transition-colors"
          >
            Clear
          </button>
        )}
      </form>

      <DataTable
        columns={columns}
        data={payments}
        keyExtractor={(p) => p.id}
        sortBy={sortBy}
        sortDir={sortDir}
        onSort={handleSort}
        loading={loading}
        emptyMessage="No payments match your search"
      />

      <Pagination page={page} pages={pages} onPageChange={setPage} />
    </div>
  );
}
