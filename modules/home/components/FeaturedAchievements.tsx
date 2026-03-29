"use client";

import useSWR from "swr";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { BiAward as AchievementIcon, BiChevronRight as ArrowIcon } from "react-icons/bi";
import { fetcher } from "@/services/fetcher";
import { AchievementItem } from "@/common/types/achievements";
import AchievementCard from "@/modules/achievements/components/AchievementCard";
import AchievementSkeleton from "@/modules/achievements/components/AchievementSkeleton";
import SectionHeading from "@/common/components/elements/SectionHeading";
import SectionSubHeading from "@/common/components/elements/SectionSubHeading";

const FeaturedAchievements = () => {
  const { data, isLoading } = useSWR("/api/achievements", fetcher);
  const t = useTranslations("AchievementsPage");
  const navigationT = useTranslations("Navigation");

  const featured = data
    ?.filter((item: AchievementItem) => item?.is_show)
    .sort((a: AchievementItem, b: AchievementItem) => b.id - a.id)
    .slice(0, 3); // Better with 3 cards for achievements

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <SectionHeading title={navigationT("Achievements")} icon={<AchievementIcon />} />
          <SectionSubHeading>
            <p>{t("description")}</p>
          </SectionSubHeading>
        </div>
        <Link 
          href="/achievements" 
          className="group flex items-center gap-1 text-sm font-medium text-neutral-500 transition-colors hover:text-neutral-800 dark:hover:text-neutral-200"
        >
          View All
          <ArrowIcon size={18} className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {isLoading ? (
          [...Array(3)].map((_, i) => <AchievementSkeleton key={i} />)
        ) : (
          featured?.map((item: AchievementItem, index: number) => (
            <AchievementCard key={index} {...item} />
          ))
        )}
      </div>
    </section>
  );
};

export default FeaturedAchievements;
