
import { Link, useNavigate } from "react-router-dom";
import { LogOut, BookOpen, History } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <nav className="border-b bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 text-xl font-bold text-indigo-600"
        >
          <BookOpen size={23} />
          Infinity
        </Link>

        {user && (
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-gray-800">
                {user.name}
              </p>
              <p className="text-xs capitalize text-gray-500">
                {user.role}
              </p>
            </div>

            {user.role === "student" && (
              <Link
                to="/history"
                className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600"
              >
                <History size={17} />
                <span>History</span>
              </Link>
            )}

            {user.role === "admin" && (
              <Link
                to="/admin/questions"
                className="text-sm font-medium text-gray-600 hover:text-indigo-600"
              >
                Admin
              </Link>
            )}

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
