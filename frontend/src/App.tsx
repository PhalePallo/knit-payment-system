import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import MakePayment from "./pages/MakePayment";
import SchoolRevenue from "./pages/SchoolRevenue";
import PaymentsList from "./pages/PaymentsList";
import SchoolsPage from "./pages/SchoolsPage";
import StudentsPage from "./pages/StudentsPage";
import Header from "./components/Header";
import ErrorBoundary from "./components/ErrorBoundary";
import "./index.css";

export default function App() {
  return (
    <ErrorBoundary>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Header />
          <main className="max-w-6xl mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/make-payment" element={<MakePayment />} />
              <Route path="/payments" element={<PaymentsList />} />
              <Route path="/students" element={<StudentsPage />} />
              <Route path="/schools" element={<SchoolsPage />} />
              <Route path="/revenue" element={<SchoolRevenue />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </ErrorBoundary>
  );
}
