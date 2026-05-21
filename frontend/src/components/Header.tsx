import { Link, useLocation } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/payments", label: "Payments" },
  { to: "/students", label: "Students" },
  { to: "/schools", label: "Schools" },
  { to: "/make-payment", label: "Make Payment" },
  { to: "/revenue", label: "Revenue" },
];

export default function Header() {
  const { pathname } = useLocation();

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-gray-900 tracking-tight whitespace-nowrap">
          Knit Payment System
        </Link>
        <nav className="flex gap-1 overflow-x-auto">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                pathname === link.to
                  ? "bg-knit-500 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
