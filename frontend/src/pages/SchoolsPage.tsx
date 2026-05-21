import { useState } from "react";
import { useSchools } from "../hooks/useSchools";
import { useFormValidation } from "../hooks/useFormValidation";
import DataTable, { Column } from "../components/DataTable";
import Modal from "../components/Modal";
import Toast from "../components/Toast";
import TextField from "../components/TextField";
import SelectField from "../components/SelectField";
import {
  School,
  SA_PROVINCES,
  SCHOOL_TYPES,
  GENDER_TYPES,
  BOARDING_TYPES,
  PHASE_TYPES,
} from "../types";

const genderLabel: Record<string, string> = {
  boys: "All Boys",
  girls: "All Girls",
  co_ed: "Co-Ed",
};

const SA_PHONE = /^(?:\+27|0)[1-9]\d{8}$/;
const SA_POSTAL_CODE = /^\d{4}$/;
const EMIS_PATTERN = /^[A-Za-z0-9\-]+$/;
const BANK_ACCT = /^\d{6,16}$/;

const initialForm = {
  name: "",
  school_type: "public" as const,
  gender: "co_ed" as const,
  boarding: "day" as const,
  phase: "combined" as const,
  province: "Gauteng" as const,
  email: "",
  phone: "",
  address: "",
  postal_code: "",
  principal_name: "",
  emis_number: "",
  registration_number: "",
  bank_account: "",
};

const validationRules = {
  name: { required: true, minLength: 2, maxLength: 200 },
  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    patternMessage: "Enter a valid email address",
  },
  phone: {
    pattern: SA_PHONE,
    patternMessage: "Enter a valid SA number (e.g. 0115550100 or +27115550100)",
  },
  postal_code: {
    pattern: SA_POSTAL_CODE,
    patternMessage: "SA postal codes are 4 digits (e.g. 2001)",
  },
  emis_number: {
    pattern: EMIS_PATTERN,
    patternMessage: "Only letters, numbers, and hyphens",
  },
  bank_account: {
    pattern: BANK_ACCT,
    patternMessage: "Bank account: 6–16 digits",
  },
};

