import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { ScrollToTop } from "@/components/scroll-to-top";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getNavProjects } from "@/lib/api/nav-projects";
import { isRecruitmentAvailable } from "@/lib/api/recruitment-page";

// Navbar and footer read the CMS (contact details, recruitment availability, rovers);
// refresh at most every 5 minutes so they never stay stale until a redeploy.
export const revalidate = 300;

export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [recruitmentAvailable, navProjects] = await Promise.all([
    isRecruitmentAvailable(),
    getNavProjects(),
  ]);
  return (
    <>
      <Navbar
        recruitmentAvailable={recruitmentAvailable}
        projects={navProjects}
      />
      <div className="mx-auto max-w-7xl">
        <TooltipProvider>{children}</TooltipProvider>
      </div>
      <Footer recruitmentAvailable={recruitmentAvailable} />
      <ScrollToTop />
    </>
  );
}
