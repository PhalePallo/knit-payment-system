import { useState, useCallback } from "react";
import api from "../api/api";
import { SchoolRevenue } from "../types";

export function useRevenue() {
  const [loading, setLoading] = useState(false);
  const [revenue, setRevenue] = useState<SchoolRevenue | null>(null);
  const [status, setStatus] = useState<"success" | "error" | null>(null);

  const fetchRevenue = useCallback(async (schoolId: number) => {
    setLoading(true);
    setRevenue(null);
    setStatus(null);

    try {
      const res = await api.get<SchoolRevenue>(`/schools/${schoolId}/revenue`);
      setRevenue(res.data);
      setStatus("success");
    } catch {
      setStatus("error");
    } finally {
      setLoading(false);
    }
  }, []);

  return { fetchRevenue, revenue, loading, status };
}
