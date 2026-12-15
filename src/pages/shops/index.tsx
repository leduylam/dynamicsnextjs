import { GetServerSideProps } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import Layout from "@components/layout/layout";
import Container from "@components/ui/container";

export default function ShopsPage() {
	return (
		<>
			<Container>
				{/* <Subscription /> */}
			</Container>
		</>
	);
}

ShopsPage.Layout = Layout;

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
	props: {
		...(await serverSideTranslations(locale ?? "en", ["common", "forms", "footer"])),
	},
});
