
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  Outlet,
} from "react-router-dom";

import Test from "./pages/Test";
import { AuthProvider } from "./context/AuthContext";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import DashboardRedirect from "./components/DashboardRedirect";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import AdminQuestions from "./pages/AdminQuestions";
import Result from "./pages/Result";
import History from "./pages/History";

const MainLayout = () => (
  <>
    <Navbar />
    <Outlet />
  </>
);

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>

              {/* Role-based landing page */}
              <Route
                path="/dashboard"
                element={<DashboardRedirect />}
              />

              {/* Student routes */}
              <Route
                path="/dashboard/student"
                element={<Dashboard />}
              />
              <Route path="/test/:attemptId" element={<Test />} />
              <Route path="/result/:attemptId" element={<Result />} />
              <Route path="/history" element={<History />} />

              {/* Admin routes */}
              <Route element={<AdminRoute />}>
                <Route
                  path="/admin/questions"
                  element={<AdminQuestions />}
                />
              </Route>

            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
