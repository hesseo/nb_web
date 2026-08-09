import { tabs } from "@/data/tabs";
import { getParentCategoriesForTab } from "@/data/taxonomy";
import LogoutButton from "@/components/admin/LogoutButton";
import UploadForm from "./UploadForm";

export const maxDuration = 60;

export default function AdminUploadPage() {
  const manageableTabs = tabs.filter((t) => t.slug !== "video");
  const tabNames = manageableTabs.map((t) => t.name);
  const parentCategoriesByTab = Object.fromEntries(
    tabNames.map((name) => [
      name,
      getParentCategoriesForTab(name).map((c) => c.name),
    ])
  );

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-6 py-4 sm:px-10">
        <div>
          <h1 className="text-lg font-semibold text-neutral-900">
            이미지 업로드
          </h1>
          <a href="/admin" className="text-sm text-[#0458e7] hover:underline">
            ← 목록으로
          </a>
        </div>
        <LogoutButton />
      </header>

      <main className="flex min-h-[calc(100vh-73px)] items-center justify-center px-6 py-8 sm:px-10">
        <UploadForm tabNames={tabNames} parentCategoriesByTab={parentCategoriesByTab} />
      </main>
    </div>
  );
}
