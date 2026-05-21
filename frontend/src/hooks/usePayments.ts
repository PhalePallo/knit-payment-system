import { useState, useEffect, useCallback, useRef } from "react";
import api from "../api/api";
import { Payment, PaginatedResponse } from "../types";

export interface PaymentsFilters {
  page?: number;
  per_page?: number;
  search?: string;
  sort_by?: string;
  sort_dir?: string;
}

export function usePayments(initialFilters?: PaymentsFilters) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const filtersRef = useRef(initialFilters);

  const fetch = useCallback(async (overrideFilters?: PaymentsFilters) => {
    setLoading(true);
    const params = { ...filtersRef.current, ...overrideFilters };
    try {
      const res = await api.get<PaginatedResponse<Payment>>("/payments", {
        params,
      });
      setPayments(res.data.payments);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { payments, total, pages, loading, refetch: fetch };
}
