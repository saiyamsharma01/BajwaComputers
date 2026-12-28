import { CartDrawer } from "@/components/CartDrawer";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getCourses, getSiteSettings } from "@/lib/db/queries";

export async function PublicShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, courses] = await Promise.all([
    getSiteSettings(),
    getCourses(false),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader settings={settings} />
      <CartDrawer />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} courses={courses} />
    </div>
  );
}
