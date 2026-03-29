import { useTranslations } from "next-intl";
import Image from "@/common/components/elements/Image";
import { METADATA } from "@/common/constants/metadata";

const Introduction = () => {
  const t = useTranslations("HomePage");

  const paragraphData = [{ index: 1 }, { index: 2 }];

  return (
    <section className="flex flex-col-reverse items-start gap-8 md:flex-row md:items-center md:justify-between lg:gap-12">
      <div className="flex-1 space-y-6">
        <div className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 md:text-5xl lg:text-6xl">
            {t("intro")}
          </h1>
          <div className="flex flex-wrap gap-4 text-sm font-medium text-neutral-500 dark:text-neutral-500">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              {t("location")}
            </span>
            <span>•</span>
            <span>{t("location_type")}</span>
          </div>
        </div>

        <div className="space-y-6 text-lg leading-relaxed text-neutral-600 dark:text-neutral-300">
          {paragraphData.map((paragraph) => (
            <p key={paragraph.index}>
              {t(`resume.paragraph_${paragraph.index}`)}
            </p>
          ))}
        </div>
      </div>

      <div className="relative shrink-0">
        <div className="absolute -inset-4 rounded-full bg-gradient-to-tr from-primary/20 to-transparent blur-2xl" />
        <Image
          src={METADATA.profile}
          width={280}
          height={280}
          alt={METADATA.creator}
          className="relative rounded-3xl border-2 border-neutral-100 object-cover shadow-2xl dark:border-neutral-800"
          priority
        />
      </div>
    </section>
  );
};

export default Introduction;
