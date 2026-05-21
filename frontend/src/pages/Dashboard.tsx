import { useNavigate } from "react-router-dom";
import { useDashboardStats } from "../hooks/useDashboardStats";
import StatsCard from "../components/StatsCard";
import DataTable, { Column } from "../components/DataTable";
import { Payment } from "../types";

export default function Dashboard() {
  const { stats, loading } = useDashboardStats();
  const navigate = useNavigate();

  const columns: Column<Payment>[] = [
    { key: "reference", header: "Reference" },
    { key: "student_name", header: "Student" },
    {
      key: "amount",
      header: "Amount",
      render: (p) => (
        <span className="font-mono font-medium">R{p.amount.toFixed(2)}</span>
      ),
    },
    {
      key: "created_at",
      header: "Date",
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
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-sm text-gray-500 mt-1">
          Overview of your payment platform
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatsCard
            label="Total Schools"
            value={stats?.total_schools ?? 0}
            icon="🏫"
            color="blue"
          />
          <StatsCard
            label="Total Students"
            value={stats?.total_students ?? 0}
            icon="👩‍🎓"
            color="green"
          />
          <StatsCard
            label="Total Revenue"
            value={`R${(stats?.total_revenue ?? 0).toLocaleString()}`}
            icon="💰"
            color="amber"
          />
          <StatsCard
            label="Paid to Schools"
            value={`R${(stats?.total_paid_to_schools ?? 0).toLocaleString()}`}
            icon="🏦"
            color="purple"
          />
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h3 className="text-base font-semibold text-gray-900">
              Recent Payments
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Latest {stats?.recent_payments.length ?? 0} transactions
            </p>
          </div>
          <button
            onClick={() => navigate("/payments")}
            className="text-sm text-knit-500 hover:text-knit-600 font-medium transition-colors"
          >
            View all &rarr;
          </button>
        </div>
        <div className="p-5">
          <DataTable
            columns={columns}
            data={stats?.recent_payments ?? []}
            keyExtractor={(p) => p.id}
            loading={loading}
            emptyMessage="No payments recorded yet"
          />
        </div>
      </div>
    </div>
  );
}
