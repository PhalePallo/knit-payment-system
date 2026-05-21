import { useState } from "react";
import { useStudents } from "../hooks/useStudents";
import { useSchools } from "../hooks/useSchools";
import { useFormValidation } from "../hooks/useFormValidation";
import DataTable, { Column } from "../components/DataTable";
import Modal from "../components/Modal";
import Toast from "../components/Toast";
import TextField from "../components/TextField";
import SelectField from "../components/SelectField";
import { Student, Payment, STUDENT_GENDER_TYPES } from "../types";

const initialForm = { name: "", school_id: "", gender: "other", grade: "", date_of_birth: "" };
const rules = {
  name: { required: true, minLength: 2, maxLength: 120 },
  school_id: { required: true },
  gender: { required: true },
};

export default function StudentsPage() {
  const { students, loading, deleteStudent, createStudent } = useStudents();
  const { schools } = useSchools();
  const [showModal, setShowModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
    key: number;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    values: form,
    setValue,
    handleBlur,
    validateAll,
    getError,
    reset,
  } = useFormValidation(initialForm, rules);

  const set =
    (key: keyof typeof initialForm) =>
    (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    ) => setValue(key, e.target.value as never);

  const onBlur = (key: keyof typeof initialForm) => () => handleBlur(key);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAll()) return;
    setSubmitting(true);
    try {
      await createStudent(
        form.name,
        Number(form.school_id),
        form.gender,
        form.grade || undefined,
        form.date_of_birth || undefined,
      );
      setShowModal(false);
      reset();
      setToast({ message: "Student added successfully", type: "success", key: Date.now() });
    } catch {
      setToast({ message: "Failed to add student", type: "error", key: Date.now() });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Remove "${name}"? All associated payment records will be kept.`))
      return;
    try {
      await deleteStudent(id);
      setToast({ message: "Student removed", type: "success", key: Date.now() });
    } catch {
      setToast({ message: "Failed to remove student", type: "error", key: Date.now() });
    }
  };

  const columns: Column<Student>[] = [
    {
      key: "name",
      header: "Student",
      render: (s) => (
        <div>
          <p className="font-medium text-gray-900">{s.name}</p>
          {s.last_payment_date && (
            <p className="text-xs text-gray-400">
              Last payment: {new Date(s.last_payment_date).toLocaleDateString()}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "school_name",
      header: "School",
      render: (s) => (
        <div>
          <p className="text-sm">{s.school_name || "—"}</p>
          {s.school_type && (
            <p className="text-xs text-gray-400 capitalize">{s.school_type}</p>
          )}
        </div>
      ),
    },
    {
      key: "gender",
      header: "Gender",
      render: (s) => (
        <span className="text-sm capitalize">{s.gender || "—"}</span>
      ),
    },
    {
      key: "grade",
      header: "Grade",
      render: (s) => (
        <span className="text-sm">{s.grade || "—"}</span>
      ),
    },
    {
      key: "payment_count",
      header: "Payments",
      render: (s) => (
        <span className="font-mono text-sm">{s.payment_count ?? 0}</span>
      ),
    },
    {
      key: "total_paid",
      header: "Total Paid",
      render: (s) => (
        <span className="font-mono font-medium text-sm">
          R{(s.total_paid ?? 0).toFixed(2)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      render: (s) => (
        <div className="flex gap-2 justify-end">
          <button
            onClick={() => setSelectedStudent(s)}
            className="text-knit-500 hover:text-knit-700 text-sm font-medium transition-colors"
          >
            History
          </button>
          <button
            onClick={() => handleDelete(s.id, s.name)}
            className="text-red-400 hover:text-red-600 text-sm font-medium transition-colors"
          >
            Remove
          </button>
        </div>
      ),
      className: "text-right",
    },
  ];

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
          <h2 className="text-2xl font-bold text-gray-900">Students</h2>
          <p className="text-sm text-gray-500 mt-1">
            {students.length} student{students.length !== 1 ? "s" : ""} enrolled
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-knit-500 text-white rounded-lg text-sm font-semibold hover:bg-knit-600 active:bg-knit-700 transition-colors shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
          </svg>
          Add Student
        </button>
      </div>

      <DataTable
        columns={columns}
        data={students}
        keyExtractor={(s) => s.id}
        loading={loading}
        emptyMessage="No students enrolled yet"
      />

      {/* Create Student Modal */}
      <Modal
        open={showModal}
        onClose={() => { reset(); setShowModal(false); }}
        title="Add Student"
      >
        <form onSubmit={handleCreate} className="space-y-5">
          <TextField
            label="Full Name"
            value={form.name}
            onChange={set("name")}
            onBlur={onBlur("name")}
            error={getError("name")}
            required
            placeholder="e.g. Thabo Mokoena"
          />
          <div className="space-y-1">
            <SelectField
              label="School"
              value={form.school_id}
              onChange={set("school_id")}
              onBlur={onBlur("school_id")}
              error={getError("school_id")}
              required
              placeholder="Select School"
              options={schools.map((s) => ({
                value: s.id,
                label: `${s.name} (${s.province})`,
              }))}
            />
          </div>
          <SelectField
            label="Gender"
            value={form.gender}
            onChange={set("gender")}
            onBlur={onBlur("gender")}
            error={getError("gender")}
            required
            options={STUDENT_GENDER_TYPES.map((g) => ({
              value: g.value,
              label: g.label,
            }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <TextField
              label="Grade"
              value={form.grade}
              onChange={set("grade")}
              onBlur={onBlur("grade")}
              placeholder="e.g. 12"
            />
            <TextField
              label="Date of Birth"
              type="date"
              value={form.date_of_birth}
              onChange={set("date_of_birth")}
              onBlur={onBlur("date_of_birth")}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => { reset(); setShowModal(false); }}
              className="flex-1 py-2.5 rounded-lg text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-[2] py-2.5 bg-knit-500 text-white rounded-lg text-sm font-semibold hover:bg-knit-600 disabled:opacity-50 transition-colors shadow-sm"
            >
              {submitting ? "Adding..." : "Add Student"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Payment History Modal */}
      <Modal
        open={!!selectedStudent}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent ? `Payment History — ${selectedStudent.name}` : ""}
      >
        {selectedStudent && (
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-blue-50 rounded-lg p-3 text-center">
                <p className="text-xs text-blue-600 font-medium">School</p>
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {selectedStudent.school_name || "—"}
                </p>
              </div>
              <div className="bg-green-50 rounded-lg p-3 text-center">
                <p className="text-xs text-green-600 font-medium">Payments</p>
                <p className="text-sm font-semibold text-gray-900">
                  {selectedStudent.payment_count ?? 0}
                </p>
              </div>
              <div className="bg-amber-50 rounded-lg p-3 text-center">
                <p className="text-xs text-amber-600 font-medium">Total Paid</p>
                <p className="text-sm font-semibold text-gray-900">
                  R{(selectedStudent.total_paid ?? 0).toFixed(2)}
                </p>
              </div>
            </div>

            {(!selectedStudent.payments || selectedStudent.payments.length === 0) ? (
              <div className="text-center py-8 text-gray-400 text-sm">
                No payments recorded for this student yet.
              </div>
            ) : (
              <div className="relative">
                {selectedStudent.payments.map((p, idx) => (
                  <div key={p.id} className="flex gap-4 pb-6 relative">
                    {idx < (selectedStudent.payments?.length ?? 0) - 1 && (
                      <div className="absolute left-[11px] top-5 bottom-0 w-0.5 bg-gray-200" />
                    )}
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-knit-100 border-2 border-knit-500 flex items-center justify-center z-10">
                      <div className="w-2 h-2 rounded-full bg-knit-500" />
                    </div>
                    <div className="flex-1 bg-white rounded-lg border border-gray-100 p-3 shadow-sm">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-xs text-gray-400">
                          {p.reference}
                        </span>
                        <span className="text-sm font-semibold text-gray-900">
                          R{p.amount.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span>
                          {new Date(p.created_at).toLocaleDateString("en-ZA", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        <span className="text-gray-300">|</span>
                        <span>{p.school_name || "—"}</span>
                        <span className="text-gray-300">|</span>
                        <span className="text-green-600 font-medium">{p.status}</span>
                      </div>
                      <details className="mt-2">
                        <summary className="text-xs text-gray-400 cursor-pointer hover:text-gray-600">
                          Fee breakdown
                        </summary>
                        <div className="mt-1 text-xs text-gray-500 space-y-0.5">
                          <p>Knit fee: R{p.knit_fee.toFixed(2)}</p>
                          <p>School gets: R{p.school_amount.toFixed(2)}</p>
                        </div>
                      </details>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
