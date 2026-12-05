import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Outlet, Navigate } from "react-router-dom";
import { ContentProvider } from "@/lib/content";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MigratingFish } from "@/components/MigratingFish";
import { CookieConsent } from "@/components/CookieConsent";
import { SmoothScroll } from "@/components/SmoothScroll";
import { MarquiseClipDef } from "@/components/Media";
import { Toaster } from "@/components/ui/sonner";
import Home from "@/pages/Home";

const StoryPage = lazy(() => import("@/pages/StoryPage"));
const Maison = lazy(() => import("@/pages/Maison"));
const Contact = lazy(() => import("@/pages/Contact"));
const Legal = lazy(() => import("@/pages/Legal"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const AdminLogin = lazy(() => import("@/pages/admin/Login"));
const Admin = lazy(() => import("@/pages/admin/Admin"));

function PublicLayout() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-ivory focus:px-4 focus:py-2" data-testid="skip-link">Skip to content</a>
      <Header />
      <main id="main" className="min-h-screen">
        <Suspense fallback={<div className="min-h-screen" />}><Outlet /></Suspense>
      </main>
      <Footer />
      <MigratingFish />
      <CookieConsent />
    </>
  );
}

export default function App() {
  return (
    <ContentProvider>
      <BrowserRouter>
        <MarquiseClipDef />
        <SmoothScroll />
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/the-story-of-two-lines" element={<StoryPage />} />
            {["/the-ichthys", "/the-making-of", "/the-presentation"].map((p) => <Route key={p} path={p} element={<Navigate to="/" replace />} />)}
            <Route path="/the-maison" element={<Maison />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy-policy" element={<Navigate to="/terms-of-service#privacy" replace />} />
            <Route path="/terms-of-service" element={<Legal doc="terms" />} />
            <Route path="/cookie-policy" element={<Legal doc="cookies" />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="/admin/login" element={<Suspense fallback={null}><AdminLogin /></Suspense>} />
          <Route path="/admin" element={<Suspense fallback={null}><Admin /></Suspense>} />
        </Routes>
        <Toaster position="bottom-left" />
      </BrowserRouter>
    </ContentProvider>
  );
}
