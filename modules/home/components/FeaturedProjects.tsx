"use client";

import useSWR from "swr";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { BiCollection as ProjectIcon, BiChevronRight as ArrowIcon } from "react-icons/bi";
import { fetcher } from "@/services/fetcher";
import { ProjectItem } from "@/common/types/projects";
import ProjectCard from "@/modules/projects/components/ProjectCard";
import ProjectSkeleton from "@/modules/projects/components/ProjectSkeleton";
import SectionHeading from "@/common/components/elements/SectionHeading";
import SectionSubHeading from "@/common/components/elements/SectionSubHeading";

const FeaturedProjects = () => {
  const { data, isLoading } = useSWR("/api/projects", fetcher);
  const t = useTranslations("ProjectsPage");
  const navigationT = useTranslations("Navigation");

  const featured = data
    ?.filter((item: ProjectItem) => item?.is_show)
    .sort((a: ProjectItem, b: ProjectItem) => {
      if (a.is_featured && !b.is_featured) return -1;
      if (!a.is_featured && b.is_featured) return 1;
      return b.id - a.id;
    })
    .slice(0, 2); // Show 2 featured on home for balance

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <SectionHeading title={navigationT("Projects")} icon={<ProjectIcon />} />
          <SectionSubHeading>
            <p>{t("description")}</p>
          </SectionSubHeading>
        </div>
        <Link 
          href="/projects" 
          className="group flex items-center gap-1 text-sm font-medium text-neutral-500 transition-colors hover:text-neutral-800 dark:hover:text-neutral-200"
        >
          View All
          <ArrowIcon size={18} className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {isLoading ? (
          [...Array(2)].map((_, i) => <ProjectSkeleton key={i} />)
        ) : (
          featured?.map((project: ProjectItem, index: number) => (
            <ProjectCard key={index} {...project} />
          ))
        )}
      </div>
    </section>
  );
};

export default FeaturedProjects;
