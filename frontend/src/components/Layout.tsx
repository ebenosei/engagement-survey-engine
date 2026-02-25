import { Outlet, Link, useLocation } from "react-router-dom";
import { BarChart3, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

export function Layout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-primary-600" />
            <h1 className="text-lg font-semibold text-slate-900">
              Survey Sentiment Engine
            </h1>
          </Link>
          <nav className="flex items-center gap-4">
            <Link
              to="/"
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                location.pathname === "/"
                  ? "bg-primary-50 text-primary-700"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              )}
            >
              <Upload className="h-4 w-4" />
              Upload
            </Link>
          </nav>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