export default function SchoolsPage() {
  const { schools, loading, deleteSchool, createSchool } = useSchools();
  const [showModal, setShowModal] = useState(false);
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
    hasError,
    reset,
  } = useFormValidation(initialForm, validationRules);

  const set = (key: keyof typeof initialForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setValue(key, e.target.value as never);

  const onBlur = (key: keyof typeof initialForm) => () => handleBlur(key);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAll()) return;

    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        school_type: form.school_type,
        gender: form.gender,
        boarding: form.boarding,
        phase: form.phase,
        province: form.province,
        email: form.email || undefined,
        phone: form.phone || undefined,
        address: form.address || undefined,
        postal_code: form.postal_code || undefined,
        principal_name: form.principal_name || undefined,
        emis_number: form.emis_number || undefined,
        registration_number: form.registration_number || undefined,
        bank_account: form.bank_account || undefined,
      };
      await createSchool(payload);
      setShowModal(false);
      reset();
      setToast({ message: "School registered successfully", type: "success", key: Date.now() });
    } catch {
      setToast({ message: "Failed to register school", type: "error", key: Date.now() });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Delete "${name}"? All associated data will be removed.`)) return;
    try {
      await deleteSchool(id);
      setToast({ message: "School deleted", type: "success", key: Date.now() });
    } catch {
      setToast({ message: "Failed to delete school", type: "error", key: Date.now() });
    }
  };

  const columns: Column<School>[] = [
    {
      key: "name",
      header: "School",
      render: (s) => (
        <div>
          <p className="font-medium text-gray-900">{s.name}</p>
          {s.principal_name && (
            <p className="text-xs text-gray-400">{s.principal_name}</p>
          )}
        </div>
      ),
    },
    {
      key: "gender",
      header: "Type",
      render: (s) => (
        <div className="flex flex-wrap gap-1">
          <span className="inline-flex px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-700">
            {genderLabel[s.gender] || s.gender}
          </span>
          <span className="inline-flex px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-700 capitalize">
            {s.school_type}
          </span>
        </div>
      ),
    },
    {
      key: "phase",
      header: "Phase",
      render: (s) => (
        <span className="capitalize text-sm">{s.phase.replace(/_/g, " ")}</span>
      ),
    },
    { key: "province", header: "Province" },
    { key: "student_count", header: "Students" },
    {
      key: "total_revenue",
      header: "Revenue",
      render: (s) => (
        <span className="font-mono font-medium">
          R{(s.total_revenue ?? 0).toFixed(2)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      render: (s) => (
        <button
          onClick={() => handleDelete(s.id, s.name)}
          className="text-red-400 hover:text-red-600 text-sm font-medium transition-colors"
        >
          Remove
        </button>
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
          <h2 className="text-2xl font-bold text-gray-900">Schools</h2>
          <p className="text-sm text-gray-500 mt-1">
            {schools.length} school{schools.length !== 1 ? "s" : ""} registered
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-knit-500 text-white rounded-lg text-sm font-semibold hover:bg-knit-600 active:bg-knit-700 transition-colors shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Register School
        </button>
      </div>

      <DataTable
        columns={columns}
        data={schools}
        keyExtractor={(s) => s.id}
        loading={loading}
        emptyMessage="No schools registered yet"
      />

      <Modal open={showModal} onClose={() => { reset(); setShowModal(false); }} title="Register a School">
        <form onSubmit={handleCreate} className="space-y-5 max-h-[65vh] overflow-y-auto pr-1 scroll-smooth">
          <fieldset className="border border-gray-200 rounded-xl p-5 space-y-4 bg-gray-50/50">
            <legend className="text-sm font-semibold text-gray-500 px-2 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-knit-500 text-white text-xs flex items-center justify-center font-bold">1</span>
              Basic Information
            </legend>

            <TextField
              label="School Name"
              value={form.name}
              onChange={set("name")}
              onBlur={onBlur("name")}
              error={getError("name")}
              required
              placeholder="e.g. Parktown High School for Girls"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SelectField
                label="School Type"
                value={form.school_type}
                onChange={set("school_type")}
                options={SCHOOL_TYPES.map((t) => ({ value: t.value, label: t.label }))}
              />
              <SelectField
                label="Gender"
                value={form.gender}
                onChange={set("gender")}
                options={GENDER_TYPES.map((t) => ({ value: t.value, label: t.label }))}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SelectField
                label="Boarding"
                value={form.boarding}
                onChange={set("boarding")}
                options={BOARDING_TYPES.map((t) => ({ value: t.value, label: t.label }))}
              />
              <SelectField
                label="Phase"
                value={form.phase}
                onChange={set("phase")}
                options={PHASE_TYPES.map((t) => ({ value: t.value, label: t.label }))}
              />
            </div>

            <SelectField
              label="Province"
              value={form.province}
              onChange={set("province")}
              options={SA_PROVINCES.map((p) => ({ value: p, label: p }))}
            />
          </fieldset>

          <fieldset className="border border-gray-200 rounded-xl p-5 space-y-4 bg-gray-50/50">
            <legend className="text-sm font-semibold text-gray-500 px-2 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-knit-500 text-white text-xs flex items-center justify-center font-bold">2</span>
              Contact Details
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextField
                label="Email"
                type="email"
                value={form.email}
                onChange={set("email")}
                onBlur={onBlur("email")}
                error={getError("email")}
                hint="admin@school.co.za"
                placeholder="admin@school.co.za"
              />
              <TextField
                label="Phone"
                type="tel"
                value={form.phone}
                onChange={set("phone")}
                onBlur={onBlur("phone")}
                error={getError("phone")}
                hint="e.g. 0115550100 or +27115550100"
                placeholder="011 555 0100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Physical Address
              </label>
              <textarea
                value={form.address}
                onChange={set("address") as unknown as React.ChangeEventHandler<HTMLTextAreaElement>}
                onBlur={onBlur("address")}
                rows={2}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm outline-none transition-colors focus:border-knit-500 focus:ring-2 focus:ring-knit-200"
                placeholder="123 Street Name, Suburb, City"
              />
            </div>

            <TextField
              label="Postal Code"
              value={form.postal_code}
              onChange={set("postal_code")}
              onBlur={onBlur("postal_code")}
              error={getError("postal_code")}
              hint="4-digit SA postal code"
              placeholder="e.g. 2001"
              maxLength={4}
            />
          </fieldset>

          <fieldset className="border border-gray-200 rounded-xl p-5 space-y-4 bg-gray-50/50">
            <legend className="text-sm font-semibold text-gray-500 px-2 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-knit-500 text-white text-xs flex items-center justify-center font-bold">3</span>
              Administrative Information
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextField
                label="Principal / Head of School"
                value={form.principal_name}
                onChange={set("principal_name")}
                placeholder="e.g. Dr. T. Mokoena"
              />
              <TextField
                label="EMIS Number"
                value={form.emis_number}
                onChange={set("emis_number")}
                onBlur={onBlur("emis_number")}
                error={getError("emis_number")}
                hint="Department of Education ID"
                placeholder="e.g. 700101234"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextField
                label="Registration Number"
                value={form.registration_number}
                onChange={set("registration_number")}
                placeholder="Optional"
              />
              <TextField
                label="Bank Account"
                value={form.bank_account}
                onChange={set("bank_account")}
                onBlur={onBlur("bank_account")}
                error={getError("bank_account")}
                hint="For automated payouts"
                placeholder="6–16 digit account number"
              />
            </div>
          </fieldset>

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
              className="flex-[2] py-2.5 bg-knit-500 text-white rounded-lg text-sm font-semibold hover:bg-knit-600 active:bg-knit-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Registering...
                </span>
              ) : (
                "Register School"
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
