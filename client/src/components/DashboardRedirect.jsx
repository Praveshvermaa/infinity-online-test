
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const DashboardRedirect = () => {
  const { user } = useAuth();

  if (user?.role === "admin") {
    return <Navigate to="/admin/questions" replace />;
  }

  return <Navigate to="/dashboard/student" replace />;
};

export default DashboardRedirect;
