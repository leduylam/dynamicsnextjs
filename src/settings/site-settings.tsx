import { USFlag } from "@components/icons/USFlag";
import { VNFlag } from "@components/icons/VNFlag";

export const siteSettings = {
  name: "Dynamicsports VN",
  description: "",
  author: {
    name: "Dynamicsports VN",
    websiteUrl: "https://dynamicsportsvn.com",
    address: "",
  },
  logo: {
    url: "/assets/images/dsc_logo.png",
    alt: "Dynamicsportsvn",
    href: "/",
    width: 115,
    height: 35,
  },
  defaultLanguage: "en",
  currencyCode: "USD",
  site_header: {
    languageMenu: [
      {
        id: "en",
        name: "EN",
        value: "en",
        icon: <USFlag width="20px" height="15px" />,
      },
      {
        id: "vi",
        name: "VI",
        value: "vi",
        icon: <VNFlag width="20px" height="15px" />,
      },
    ],
  },
};
