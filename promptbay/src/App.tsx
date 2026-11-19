import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './components/ui/Toast';
import Navbar from './components/layout/NavBar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import StoryGenerator from './pages/StoryGenerator';
import ImageGenerator from './pages/ImageGenerator';
import FlyerGenerator from './pages/FlyerGenerator';
import VideoGenerator from './pages/VideoGenerator';
import ContinuityBible from './pages/ContinuityBible';
import History from './pages/History';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import NotFound from './pages/NotFound';
import Settings from './pages/Settings';
import { AppearanceProvider } from './contexts/AppearanceContext';
import { NotificationProvider } from './contexts/NotificationContext';
import HelpSupport from './pages/HelpSupport';
import Tutorials from './pages/Tutorials';
import { AdminProvider } from './contexts/AdminContext';
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminUsers from './pages/admin/AdminUsers';
import AdminFeedback from './pages/admin/AdminFeedback';
import AdminPrompts from './pages/admin/AdminPrompts';
import AdminSettings from './pages/admin/AdminSettings';
import AdminRoute from './components/admin/AdminRoute';
import { FeedbackProvider } from './contexts/FeedbackContext';
import FeedbackModal from './components/ui/FeedbackModal';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppearanceProvider>
          <ToastProvider>
            <NotificationProvider>
              <FeedbackProvider>
                <BrowserRouter>
                  <Routes>
                    {/* ==================== ADMIN ROUTES (no Navbar/Footer) ==================== */}
                    <Route path="/admin" element={
                      <AdminProvider>
                        <AdminRoute />
                      </AdminProvider>
                    }>
                      <Route path="/admin/login" element={<AdminLogin />} />
                      <Route element={<AdminLayout />}>
                        <Route index element={<AdminDashboard />} />
                        <Route path="analytics" element={<AdminAnalytics />} />
                        <Route path="users" element={<AdminUsers />} />
                        <Route path="feedback" element={<AdminFeedback />} />
                        <Route path="prompts" element={<AdminPrompts />} />
                        <Route path="settings" element={<AdminSettings />} />
                      </Route>
                    </Route>

                    {/* ==================== MAIN APP ROUTES (with Navbar/Footer) ==================== */}
                    <Route path="*" element={
                      <div className="flex flex-col min-h-screen">
                        <Navbar />
                        <main className="flex-1">
                          <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/tutorials" element={<Tutorials />} />
                            <Route path="/story" element={<StoryGenerator />} />
                            <Route path="/image" element={<ImageGenerator />} />
                            <Route path="/flyer" element={<FlyerGenerator />} />
                            <Route path="/video" element={<VideoGenerator />} />
                            <Route path="/bible" element={<ContinuityBible />} />
                            <Route path="/history" element={<History />} />
                            <Route path="/signin" element={<SignIn />} />
                            <Route path="/signup" element={<SignUp />} />
                            <Route path="/settings" element={<Settings />} />
                            <Route path="/help" element={<HelpSupport />} />
                            <Route path="*" element={<NotFound />} />
                          </Routes>
                        </main>
                        <Footer />
                      </div>
                    } />
                  </Routes>
                </BrowserRouter>
                <FeedbackModal />
              </FeedbackProvider >
            </NotificationProvider>
          </ToastProvider>
        </AppearanceProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}