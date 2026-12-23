import type { NextPageContext } from "next";
import Layout from "@components/layout/layout";
import ErrorInformation from "@components/404/error-information";
import { useTranslation } from "next-i18next";

// Trang lỗi mặc định của Next (URL hỏng như `%E0%A4%A` ⇒ 400, lỗi không rơi vào 404/500 tĩnh).
// Không có file này, Next dựng `_error` KHÔNG qua getStaticProps/serverSideTranslations ⇒
// `_app` (appWithTranslation) không có instance i18next, header/footer/modal gọi `useTranslation`
// trên server in cảnh báo react-i18next `NO_I18NEXT_INSTANCE` (việc #3203).
type ErrorPageProps = { statusCode?: number };

export default function ErrorPage({ statusCode }: ErrorPageProps) {
  const { t } = useTranslation("common");
  if (statusCode === 404) {
    return (
      <ErrorInformation
        image="/assets/images/404.svg"
        title={t("error-heading")}
        text={t("error-sub-heading")}
      />
    );
  }
  return (
    <ErrorInformation
      title={t("error-500-heading")}
      text={t("error-500-sub-heading")}
    />
  );
}

ErrorPage.Layout = Layout;

ErrorPage.getInitialProps = async ({ res, err, locale }: NextPageContext) => {
  const statusCode = res?.statusCode ?? (err as { statusCode?: number } | null)?.statusCode ?? 500;
  // Từ điển chỉ nạp được phía server (đọc file). Điều hướng phía client sang trang lỗi vẫn có
  // sẵn instance từ lần tải đầu.
  if (typeof window === "undefined") {
    const { serverSideTranslations } = await import(
      "next-i18next/serverSideTranslations"
    );
    return {
      statusCode,
      ...(await serverSideTranslations(locale ?? "en", ["common", "forms", "footer"])),
    };
  }
  return { statusCode };
};
