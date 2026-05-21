interface ResultBoxProps {
  status: "success" | "error" | null;
  children: React.ReactNode;
}

export default function ResultBox({ status, children }: ResultBoxProps) {
  if (!status) return null;

  const isSuccess = status === "success";

  return (
    <div
      className={`mt-6 rounded-xl border p-4 ${
        isSuccess
          ? "bg-green-50 border-green-200 text-green-800"
          : "bg-red-50 border-red-200 text-red-800"
      }`}
    >
      {children}
    </div>
  );
}
