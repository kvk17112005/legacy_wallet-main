import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import CreateWill from "./pages/CreateWill";
import CreateAudioWill from "./pages/CreateAudioWill";
import CreateVideoWill from "./pages/CreateVideoWill";
import CreateChatWill from "./pages/CreateChatWill";
import AssetManagement from "./pages/AssetManagement";
import Recipients from "./pages/Recipients";
import ReviewWill from "./pages/ReviewWill";
import AddRecipients from "./pages/AddRecipients";
import ViewRecipients from "./pages/ViewRecipients";
import ViewWill from "./pages/ViewWill";
import Confirmation from "./pages/Confirmation";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ForgotPasswordNew from "./pages/ForgotPasswordNew";
import ResetPassword from "./pages/ResetPassword";
import HowItWorks from "./pages/HowItWorks";
import Pricing from "./pages/Pricing";
import Checkout from "./pages/Checkout";
import About from "./pages/About";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPasswordNew />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/about" element={<About />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/create" element={<ProtectedRoute><CreateWill /></ProtectedRoute>} />
            <Route path="/create/audio" element={<ProtectedRoute><CreateAudioWill /></ProtectedRoute>} />
            <Route path="/create/video" element={<ProtectedRoute><CreateVideoWill /></ProtectedRoute>} />
            <Route path="/create/chat" element={<ProtectedRoute><CreateChatWill /></ProtectedRoute>} />
            <Route path="/assets" element={<ProtectedRoute><AssetManagement /></ProtectedRoute>} />
            <Route path="/recipients" element={<ProtectedRoute><Recipients /></ProtectedRoute>} />
            <Route path="/add-recipients" element={<ProtectedRoute><AddRecipients /></ProtectedRoute>} />
            <Route path="/review" element={<ProtectedRoute><ReviewWill /></ProtectedRoute>} />
            <Route path="/view-recipients" element={<ProtectedRoute><ViewRecipients /></ProtectedRoute>} />
            <Route path="/will/:id" element={<ProtectedRoute><ViewWill /></ProtectedRoute>} />
            <Route path="/confirmation" element={<ProtectedRoute><Confirmation /></ProtectedRoute>} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
