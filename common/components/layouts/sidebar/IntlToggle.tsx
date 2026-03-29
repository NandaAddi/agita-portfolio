"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import clsx from "clsx";

const IntlToggle = () => {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const handleToggle = () => {
    const nextLocale = locale === "en" ? "id" : "en";
    router.replace(pathname, { locale: nextLocale });
  };

  return (
    <button
      onClick={handleToggle}
      className={clsx(
        "flex h-8 items-center justify-center gap-1 rounded-lg px-2 text-xs font-semibold uppercase tracking-wider transition-colors",
        "bg-neutral-100 text-neutral-500 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-700"
      )}
      aria-label="Toggle language"
    >
      <span>{locale === "en" ? "ID" : "EN"}</span>
    </button>
  );
};

export default IntlToggle;
