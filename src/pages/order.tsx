import Container from "@components/ui/container";
import Layout from "@components/layout/layout";
import PageHeader from "@components/ui/page-header";
import OrderInformation from "@components/order/order-information";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { GetServerSideProps } from "next";
import { useTranslation } from "next-i18next";

export default function Order() {
	const { t } = useTranslation("common");
	return (
		<>
			<PageHeader pageHeader={t("text-page-order")} />
			<Container>
				<OrderInformation />
				{/* <Subscription /> */}
			</Container>
		</>
	);
}

Order.Layout = Layout;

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

