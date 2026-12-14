import Layout from "@components/layout/layout";
import ErrorInformation from "@components/404/error-information";
import { GetStaticProps } from "next";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";

export default function ErrorPage() {
  const { t } = useTranslation("common");
  return <ErrorInformation
    image="/assets/images/404.svg"
    title={t("error-heading")}
    text={t("error-sub-heading")}
  />;
}

ErrorPage.Layout = Layout;

export const getStaticProps: GetStaticProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "forms", "footer"])),
  },
});
