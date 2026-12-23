import React from "react";
import ActiveLink from "@components/ui/active-link";
import useBreadcrumb from "@utils/use-breadcrumb";
import { useTranslation } from "next-i18next";

interface Props {
  children?: React.ReactNode;
}

const BreadcrumbItem: React.FC<Props> = ({ children, ...props }) => {
  return (
    <li
      className="text-sm text-body px-2.5 transition duration-200 ease-in ltr:first:pl-0 rtl:first:pr-0 ltr:last:pr-0 rtl:last:pl-0 hover:text-heading"
      {...props}
    >
      {children}
    </li>
  );
};

const BreadcrumbSeparator: React.FC<Props> = ({ children, ...props }) => {
  return (
    <li className="text-base text-body mt-0.5" {...props}>
      {children}
    </li>
  );
};

export const BreadcrumbItems = (props: {
  children?: React.ReactNode;
  separator?: React.ReactNode;
}) => {
  const items = React.Children.toArray(props.children).map((child, index) => (
    <BreadcrumbItem key={`breadcrumb_item${index}`}>{child}</BreadcrumbItem>
  ));

  const lastIndex = items.length - 1;

  const children = items.reduce<React.ReactNode[]>((acc, child, index) => {
    const notLast = index < lastIndex;
    if (notLast) {
      acc.push(
        child,
        <BreadcrumbSeparator key={`breadcrumb_sep${index}`}>
          {props.separator}
        </BreadcrumbSeparator>
      );
    } else {
      acc.push(child);
    }
    return acc;
  }, []);
  return (
    <div className="flex items-center siteBreadcrumb">
      <ol className="flex items-center w-full overflow-hidden">{children}</ol>
    </div>
  );
};

// Đoạn URL cố định → khoá i18n; đoạn khác (slug/tên danh mục) giữ nguyên
const BREADCRUMB_KEYS: Record<string, string> = {
  products: "breadcrumb-products",
  search: "breadcrumb-search",
  collections: "breadcrumb-collection",
  "my-account": "breadcrumb-my-account",
  orders: "breadcrumb-orders",
  "account-details": "breadcrumb-account-details",
  "change-password": "breadcrumb-change-password",
  checkout: "breadcrumb-checkout",
  "puma-apparel-sizing-chart": "breadcrumb-puma-apparel-sizing",
  "puma-shoe-sizing-chart": "breadcrumb-puma-shoe-sizing",
  "greg-norman-apparel-sizing-chart": "breadcrumb-gn-apparel-sizing",
  "us-kids-golf-sizing-chart": "breadcrumb-us-kids-sizing",
};

type BreadcrumbProps = {
  separator?: string;
  currentCategoryName?: string;
};

const Breadcrumb: React.FC<BreadcrumbProps> = ({
  separator = "/",
  currentCategoryName,
}) => {
  const { t } = useTranslation("common");
  const breadcrumbs = useBreadcrumb(
    currentCategoryName ? { name: currentCategoryName } : undefined
  );
  
  // ✅ FIX: Hydration - Đảm bảo render nhất quán giữa server và client
  // Server sẽ render với breadcrumbs = null, client cũng vậy ban đầu
  // Sau đó useEffect sẽ update, nhưng không gây mismatch vì structure giống nhau
  return (
    <BreadcrumbItems separator={separator}>
      <ActiveLink href={"/"} activeClassName="font-semibold text-heading">
        {t("breadcrumb-home")}
      </ActiveLink>

      {/* ✅ FIX: Render breadcrumbs một cách an toàn */}
      {breadcrumbs && breadcrumbs.length > 0 && breadcrumbs.map((breadcrumb) => (
        <ActiveLink
          href={breadcrumb.href}
          activeClassName="font-semibold text-heading"
          className="capitalize"
          key={breadcrumb.href}
        >
          {BREADCRUMB_KEYS[breadcrumb.breadcrumb]
            ? t(BREADCRUMB_KEYS[breadcrumb.breadcrumb])
            : breadcrumb.breadcrumb}
        </ActiveLink>
      ))}
    </BreadcrumbItems>
  );
};

export default Breadcrumb;
