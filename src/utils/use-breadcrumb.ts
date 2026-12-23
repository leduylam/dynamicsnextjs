import { useMemo } from "react";
import { useMounted } from "@utils/use-mounted";
import { useRouter } from "next/router";

export function convertBreadcrumbTitle(value: string) {
  return value
    .replace(/-/g, " ")
    .replace(/oe/g, "ö")
    .replace(/ae/g, "ä")
    .replace(/ue/g, "ü")
    .toLowerCase();
}

type Breadcrumb = {
  breadcrumb: string;
  href: string;
};

type CategoryInfo = {
  name?: string;
};

export default function useBreadcrumb(currentCategory?: CategoryInfo | null) {
  const router = useRouter();
  // Hydration: SSR + render hydrate đầu tiên trả null (useMounted = false), sau mount
  // mới dựng từ asPath — không cần effect + state.
  const mounted = useMounted();
  const breadcrumbs = useMemo<Breadcrumb[] | null>(() => {
    if (!mounted || !router.isReady || !router?.asPath) return null;

    const linkPath = router.asPath.split("/");
    linkPath.shift();

    return linkPath.map((segment, index) => ({
      breadcrumb: segment.split("?")[0],
      href: "/" + linkPath.slice(0, index + 1).join("/"),
    }));
  }, [mounted, router.isReady, router.asPath]);

  return useMemo(() => {
    if (!breadcrumbs) return breadcrumbs;

    const isCategoryRoute = router.pathname?.startsWith("/categories");
    if (!isCategoryRoute) {
  return breadcrumbs;
    }

    const filtered = breadcrumbs.filter(
      (crumb) => crumb.breadcrumb && crumb.breadcrumb !== "categories"
    );

    if (!filtered.length) {
      return filtered;
    }

    if (currentCategory?.name) {
      const lastIndex = filtered.length - 1;
      filtered[lastIndex] = {
        ...filtered[lastIndex],
        breadcrumb: currentCategory.name,
      };
    }

    return filtered;
  }, [breadcrumbs, currentCategory, router.pathname]);
}
