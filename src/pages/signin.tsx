import Container from "@components/ui/container";
import Layout from "@components/layout/layout";
import LoginForm from "@components/auth/login-form";
import PageHeader from "@components/ui/page-header";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { useAuth } from "@contexts/auth/auth-context";
import { REDIRECT_PARAM, getSafeRedirect } from "@utils/safe-redirect";
import { readLastSitePath } from "@utils/last-site-path";
import { GetStaticProps } from "next";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";

export default function SignInPage() {
  const { t } = useTranslation("common");
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    // Trang tĩnh: query chỉ có sau hydrate ⇒ chờ isReady kẻo bỏ lỡ tham số đích.
    if (loading || !router.isReady) return;
    if (user) {
      // Đích tường minh (guard my-account gắn) ⇒ tới đó; không thì trang TRONG site mở trước đó; không có ⇒ trang chủ.
      // Không dùng history.back(): lịch sử đếm cả mục ngoài site ⇒ tab mới rơi về about:blank (#3289).
      router.replace(getSafeRedirect(router.query[REDIRECT_PARAM]) ?? readLastSitePath() ?? "/");
    }
  }, [loading, user, router]);


  return (
    <>
      <PageHeader pageHeader={t("text-sign-in")} pageSubHeader={t("text-page-explore")} />
      <Container>
        <div className="py-16 lg:py-20">
          <LoginForm />
        </div>
      </Container>
    </>
  );
}

SignInPage.Layout = Layout;

export const getStaticProps: GetStaticProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "forms", "footer"])),
  },
});
