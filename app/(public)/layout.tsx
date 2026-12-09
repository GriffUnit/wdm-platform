import { StudioTracker } from "@/components/studio-tracker";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { JsonLd } from "@/components/json-ld";
import { absoluteUrl } from "@/lib/utils";
import { siteConfig } from "@/lib/site";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: siteConfig.fullName, alternateName: siteConfig.name, url: absoluteUrl(), description: siteConfig.description, logo: absoluteUrl("/icon") }} />
      <StudioTracker/><SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}

