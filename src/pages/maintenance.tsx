import { GetStaticProps } from "next";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";

const MaintenancePage = () => {
    const { t } = useTranslation("common");
    return (
        <div style={{ textAlign: "center", padding: "50px" }}>
            <h1>{t("maintenance-heading")}</h1>
            <p>{t("maintenance-sub-heading")}</p>
        </div>
    );
};

export default MaintenancePage;

export const getStaticProps: GetStaticProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common"])),
  },
});
