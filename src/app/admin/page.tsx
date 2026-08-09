import Image from "next/image";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { tabs } from "@/data/tabs";
import LogoutButton from "@/components/admin/LogoutButton";
import DeleteImageButton from "@/components/admin/DeleteImageButton";
import AdminFilterBar from "@/components/admin/AdminFilterBar";

const PAGE_SIZE = 50;

type AdminImageRow = {
  id: string;
  title: string;
  category: string;
  subcategory: string | null;
  sub_type: string | null;
  group_name: string | null;
  image_url: string;
  created_at: string;
};

type SearchParams = {
  tab?: string;
  page?: string;
  q?: string;
  subcategory?: string;
  subType?: string;
};

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const manageableTabs = tabs.filter((t) => t.slug !== "video");

  const resolvedParams = await searchParams;
  const activeTab = resolvedParams.tab ?? manageableTabs[0].name;
  const keyword = resolvedParams.q ?? "";
  const subcategory = resolvedParams.subcategory ?? "";
  const subType = resolvedParams.subType ?? "";
  const page = Math.max(1, Number(resolvedParams.page) || 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: categoryRows } = await supabase
    .from("images")
    .select("subcategory, sub_type")
    .eq("category", activeTab);

  const subcategoryToSubTypes = new Map<string, Set<string>>();
  for (const row of (categoryRows ?? []) as {
    subcategory: string | null;
    sub_type: string | null;
  }[]) {
    const sub = row.subcategory ?? "기타";
    const type = row.sub_type ?? "기타";
    if (!subcategoryToSubTypes.has(sub)) subcategoryToSubTypes.set(sub, new Set());
    subcategoryToSubTypes.get(sub)!.add(type);
  }
  const subcategoryOptions = [...subcategoryToSubTypes.keys()].sort((a, b) =>
    a.localeCompare(b, "ko")
  );
  const subTypeOptions = subcategory
    ? [...(subcategoryToSubTypes.get(subcategory) ?? [])].sort((a, b) =>
        a.localeCompare(b, "ko")
      )
    : [];

  let query = supabase
    .from("images")
    .select(
      "id, title, category, subcategory, sub_type, group_name, image_url, created_at",
      { count: "exact" }
    )
    .eq("category", activeTab)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (subcategory) {
    query = query.eq("subcategory", subcategory);
  }
  if (subType) {
    query = query.eq("sub_type", subType);
  }
  if (keyword.trim()) {
    query = query.ilike("title", `%${keyword.trim()}%`);
  }

  const { data, count, error } = await query;
  const images = (data ?? []) as AdminImageRow[];
  const totalCount = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  function pageHref(targetPage: number) {
    const params = new URLSearchParams({ tab: activeTab, page: String(targetPage) });
    if (subcategory) params.set("subcategory", subcategory);
    if (subType) params.set("subType", subType);
    if (keyword) params.set("q", keyword);
    return `/admin?${params.toString()}`;
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-6 py-4 sm:px-10">
        <div>
          <h1 className="text-lg font-semibold text-neutral-900">
          관리자 페이지
          </h1>
          <p className="text-sm text-neutral-500">{user?.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="/admin/upload"
            className="rounded-2xl bg-[#0458e7] px-4 py-2 text-sm font-medium text-white hover:bg-[#0347c0]"
          >
            + 이미지 업로드
          </a>
          <LogoutButton />
        </div>
      </header>

      <main className="px-6 py-8 sm:px-10">
        <div className="mb-6 flex flex-wrap gap-2">
          {manageableTabs.map((t) => (
            <a
              key={t.slug}
              href={`/admin?tab=${encodeURIComponent(t.name)}`}
              className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                t.name === activeTab
                  ? "border-[#0458e7] bg-[#0458e7] text-white"
                  : "border-neutral-300 text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              {t.name}
            </a>
          ))}
        </div>

        <AdminFilterBar
          tab={activeTab}
          subcategory={subcategory}
          subType={subType}
          keyword={keyword}
          subcategoryOptions={subcategoryOptions}
          subTypeOptions={subTypeOptions}
        />

        <form className="mb-6 flex gap-2" action="/admin" method="get">
          <input type="hidden" name="tab" value={activeTab} />
          <input type="hidden" name="subcategory" value={subcategory} />
          <input type="hidden" name="subType" value={subType} />
          <input
            type="text"
            name="q"
            defaultValue={keyword}
            placeholder="제목 검색"
            className="w-64 rounded-2xl border border-neutral-300 px-4 py-2 text-sm outline-none focus:border-[#0458e7]"
          />
          <button
            type="submit"
            className="rounded-2xl border border-neutral-300 px-4 py-2 text-sm hover:bg-neutral-100"
          >
            검색
          </button>
        </form>

        <p className="mb-4 text-sm text-neutral-500">
          총 {totalCount.toLocaleString()}건 · {page}/{totalPages} 페이지
        </p>

        {error ? (
          <p className="text-red-600">불러오기 실패: {error.message}</p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-500">
                <tr>
                  <th className="px-4 py-3 font-medium">미리보기</th>
                  <th className="px-4 py-3 font-medium">제목</th>
                  <th className="px-4 py-3 font-medium">분류</th>
                  <th className="px-4 py-3 font-medium">등록일</th>
                  <th className="px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {images.map((img) => (
                  <tr
                    key={img.id}
                    className="border-b border-neutral-100 last:border-0"
                  >
                    <td className="px-4 py-3">
                      <Image
                        src={img.image_url}
                        alt={img.title}
                        width={56}
                        height={56}
                        sizes="56px"
                        className="h-14 w-14 rounded-lg border border-neutral-200 object-cover"
                      />
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 text-neutral-900">
                      {img.title}
                    </td>
                    <td className="px-4 py-3 text-neutral-500">
                      {img.subcategory ?? "-"} / {img.sub_type ?? "-"}
                      {img.group_name && (
                        <span className="ml-1 text-neutral-400">
                          ({img.group_name})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-neutral-500">
                      {img.created_at.slice(0, 10)}
                    </td>
                    <td className="px-4 py-3">
                      <DeleteImageButton
                        id={img.id}
                        title={img.title}
                        imageUrl={img.image_url}
                      />
                    </td>
                  </tr>
                ))}
                {images.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-neutral-400">
                      이미지가 없어요.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-6 flex items-center justify-center gap-2">
          {page > 1 && (
            <a
              href={pageHref(page - 1)}
              className="rounded-full border border-neutral-300 px-4 py-2 text-sm hover:bg-neutral-100"
            >
              이전
            </a>
          )}
          {page < totalPages && (
            <a
              href={pageHref(page + 1)}
              className="rounded-full border border-neutral-300 px-4 py-2 text-sm hover:bg-neutral-100"
            >
              다음
            </a>
          )}
        </div>
      </main>
    </div>
  );
}
