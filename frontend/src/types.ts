export interface School {
  id: number;
  name: string;
  bank_account?: string;
  emis_number?: string;
  registration_number?: string;
  school_type: "public" | "private" | "independent";
  gender: "boys" | "girls" | "co_ed";
  boarding: "day" | "boarding" | "both";
  phase:
    | "primary"
    | "secondary"
    | "combined"
    | "intermediate"
    | "special_needs"
    | "technical";
  province: string;
  email?: string;
  phone?: string;
  address?: string;
  postal_code?: string;
  principal_name?: string;
  student_count?: number;
  payment_count?: number;
  total_revenue?: number;
}

export interface CreateSchoolPayload {
  name: string;
  bank_account?: string;
  emis_number?: string;
  registration_number?: string;
  school_type: string;
  gender: string;
  boarding: string;
  phase: string;
  province: string;
  email?: string;
  phone?: string;
  address?: string;
  postal_code?: string;
  principal_name?: string;
}

export interface Student {
  id: number;
  name: string;
  school_id: number;
  gender: string;
  grade?: string;
  date_of_birth?: string;
  school_name?: string;
  school_type?: string;
  school_province?: string;
  payment_count?: number;
  total_paid?: number;
  last_payment_date?: string;
  last_payment_amount?: number;
  last_payment_school?: string;
  payments?: Payment[];
}

export interface Payment {
  id: number;
  student_id: number;
  school_id: number;
  student_name?: string;
  school_name?: string;
  amount: number;
  knit_fee: number;
  school_amount: number;
  reference: string;
  status: string;
  created_at: string;
}

export interface CreatePaymentPayload {
  student_id: number;
  amount: number;
  reference: string;
}

export interface CreatePaymentResponse {
  id?: number;
  amount: number;
  knit_fee: number;
  school_amount: number;
  status: string;
  reference?: string;
  message?: string;
  error?: string;
  details?: Record<string, string[]>;
}

export interface SchoolRevenue {
  school: string;
  total_collected: number;
  total_knit_fees: number;
  total_paid_to_school: number;
  payment_count: number;
}

export interface DashboardStats {
  total_schools: number;
  total_students: number;
  total_payments: number;
  total_revenue: number;
  total_knit_fees: number;
  total_paid_to_schools: number;
  recent_payments: Payment[];
}

export interface PaginatedResponse<T> {
  payments: T[];
  total: number;
  page: number;
  per_page: number;
  pages: number;
}

export interface ApiError {
  error: string;
  details?: Record<string, string[]>;
}

export const SA_PROVINCES = [
  "Eastern Cape",
  "Free State",
  "Gauteng",
  "KwaZulu-Natal",
  "Limpopo",
  "Mpumalanga",
  "Northern Cape",
  "North West",
  "Western Cape",
] as const;

export const SCHOOL_TYPES = [
  { value: "public", label: "Public School" },
  { value: "private", label: "Private School" },
  { value: "independent", label: "Independent School" },
] as const;

export const STUDENT_GENDER_TYPES = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
] as const;

export const GENDER_TYPES = [
  { value: "boys", label: "All Boys" },
  { value: "girls", label: "All Girls" },
  { value: "co_ed", label: "Co-Educational" },
] as const;

export const BOARDING_TYPES = [
  { value: "day", label: "Day School" },
  { value: "boarding", label: "Boarding School" },
  { value: "both", label: "Day & Boarding" },
] as const;

export const PHASE_TYPES = [
  { value: "primary", label: "Primary School" },
  { value: "secondary", label: "Secondary School" },
  { value: "combined", label: "Combined School" },
  { value: "intermediate", label: "Intermediate School" },
  { value: "special_needs", label: "Special Needs School" },
  { value: "technical", label: "Technical / Vocational" },
] as const;
