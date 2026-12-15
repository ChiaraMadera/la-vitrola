import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { ToastContainer } from "./ToastContainer";

export function Layout() {
  const { pathname, hash } = useLocation();
  const mainRef = useRef(null);
  const isFirstRenderRef = useRef(true);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (hash) {
      const targetId = hash.slice(1);
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
        return;
      }
    }

    window.scrollTo({ top: 0, behavior: "auto" });

    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    mainRef.current?.focus({ preventScroll: true });
  }, [pathname, hash]);

  return (
    <>
      <a href="#main-content" className="skip-link visually-hidden">
        Saltar al contenido principal
      </a>
      <Navbar />
      <main id="main-content" ref={mainRef} tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <ToastContainer />
    </>
  );
}
