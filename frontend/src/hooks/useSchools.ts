import { useState, useEffect, useCallback } from "react";
import api from "../api/api";
import { School, CreateSchoolPayload } from "../types";

export function useSchools() {
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(() => {
    setLoading(true);
    api
      .get<School[]>("/schools")
      .then((res) => setSchools(res.data))
      .catch(() => setError("Failed to load schools"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const createSchool = async (payload: CreateSchoolPayload) => {
    const res = await api.post<School>("/schools", payload);
    setSchools((prev) => [...prev, res.data]);
    return res.data;
  };

  const deleteSchool = async (id: number) => {
    await api.delete(`/schools/${id}`);
    setSchools((prev) => prev.filter((s) => s.id !== id));
  };

  return { schools, loading, error, refetch: fetch, createSchool, deleteSchool };
}
