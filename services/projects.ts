import { createClient } from "@/common/utils/server";

export const getProjectsData = async () => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.warn("Supabase credentials missing. Returning empty project list.");
    return [];
  }

  const supabase = await createClient();

  let { data, error } = await supabase.from("projects").select();

  if (error) throw new Error(error.message);
  if (!data) return [];

  const GITHUB_OWNER = process.env.GITHUB_OWNER || "agitakhairunnisa";
  const GITHUB_REPO = process.env.GITHUB_REPO || "agita-porto";
  const GITHUB_BRANCH = process.env.GITHUB_BRANCH || "main";
  const GITHUB_CDN = `https://cdn.jsdelivr.net/gh/${GITHUB_OWNER}/${GITHUB_REPO}@${GITHUB_BRANCH}/public/images/projects`;

  return data.map((item) => {
    return {
      ...item,
      image: `${GITHUB_CDN}/${item.slug}.webp`,
    };
  });
};

export const getProjectsDataBySlug = async (slug: string) => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return null;
  }

  const supabase = await createClient();

  let { data, error } = await supabase
    .from("projects")
    .select()
    .eq("slug", slug)
    .single();

  if (error) throw new Error(error.message);
  if (!data) return null;

  const GITHUB_OWNER = process.env.GITHUB_OWNER || "agitakhairunnisa";
  const GITHUB_REPO = process.env.GITHUB_REPO || "agita-porto";
  const GITHUB_BRANCH = process.env.GITHUB_BRANCH || "main";
  const GITHUB_CDN = `https://cdn.jsdelivr.net/gh/${GITHUB_OWNER}/${GITHUB_REPO}@${GITHUB_BRANCH}/public/images/projects`;

  return {
    ...data,
    image: `${GITHUB_CDN}/${data.slug}.webp`,
  };
};
