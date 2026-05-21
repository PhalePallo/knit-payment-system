import { useState, useCallback } from "react";
import api from "../api/api";
import { CreatePaymentPayload, CreatePaymentResponse } from "../types";

export function usePayment() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CreatePaymentResponse | null>(null);
  const [status, setStatus] = useState<"success" | "error" | null>(null);

  const submitPayment = useCallback(async (payload: CreatePaymentPayload) => {
    setLoading(true);
    setResult(null);
    setStatus(null);

    try {
      const res = await api.post<CreatePaymentResponse>("/payments", payload);
      setResult(res.data);
      setStatus("success");
    } catch (err: unknown) {
      if (err && typeof err === "object" && "response" in err) {
        const axiosErr = err as { response?: { data?: CreatePaymentResponse } };
        setResult(axiosErr.response?.data || { error: "Something went wrong", amount: 0, knit_fee: 0, school_amount: 0, status: "" });
      } else {
        setResult({ error: "Something went wrong", amount: 0, knit_fee: 0, school_amount: 0, status: "" });
      }
      setStatus("error");
    } finally {
      setLoading(false);
    }
  }, []);

  return { submitPayment, loading, result, status };
}
