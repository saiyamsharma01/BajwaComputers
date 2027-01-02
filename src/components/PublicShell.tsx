import { MotionConfig } from "motion/react";
import { CartDrawer } from "@/components/CartDrawer";
import { MobileActionBar } from "@/components/MobileActionBar";
import {
  AmbientCursorGlow,
  CircuitProgressLine,
  EditorialPreloader,
  ScreenMicroMotion,
} from "@/components/motion/CinemaMotion";
import { OfflineBanner } from "@/components/OfflineBanner";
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
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col pb-[56px] lg:pb-0">
        <EditorialPreloader brandName={settings.brand_name} />
        <CircuitProgressLine />
        <AmbientCursorGlow />
        <ScreenMicroMotion />
        <OfflineBanner />
        <SiteHeader settings={settings} />
        <CartDrawer />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter settings={settings} courses={courses} />
        <MobileActionBar settings={settings} />
      </div>
    </MotionConfig>
  );
}
