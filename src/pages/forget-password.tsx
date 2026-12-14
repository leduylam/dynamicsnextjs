import Container from "@components/ui/container";
import Layout from "@components/layout/layout";
import ForgetPasswordForm from "@components/auth/forget-password-form";
import PageHeader from "@components/ui/page-header";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { GetServerSideProps } from "next";
import { useTranslation } from "next-i18next";
export default function ForgetPasswordPage() {
	const { t } = useTranslation("common");
	return (
		<>
			<PageHeader pageHeader={t("text-forget-password")} />
			<Container>
				<div className="py-16 lg:py-20">
					<ForgetPasswordForm />
				</div>
			</Container>
		</>
	);
}

ForgetPasswordPage.Layout = Layout;
export const getServerSideProps: GetServerSideProps = async ({ locale }) => {
  try {
	return {
	  props: {
		...(await serverSideTranslations(locale!, ["common", "forms", "footer"])),
	  },
	};
  } catch {
	return {
	  props: {
		...(await serverSideTranslations(locale!, ["common", "forms", "footer"])),
	  },
	};
  }
};
