
import { Navigate, Route, Routes } from "react-router-dom";
import AboutUs from "./components/pages/public/Aboutus";
import Homepage from "./components/pages/public/Hompage";
import ProgramsPage from "./components/pages/public/Programs";
import FaithValuesPage from "./components/pages/public/FaithValues";
import WhyIolaPage from "./components/pages/public/WhyIola";
import AdmissionsPage from "./components/pages/public/Admissions";
import AdminLayout from "./components/admin/AdminLayout";
import ProtectedRoute from "./components/admin/ProtectedRoute";
import AdminDashboard from "./components/pages/admin/AdminDashboard";
import AdminEnquiries from "./components/pages/admin/AdminEnquiries";
import AdminEnquiryDetails from "./components/pages/admin/AdminEnquiryDetails";
import AdminFollowUps from "./components/pages/admin/AdminFollowUps";
import AdminLogin from "./components/pages/admin/AdminLogin";
import AdminUtilityPage from "./components/pages/admin/AdminUtilityPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Homepage />} />
      <Route path="/about" element={<AboutUs />} />
      <Route path="/programs" element={<ProgramsPage />} />
      <Route path="/faith-values" element={<FaithValuesPage />} />
      <Route path="/why-iola" element={<WhyIolaPage />} />
      <Route path="/admissions" element={<AdmissionsPage />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="enquiries" element={<AdminEnquiries />} />
        <Route path="enquiries/:id" element={<AdminEnquiryDetails />} />
        <Route path="follow-ups" element={<AdminFollowUps />} />
        <Route path="settings" element={<AdminUtilityPage />} />
        <Route path="profile" element={<AdminUtilityPage />} />
      </Route>
    </Routes>
  );
}

export default App;