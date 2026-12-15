import { GetServerSideProps } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import Container from "@components/ui/container";
import Layout from "@components/layout/layout";

export default function ShopDetailsPage() {
	return (
		<div className="border-t border-gray-300">
			<Container>
				{/* <Subscription /> */}
			</Container>
		</div>
	);
}

ShopDetailsPage.Layout = Layout;

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
	props: {
		...(await serverSideTranslations(locale ?? "en", ["common", "forms", "footer"])),
	},
});
