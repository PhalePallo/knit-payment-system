import { useState, useEffect, useCallback } from "react";
import api from "../api/api";
import { Student } from "../types";

export function useStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(() => {
    setLoading(true);
    api
      .get<Student[]>("/students")
      .then((res) => setStudents(res.data))
      .catch(() => setError("Failed to load students"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const createStudent = async (
    name: string,
    schoolId: number,
    gender?: string,
    grade?: string,
    dateOfBirth?: string,
  ) => {
    const res = await api.post<Student>("/students", {
      name,
      school_id: schoolId,
      gender: gender || "other",
      grade: grade || undefined,
      date_of_birth: dateOfBirth || undefined,
    });
    setStudents((prev) => [...prev, res.data]);
    return res.data;
  };

  const deleteStudent = async (id: number) => {
    await api.delete(`/students/${id}`);
    setStudents((prev) => prev.filter((s) => s.id !== id));
  };

  return {
    students,
    loading,
    error,
    refetch: fetch,
    createStudent,
    deleteStudent,
  };
}
