import Container from "@components/ui/container";
import AccountNav from "@components/my-account/account-nav";
import Breadcrumb from "@components/common/breadcrumb";
import { memo, useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@contexts/auth/auth-context";
import { ROUTES } from "@utils/routes";
import { REDIRECT_PARAM } from "@utils/safe-redirect";

// ✅ OPTIMIZE: Memoize component để tránh re-render không cần thiết
const AccountLayout = memo<{ children: React.ReactNode }>(function AccountLayout({
  children,
}) {
  const router = useRouter();
  const { user, loading } = useAuth();

  // Guard trải nghiệm (BE vẫn là nơi chặn): chưa đăng nhập / vừa đăng xuất ⇒ về signin, giữ locale.
  useEffect(() => {
    if (loading || user) return;
    // asPath không có tiền tố locale; router.replace tự gắn locale hiện tại cho signin.
    router.replace({ pathname: ROUTES.LOGIN, query: { [REDIRECT_PARAM]: router.asPath } });
  }, [loading, user, router]);

  // Chưa rõ phiên hoặc đang chuyển hướng ⇒ không dựng khung (tránh nháy).
  if (loading || !user) return null;

  return (
    <>
      <Container>
        <div className="pt-8">
          <Breadcrumb />
        </div>
        <div className="py-16 lg:py-20 px-0 xl:max-w-screen-xl mx-auto flex md:flex-row w-full">
          <div className="flex flex-col md:flex-row w-full">
            <AccountNav />
            <div className="md:w-4/6 2xl:w-8/12 mt-4 md:mt-0">{children}</div>
          </div>
        </div>
      </Container>
    </>
  );
});

AccountLayout.displayName = 'AccountLayout';

export default AccountLayout;
