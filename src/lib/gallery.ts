import { supabase } from "@/lib/supabase";
import { categoryIdFor } from "@/data/taxonomy";
import type { GalleryImage } from "@/types/gallery";

type ImageRow = {
  id: string;
  title: string;
  category: string;
  subcategory: string | null;
  sub_type: string | null;
  group_name: string | null;
  image_url: string;
  width: number | null;
  height: number | null;
  created_at: string;
};

export async function fetchTabImages(tabName: string): Promise<GalleryImage[]> {
  const { data, error } = await supabase
    .from("images")
    .select(
      "id, title, category, subcategory, sub_type, group_name, image_url, width, height, created_at"
    )
    .eq("category", tabName)
    .order("created_at", { ascending: false });

  if (error) throw error;

  const rows = (data ?? []) as ImageRow[];

  return rows.map((row) => {
    const subcategory = row.subcategory ?? "기타";
    const subType = row.sub_type ?? subcategory;
    return {
      id: row.id,
      title: row.title,
      imageUrl: row.image_url,
      width: row.width ?? 400,
      height: row.height ?? 400,
      categoryId: categoryIdFor(subcategory, subType),
      createdAt: row.created_at.slice(0, 10),
      groupName: row.group_name?.normalize("NFC") ?? null,
    };
  });
}
