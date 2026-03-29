"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { HiMenuAlt3 as MenuIcon, HiOutlineX as CloseIcon } from "react-icons/hi";
import { METADATA } from "@/common/constants/metadata";
import { MENU_ITEMS } from "@/common/constants/menu";
import ThemeToggle from "./sidebar/ThemeToggle";
import IntlToggle from "./sidebar/IntlToggle";
import Image from "../elements/Image";
import cn from "@/common/libs/clsxm";

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const t = useTranslations("Navigation");

  const filteredMenu = MENU_ITEMS.filter((item) => item.isShow);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <nav
      className={cn(
        "sticky top-0 z-[100] w-full transition-all duration-300",
        scrolled
          ? "border-b border-neutral-200 bg-white/70 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-900/70"
          : "bg-transparent"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-12">
        {/* Logo/Brand */}
        <Link href="/" className="flex items-center gap-3">
          <Image
            src={METADATA.profile}
            width={35}
            height={35}
            alt={METADATA.creator}
            className="rounded-full border border-neutral-300 dark:border-neutral-700"
          />
          <h1 className="text-lg font-semibold tracking-tight text-neutral-800 dark:text-neutral-100">
            {METADATA.creator}
          </h1>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden items-center gap-8 lg:flex">
          <ul className="flex items-center gap-6">
            {filteredMenu.map((item) => (
              <li key={item.title}>
                <Link
                  href={item.href}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-primary dark:hover:text-primary-300",
                    pathname === item.href || (pathname.startsWith(item.href) && item.href !== "/")
                      ? "text-primary dark:text-primary-300"
                      : "text-neutral-600 dark:text-neutral-400"
                  )}
                >
                  {t(item.title)}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-4 pl-4 border-l border-neutral-200 dark:border-neutral-800">
            <IntlToggle />
            <ThemeToggle />
          </div>
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-4 lg:hidden">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
          >
            {isOpen ? <CloseIcon size={24} /> : <MenuIcon size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute left-0 top-full w-full border-b border-neutral-200 bg-white px-6 py-8 shadow-xl dark:border-neutral-800 dark:bg-neutral-900 lg:hidden"
          >
            <ul className="flex flex-col gap-5">
              {filteredMenu.map((item) => (
                <li key={item.title}>
                  <Link
                    href={item.href}
                    className={cn(
                      "text-lg font-medium tracking-tight transition-colors",
                      pathname === item.href
                        ? "text-primary"
                        : "text-neutral-700 dark:text-neutral-300"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      {item.icon}
                      <span>{t(item.title)}</span>
                    </div>
                  </Link>
                </li>
              ))}
              <div className="mt-4 flex items-center justify-between pt-6 border-t border-neutral-100 dark:border-neutral-800">
                <span className="text-sm text-neutral-500 font-medium">Settings</span>
                <div className="flex items-center gap-4">
                  <IntlToggle />
                  <ThemeToggle />
                </div>
              </div>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Header;
