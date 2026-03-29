import { createClient } from "@/common/utils/server";

interface GetAchievementsDataProps {
  category?: string;
  search?: string;
}

interface EnumItem {
  enum_value: string;
}

export const getAchievementsData = async ({
  category,
  search,
}: GetAchievementsDataProps) => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.warn("Supabase credentials missing. Returning empty achievement list.");
    return [];
  }

  const supabase = await createClient();

  let query = supabase.from("achievements").select();

  if (category) query = query.eq("category", category);
  if (search) query = query.ilike("name", `%${search}%`);

  const { data, error } = await query;

  if (error) throw new Error(error.message);
  if (!data) return [];

  const GITHUB_OWNER = process.env.GITHUB_OWNER || "agitakhairunnisa";
  const GITHUB_REPO = process.env.GITHUB_REPO || "agita-porto";
  const GITHUB_BRANCH = process.env.GITHUB_BRANCH || "main";
  const GITHUB_CDN = `https://cdn.jsdelivr.net/gh/${GITHUB_OWNER}/${GITHUB_REPO}@${GITHUB_BRANCH}/public/images/achievements`;

  return data.map((item) => {
    return {
      ...item,
      image: `${GITHUB_CDN}/${item.slug}.webp`,
    };
  });
};

export const getAchivementTypes = async () => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return [];
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("get_enum_values", {
    type_name: "achievement_type",
  });

  if (error) throw new Error(error.message);
  if (!data) return [];

  return data.map((item: EnumItem) => item.enum_value);
};

export const getAchivementCategories = async () => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return [];
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("get_enum_values", {
    type_name: "achievement_category",
  });

  if (error) throw new Error(error.message);
  if (!data) return [];

  return data.map((item: EnumItem) => item.enum_value);
};
