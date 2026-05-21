import { useState, useMemo } from "react";
import { useSchools } from "../hooks/useSchools";
import { useRevenue } from "../hooks/useRevenue";
import SelectField from "../components/SelectField";

export default function SchoolRevenue() {
  const { schools, loading: schoolsLoading } = useSchools();
  const { fetchRevenue, revenue, loading, status } = useRevenue();

  const [schoolId, setSchoolId] = useState("");

  const handleFetch = () => {
    if (!schoolId) return;
    fetchRevenue(Number(schoolId));
  };

  const selectedSchool = useMemo(
    () => schools.find((s) => String(s.id) === schoolId),
    [schools, schoolId],
  );

  const feePercent = useMemo(() => {
    if (!revenue || revenue.total_collected === 0) return 0;
    return (revenue.total_knit_fees / revenue.total_collected * 100).toFixed(1);
  }, [revenue]);

  const schoolPercent = useMemo(() => {
    if (!revenue || revenue.total_collected === 0) return 0;
    return (revenue.total_paid_to_school / revenue.total_collected * 100).toFixed(1);
  }, [revenue]);

  const barWidth = (val: number, max: number) =>
    max > 0 ? (val / max) * 100 : 0;

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">School Revenue</h2>
        <p className="text-sm text-gray-500 mt-1">
          View revenue breakdown per school
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-xl">
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <SelectField
              label="School"
              value={schoolId}
              onChange={(e) => {
                setSchoolId(e.target.value);
              }}
              options={schools.map((s) => ({ value: String(s.id), label: s.name }))}
              loading={schoolsLoading}
              placeholder="Select School"
            />
          </div>
          <button
            onClick={handleFetch}
            disabled={loading || !schoolId}
            className="py-2 px-5 bg-knit-500 text-white rounded-lg text-sm font-semibold hover:bg-knit-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors h-[38px] whitespace-nowrap"
          >
            {loading ? "Loading..." : "Get Revenue"}
          </button>
        </div>

        {selectedSchool && (
          <div className="mt-4 flex flex-wrap gap-2">
            {selectedSchool.school_type && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 capitalize">
                {selectedSchool.school_type}
              </span>
            )}
            {selectedSchool.gender && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200">
                {selectedSchool.gender === "co_ed" ? "Co-Ed" : selectedSchool.gender === "boys" ? "Boys" : "Girls"}
              </span>
            )}
            {selectedSchool.province && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-50 text-gray-600 border border-gray-200">
                {selectedSchool.province}
              </span>
            )}
          </div>
        )}
      </div>

      {status === "success" && revenue && (
        <div className="mt-6 space-y-4 max-w-xl">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-5">
              {revenue.school}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">
                  Collected
                </p>
                <p className="text-xl font-bold text-blue-800 mt-1 font-mono">
                  R{revenue.total_collected.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>
              <div className="bg-amber-50 rounded-lg p-4 text-center">
                <p className="text-xs font-medium text-amber-600 uppercase tracking-wider">
                  Knit Fees
                </p>
                <p className="text-xl font-bold text-amber-800 mt-1 font-mono">
                  R{revenue.total_knit_fees.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <p className="text-xs font-medium text-green-600 uppercase tracking-wider">
                  School Payout
                </p>
                <p className="text-xl font-bold text-green-800 mt-1 font-mono">
                  R{revenue.total_paid_to_school.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Knit fee ({feePercent}%)</span>
                  <span className="font-mono font-medium text-amber-600">
                    R{revenue.total_knit_fees.toFixed(2)}
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-amber-400 h-2 rounded-full transition-all duration-500"
                    style={{
                      width: `${barWidth(revenue.total_knit_fees, revenue.total_collected)}%`,
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">
                    School payout ({schoolPercent}%)
                  </span>
                  <span className="font-mono font-medium text-green-600">
                    R{revenue.total_paid_to_school.toFixed(2)}
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-green-400 h-2 rounded-full transition-all duration-500"
                    style={{
                      width: `${barWidth(revenue.total_paid_to_school, revenue.total_collected)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Transactions</p>
                <p className="text-2xl font-bold text-gray-900 font-mono mt-0.5">
                  {revenue.payment_count}
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-knit-50 flex items-center justify-center text-knit-600 text-xl">
                &#9783;
              </div>
            </div>
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="mt-6 max-w-xl rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-800">
            Failed to fetch revenue. Please try again.
          </p>
        </div>
      )}
    </div>
  );
}
