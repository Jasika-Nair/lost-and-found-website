import { useEffect } from 'react';
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import Navbar from './components/common/Navbar.jsx';
import Footer from './components/common/Footer.jsx';
import AdminSidebar from './components/admin/AdminSidebar.jsx';
import { ProtectedRoute, AdminRoute, GuestRoute } from './routes/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import BrowseItems from './pages/BrowseItems.jsx';
import ItemDetailsPage from './pages/ItemDetailsPage.jsx';
import ReportLost from './pages/ReportLost.jsx';
import ReportFound from './pages/ReportFound.jsx';
import ClaimItem from './pages/ClaimItem.jsx';
import MyActivity from './pages/MyActivity.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NotFound from './pages/NotFound.jsx';
import AdminDashboard from './admin/AdminDashboard.jsx';
import ManageItems from './admin/ManageItems.jsx';
import AddItem from './admin/AddItem.jsx';
import ManageLostReports from './admin/ManageLostReports.jsx';
import ManageFoundReports from './admin/ManageFoundReports.jsx';
import ManageClaims from './admin/ManageClaims.jsx';
import ReturnedItems from './admin/ReturnedItems.jsx';
import ManageUsers from './admin/ManageUsers.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const UserLayout = () => (
  <div className="page">
    <a className="skip-link" href="#main">Skip to content</a>
    <Navbar />
    <main id="main"><Outlet /></main>
    <Footer />
  </div>
);

const AdminLayout = () => (
  <div className="admin-shell">
    <AdminSidebar />
    <main className="admin-main"><Outlet /></main>
  </div>
);

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<UserLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/items" element={<BrowseItems />} />
          <Route path="/items/:id" element={<ItemDetailsPage />} />
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route path="/report-lost" element={<ReportLost />} />
            <Route path="/report-found" element={<ReportFound />} />
            <Route path="/items/:id/claim" element={<ClaimItem />} />
            <Route path="/my-activity" element={<MyActivity />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/admin" element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="items" element={<ManageItems />} />
            <Route path="items/add" element={<AddItem />} />
            <Route path="items/:id/edit" element={<AddItem />} />
            <Route path="lost-reports" element={<ManageLostReports />} />
            <Route path="found-reports" element={<ManageFoundReports />} />
            <Route path="claims" element={<ManageClaims />} />
            <Route path="returned-items" element={<ReturnedItems />} />
            <Route path="users" element={<ManageUsers />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}
