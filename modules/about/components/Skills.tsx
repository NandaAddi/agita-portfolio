import React from "react";
import { useTranslations } from "next-intl";
import SectionHeading from "@/common/components/elements/SectionHeading";
import { BiLayer as SkillsIcon } from "react-icons/bi";

const Skills = () => {
  const t = useTranslations("AboutPage");

  const coreSkills = [
    "Digital Marketing",
    "Content Planning",
    "Learning Facilitation",
    "Public Speaking",
    "Program Coordination",
    "Curriculum Support",
  ];

  const softSkills = [
    "Communication",
    "Leadership",
    "Teamwork",
    "Time Management",
    "Problem Solving",
  ];

  const languages = ["Indonesia (Native)"];

  return (
    <div className="space-y-6">
      <SectionHeading title="Skills" icon={<SkillsIcon />} />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-3">
          <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-200">
            Core Skills
          </h3>
          <div className="flex flex-wrap gap-2">
            {coreSkills.map((skill, index) => (
              <span
                key={index}
                className="rounded-full bg-neutral-100 px-4 py-1.5 text-xs text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-200">
            Soft Skills
          </h3>
          <div className="flex flex-wrap gap-2">
            {softSkills.map((skill, index) => (
              <span
                key={index}
                className="rounded-full bg-neutral-100 px-4 py-1.5 text-xs text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <h3 className="text-lg font-medium text-neutral-800 dark:text-neutral-200">
            Language
          </h3>
          <div className="flex flex-wrap gap-2">
            {languages.map((lang, index) => (
              <span
                key={index}
                className="rounded-full bg-neutral-100 px-4 py-1.5 text-xs text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
              >
                {lang}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Skills;
