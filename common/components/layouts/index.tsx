"use client";

import dynamic from "next/dynamic";
import { ReactLenis } from "lenis/react";

import Header from "./Header";
import Footer from "./Footer";

const Notif = dynamic(() => import("../elements/Notif"), { ssr: false });

interface LayoutsProps {
  children: React.ReactNode;
}

const Layouts = ({ children }: LayoutsProps) => {
  return (
    <ReactLenis root>
      <div className="flex min-h-screen flex-col bg-neutral-50 selection:bg-neutral-100 selection:text-neutral-900 dark:bg-neutral-900 dark:selection:bg-neutral-800 dark:selection:text-neutral-50">
        <Header />
        <main className="mx-auto w-full max-w-7xl px-6 py-12 lg:px-12 flex-grow">
          {children}
        </main>
        <Footer />
        <Notif />
      </div>
    </ReactLenis>
  );
};

export default Layouts;
