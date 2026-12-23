import { useCallback, useMemo, memo } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next";
import {
  IoHomeOutline,
  IoCartOutline,
  IoPersonOutline,
  IoSettingsOutline,
  IoLogOutOutline,
} from "react-icons/io5";
import { useQueryClient } from "@tanstack/react-query";
import { useLogoutMutation } from "@framework/auth/use-logout";
import { fetchOrders } from "@framework/order/get-all-orders";
import { API_ENDPOINTS } from "@framework/utils/api-endpoints";
import { ROUTES } from "@utils/routes";

// ✅ OPTIMIZE: Move constants outside component để tránh recreate mỗi render
const accountMenu = [
  {
    slug: ROUTES.ACCOUNT,
    name: "text-dashboard",
    icon: <IoHomeOutline className="w-5 h-5" />,
  },
  {
    slug: ROUTES.ORDERS,
    name: "text-orders",
    icon: <IoCartOutline className="w-5 h-5" />,
  },
  {
    slug: ROUTES.ACCOUNT_DETAILS,
    name: "text-page-my-account",
    icon: <IoPersonOutline className="w-5 h-5" />,
  },
  {
    slug: ROUTES.CHANGE_PASSWORD,
    name: "text-change-password",
    icon: <IoSettingsOutline className="w-5 h-5" />,
  },
];

// ✅ OPTIMIZE: Memoize component và tối ưu calculations
const AccountNav = memo(function AccountNav() {
  const { t } = useTranslation("common");
  const { mutate: logout } = useLogoutMutation();
  const { pathname } = useRouter();
  const queryClient = useQueryClient();

  // ✅ OPTIMIZE: Memoize prefetch handler
  const handlePrefetchOrders = useCallback(() => {
    queryClient.prefetchQuery({
      queryKey: [API_ENDPOINTS.ORDERS],
      queryFn: fetchOrders,
      staleTime: 1000 * 60 * 5, // Cache 5 phút
    });
  }, [queryClient]);

  // ✅ OPTIMIZE: Memoize pathname calculations
  const mainPath = useMemo(() => {
    const newPathname = pathname.split("/").slice(2, 3);
    return `/${newPathname[0]}`;
  }, [pathname]);

  // ✅ OPTIMIZE: Memoize menu items với path calculations
  const menuItems = useMemo(() => {
    return accountMenu.map((item) => {
      const menuPathname = item.slug.split("/").slice(2, 3);
      const menuPath = `/${menuPathname[0]}`;
      const isOrdersLink = item.slug === ROUTES.ORDERS;
      const isActive = mainPath === menuPath;

      return {
        ...item,
        menuPath,
        isOrdersLink,
        isActive,
      };
    });
  }, [mainPath]);

  return (
    <nav className="flex flex-col pb-2 md:w-2/6 2xl:w-4/12 ltr:md:pr-8 rtl:md:pl-8 ltr:lg:pr-12 rtl:lg:pl-12 ltr:xl:pr-16 rtl:xl:pl-16 ltr:2xl:pr-20 rtl:2xl:pl-20 md:pb-0">
      {menuItems.map((item) => (
        <Link
          key={item.slug}
          href={item.slug}
          className={
            item.isActive
              ? "bg-gray-100 font-semibold flex items-center cursor-pointer text-sm lg:text-base text-heading py-3.5 px-4 lg:px-5 rounded mb-2 "
              : "flex items-center cursor-pointer text-sm lg:text-base text-heading font-normal py-3.5 px-4 lg:px-5 rounded mb-2"
          }
          onMouseEnter={item.isOrdersLink ? handlePrefetchOrders : undefined}
          onFocus={item.isOrdersLink ? handlePrefetchOrders : undefined}
        >
          {item.icon}
          <span className="ltr:pl-2 rtl:pr-2">{t(item.name)}</span>
        </Link>
      ))}
      <button
        className="flex items-center cursor-pointer text-sm lg:text-base text-heading font-normal py-3.5 px-4 lg:px-5 focus:outline-none"
        onClick={() => logout()}
      >
        <IoLogOutOutline className="w-5 h-5" />
        <span className="ltr:pl-2 rtl:pr-2">{t("text-logout")}</span>
      </button>
    </nav>
  );
});

AccountNav.displayName = "AccountNav";

export default AccountNav;
