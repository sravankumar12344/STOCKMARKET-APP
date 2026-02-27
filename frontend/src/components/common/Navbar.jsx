import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 p-4">
        <Link to="/dashboard" className="text-lg font-bold text-brand-700 dark:text-brand-50">
          TradeDesk
        </Link>

        <nav className="flex items-center gap-3 text-sm">
          {isAuthenticated && (
            <>
              <NavLink to="/dashboard" className="rounded px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800">
                Dashboard
              </NavLink>
              <NavLink to="/user" className="rounded px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800">
                User Panel
              </NavLink>
              {user?.role === "admin" && (
                <NavLink to="/admin" className="rounded px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800">
                  Admin
                </NavLink>
              )}
            </>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded border border-slate-300 px-3 py-1 dark:border-slate-700"
          >
            {theme === "dark" ? "Light" : "Dark"}
          </button>
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="rounded bg-slate-900 px-3 py-1 text-white dark:bg-slate-100 dark:text-slate-900">
                Login
              </Link>
              <Link to="/signup" className="rounded border border-slate-300 px-3 py-1 dark:border-slate-700">
                Signup
              </Link>
            </>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              className="rounded bg-red-600 px-3 py-1 text-white"
            >
              Logout
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;

