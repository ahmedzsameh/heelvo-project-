import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Stores from "./pages/Stores";
import StoreDetails from "./pages/StoreDetails";
import Offers from "./pages/Offers";
import Coupons from "./pages/Coupons";
import Events from "./pages/Events";
import EventDetails from "./pages/EventDetails";
import Blog from "./pages/Blog";
import BlogDetails from "./pages/BlogDetails";
import News from "./pages/News";
import NewsDetails from "./pages/NewsDetails";
import Premium from "./pages/Premium";
import Join from "./pages/Join";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";
import InvitationAccept from "./pages/InvitationAccept";
import AdminClients from "./pages/admin/AdminClients";
import AdminVendors from "./pages/admin/AdminVendors";
import AdminWriters from "./pages/admin/AdminWriters";
import AdminInvitations from "./pages/admin/AdminInvitations";
import AdminEmailLogs from "./pages/admin/AdminEmailLogs";
import VendorDashboard from "./pages/vendor/VendorDashboard";
import VendorMyStore from "./pages/vendor/VendorMyStore";
import VendorEditStore from "./pages/vendor/VendorEditStore";
import VendorOffers from "./pages/vendor/VendorOffers";
import VendorCoupons from "./pages/vendor/VendorCoupons";
import VendorEditCoupon from "./pages/vendor/VendorEditCoupon";
import VendorEvents from "./pages/vendor/VendorEvents";
import VendorEditEvent from "./pages/vendor/VendorEditEvent";
import VendorBlogPosts from "./pages/vendor/VendorBlogPosts";
import VendorEditBlogPost from "./pages/vendor/VendorEditBlogPost";
import WriterPanel from "./pages/WriterPanel";
import NotFound from "./pages/NotFound";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ClientRoute } from "./components/ClientRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/stores" element={<ClientRoute><Stores /></ClientRoute>} />
          <Route path="/stores/:storeName" element={<ClientRoute><StoreDetails /></ClientRoute>} />
          <Route path="/offers" element={<ClientRoute><Offers /></ClientRoute>} />
          <Route path="/coupons" element={<ClientRoute><Coupons /></ClientRoute>} />
          <Route path="/events" element={<ClientRoute><Events /></ClientRoute>} />
          <Route path="/events/:eventId" element={<ClientRoute><EventDetails /></ClientRoute>} />
          <Route path="/blog" element={<ClientRoute><Blog /></ClientRoute>} />
          <Route path="/blog/:blogId" element={<ClientRoute><BlogDetails /></ClientRoute>} />
          <Route path="/news" element={<ClientRoute><News /></ClientRoute>} />
          <Route path="/news/:newsId" element={<ClientRoute><NewsDetails /></ClientRoute>} />
          <Route path="/premium" element={<ClientRoute><Premium /></ClientRoute>} />
          <Route path="/join" element={<ClientRoute><Join /></ClientRoute>} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/invitation/accept" element={<InvitationAccept />} />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/clients" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminClients />
            </ProtectedRoute>
          } />
          <Route path="/admin/vendors" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminVendors />
            </ProtectedRoute>
          } />
          <Route path="/admin/writers" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminWriters />
            </ProtectedRoute>
          } />
          <Route path="/admin/invitations" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminInvitations />
            </ProtectedRoute>
          } />
          <Route path="/admin/email-logs" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminEmailLogs />
            </ProtectedRoute>
          } />
        <Route path="/vendor" element={
          <ProtectedRoute allowedRoles={['vendor']} requireApproval={true}>
            <VendorDashboard />
          </ProtectedRoute>
        } />
        <Route path="/vendor/store" element={
          <ProtectedRoute allowedRoles={['vendor']} requireApproval={true}>
            <VendorMyStore />
          </ProtectedRoute>
        } />
        <Route path="/vendor/store/edit" element={
          <ProtectedRoute allowedRoles={['vendor']} requireApproval={true}>
            <VendorEditStore />
          </ProtectedRoute>
        } />
        <Route path="/vendor/offers" element={
          <ProtectedRoute allowedRoles={['vendor']} requireApproval={true}>
            <VendorOffers />
          </ProtectedRoute>
        } />
        <Route path="/vendor/coupons" element={
          <ProtectedRoute allowedRoles={['vendor']} requireApproval={true}>
            <VendorCoupons />
          </ProtectedRoute>
        } />
        <Route path="/vendor/coupons/new" element={
          <ProtectedRoute allowedRoles={['vendor']} requireApproval={true}>
            <VendorEditCoupon />
          </ProtectedRoute>
        } />
        <Route path="/vendor/coupons/edit/:couponId" element={
          <ProtectedRoute allowedRoles={['vendor']} requireApproval={true}>
            <VendorEditCoupon />
          </ProtectedRoute>
        } />
        <Route path="/vendor/events" element={
          <ProtectedRoute allowedRoles={['vendor']} requireApproval={true}>
            <VendorEvents />
          </ProtectedRoute>
        } />
        <Route path="/vendor/events/new" element={
          <ProtectedRoute allowedRoles={['vendor']} requireApproval={true}>
            <VendorEditEvent />
          </ProtectedRoute>
        } />
        <Route path="/vendor/events/edit/:eventId" element={
          <ProtectedRoute allowedRoles={['vendor']} requireApproval={true}>
            <VendorEditEvent />
          </ProtectedRoute>
        } />
        <Route path="/vendor/blog" element={
          <ProtectedRoute allowedRoles={['vendor']} requireApproval={true}>
            <VendorBlogPosts />
          </ProtectedRoute>
        } />
        <Route path="/vendor/blog/new" element={
          <ProtectedRoute allowedRoles={['vendor']} requireApproval={true}>
            <VendorEditBlogPost />
          </ProtectedRoute>
        } />
        <Route path="/vendor/blog/edit/:postId" element={
          <ProtectedRoute allowedRoles={['vendor']} requireApproval={true}>
            <VendorEditBlogPost />
          </ProtectedRoute>
        } />
          <Route path="/writer" element={
            <ProtectedRoute allowedRoles={['writer']} requireApproval={true}>
              <WriterPanel />
            </ProtectedRoute>
          } />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
