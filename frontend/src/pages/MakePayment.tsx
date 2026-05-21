import { useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useStudents } from "../hooks/useStudents";
import { usePayment } from "../hooks/usePayment";
import { useFormValidation } from "../hooks/useFormValidation";
import SelectField from "../components/SelectField";
import TextField from "../components/TextField";
import ResultBox from "../components/ResultBox";
import Toast from "../components/Toast";

interface PaymentForm {
  student_id: string;
  amount: string;
  reference: string;
  [key: string]: string;
}

function generateReference(): string {
  const now = new Date();
  const ds = now.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `KNT-${ds}-${rand}`;
}

const rules = {
  student_id: { required: true },
  amount: {
    required: true,
    pattern: /^\d+(\.\d{1,2})?$/,
    patternMessage: "Enter a valid amount (up to 2 decimals)",
    validate: (v: string) => {
      const n = parseFloat(v);
      if (isNaN(n) || n <= 0) return "Amount must be greater than 0";
      return undefined;
    },
  },
  reference: { required: true, minLength: 3, maxLength: 50 },
};

export default function MakePayment() {
  const { students, loading: studentsLoading } = useStudents();
  const { submitPayment, loading, result, status } = usePayment();
  const navigate = useNavigate();

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
    key: number;
  } | null>(null);

  const initRef = useMemo(() => generateReference(), []);
  const form = useFormValidation<PaymentForm>(
    { student_id: "", amount: "", reference: initRef },
    rules,
  );

  const selectedStudent = useMemo(
    () => students.find((s) => String(s.id) === form.values.student_id),
    [students, form.values.student_id],
  );

  const feePreview = useMemo(() => {
    const amt = parseFloat(form.values.amount);
    if (isNaN(amt) || amt <= 0) return null;
    const fee = amt * 0.02;
    const school = amt - fee;
    return { fee: Math.round(fee * 100) / 100, school: Math.round(school * 100) / 100 };
  }, [form.values.amount]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!form.validateAll()) return;

      const payload = {
        student_id: Number(form.values.student_id),
        amount: parseFloat(form.values.amount),
        reference: form.values.reference,
      };

      await submitPayment(payload);
      if (status === "error") {
        setToast({ message: "Payment failed", type: "error", key: Date.now() });
      } else {
        setToast({ message: "Payment successful!", type: "success", key: Date.now() });
        form.reset();
        form.setValue("reference", generateReference() as never);
      }
    },
    [form, submitPayment, status],
  );

  const refillWithNewReference = useCallback(() => {
    form.setValue("reference", generateReference() as never);
  }, [form]);

  return (
    <div>
      <Toast
        message={toast?.message ?? ""}
        type={toast?.type}
        visible={!!toast}
        onClose={() => setToast(null)}
        key={toast?.key}
      />

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Make Payment</h2>
          <p className="text-sm text-gray-500 mt-1">
            Process a payment for a student
          </p>
        </div>
        <button
          onClick={() => navigate("/payments")}
          className="text-sm text-knit-500 hover:text-knit-600 font-medium transition-colors"
        >
          View payment history &rarr;
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-5 max-w-lg"
      >
        <SelectField
          label="Student"
          value={form.values.student_id}
          onChange={(e) => form.setValue("student_id", e.target.value as never)}
          onBlur={() => form.handleBlur("student_id")}
          options={students.map((s) => ({ value: String(s.id), label: s.name }))}
          loading={studentsLoading}
          placeholder="Select Student"
          required
          error={form.getError("student_id")}
        />

        {selectedStudent && (
          <div className="rounded-lg bg-blue-50 border border-blue-200 px-4 py-3 text-sm text-blue-800">
            <p className="font-medium mb-1">{selectedStudent.name}</p>
            {selectedStudent.school_name && (
              <p>
                {selectedStudent.school_name}
                {selectedStudent.school_type && (
                  <span className="ml-1.5 inline-block px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
                    {selectedStudent.school_type}
                  </span>
                )}
              </p>
            )}
            {selectedStudent.school_province && (
              <p className="text-blue-600 text-xs mt-0.5">
                {selectedStudent.school_province}
              </p>
            )}
          </div>
        )}

        <TextField
          label="Amount"
          type="number"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          value={form.values.amount}
          onChange={(e) => form.setValue("amount", e.target.value as never)}
          onBlur={() => form.handleBlur("amount")}
          required
          error={form.getError("amount")}
        />

        {feePreview && (
          <div className="rounded-lg bg-gray-50 border border-gray-200 px-4 py-3 text-sm space-y-1">
            <div className="flex justify-between text-gray-600">
              <span>Payment amount</span>
              <span className="font-mono font-medium">R{parseFloat(form.values.amount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Knit fee (2%)</span>
              <span className="font-mono">-R{feePreview.fee.toFixed(2)}</span>
            </div>
            <hr className="border-gray-200" />
            <div className="flex justify-between text-green-700 font-medium">
              <span>School receives</span>
              <span className="font-mono">R{feePreview.school.toFixed(2)}</span>
            </div>
          </div>
        )}

        <div>
          <TextField
            label="Reference"
            type="text"
            placeholder="e.g. INV-001"
            value={form.values.reference}
            onChange={(e) => form.setValue("reference", e.target.value as never)}
            onBlur={() => form.handleBlur("reference")}
            required
            error={form.getError("reference")}
          />
          <button
            type="button"
            onClick={refillWithNewReference}
            className="text-xs text-knit-500 hover:text-knit-600 mt-1 transition-colors"
          >
            Generate new reference
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 bg-knit-500 text-white rounded-lg text-sm font-semibold hover:bg-knit-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? "Processing..." : "Pay"}
        </button>
      </form>

      {result && (
        <ResultBox status={status}>
          {status === "success" ? (
            <div>
              <p className="font-semibold text-green-800 mb-2">
                Payment successful!
              </p>
              <ul className="text-sm space-y-1 text-green-700">
                <li>
                  Amount:{" "}
                  <span className="font-medium">R{result.amount?.toFixed(2)}</span>
                </li>
                <li>
                  Knit Fee:{" "}
                  <span className="font-medium">R{result.knit_fee?.toFixed(2)}</span>
                </li>
                <li>
                  School Gets:{" "}
                  <span className="font-medium">
                    R{result.school_amount?.toFixed(2)}
                  </span>
                </li>
                <li>
                  Status: <span className="font-medium">{result.status}</span>
                </li>
                <li>
                  Reference: <span className="font-medium">{result.reference}</span>
                </li>
              </ul>
            </div>
          ) : (
            <div>
              <p className="font-semibold text-red-800 mb-1">
                {result.error || "Something went wrong"}
              </p>
              {result.details && (
                <ul className="text-sm space-y-0.5 text-red-700 list-disc list-inside">
                  {Object.entries(result.details).map(([field, msgs]) => (
                    <li key={field}>
                      <span className="font-medium capitalize">{field}:</span>{" "}
                      {msgs.join(", ")}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </ResultBox>
      )}
    </div>
  );
}
