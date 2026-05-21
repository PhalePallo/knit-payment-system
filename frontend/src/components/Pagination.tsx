interface PaginationProps {
  page: number;
  pages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ page, pages, onPageChange }: PaginationProps) {
  if (pages <= 1) return null;

  const items: React.ReactNode[] = [];

  const btn = (p: number, label: string, disabled: boolean, active: boolean) => (
    <button
      key={label}
      disabled={disabled}
      onClick={() => onPageChange(p)}
      className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
        active
          ? "bg-knit-500 text-white"
          : disabled
            ? "text-gray-300 cursor-not-allowed"
            : "text-gray-600 hover:bg-gray-100"
      }`}
    >
      {label}
    </button>
  );

  items.push(btn(page - 1, "←", page <= 1, false));
  items.push(btn(1, "1", false, page === 1));

  if (page > 3) items.push(<span key="s1" className="px-1 text-gray-400">…</span>);

  for (let p = Math.max(2, page - 1); p <= Math.min(pages - 1, page + 1); p++) {
    items.push(btn(p, String(p), false, page === p));
  }

  if (page < pages - 2) items.push(<span key="s2" className="px-1 text-gray-400">…</span>);

  if (pages > 1) items.push(btn(pages, String(pages), false, page === pages));
  items.push(btn(page + 1, "→", page >= pages, false));

  return (
    <div className="flex items-center justify-center gap-1 mt-4">
      {items}
    </div>
  );
}
