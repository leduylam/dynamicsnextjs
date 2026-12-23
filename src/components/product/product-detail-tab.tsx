import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import { prepareTableHTML } from "@utils/prepareHTML";
import { sanitizeHtml } from "@utils/sanitize-html";
import { useMemo } from "react";
import { useMounted } from "@utils/use-mounted";
import { motion } from "framer-motion";

type FeatureGroup = { id: number; title: string; content: string[] };

export default function ProductDetailTab({ data }: { data?: object | null }) {
  const { content: descriptionRaw, features: featuresRaw, includes } = (data ?? {}) as {
    content?: string;
    features?: string;
    includes?: string;
  };
  // ✅ FIX: Hydration - Chỉ process content sau khi mount (SSR + hydrate đầu tiên = rỗng)
  const mounted = useMounted();
  const processedContent = useMemo(
    () => (mounted && descriptionRaw ? prepareTableHTML(descriptionRaw) : null),
    [mounted, descriptionRaw],
  );
  const features = useMemo<FeatureGroup[]>(() => {
    if (!mounted || !featuresRaw) return [];
    try {
      return [{ id: 1, title: "Features", content: JSON.parse(featuresRaw) }];
    } catch {
      return [];
    }
  }, [mounted, featuresRaw]);

  // ✅ FIX: Hydration - Memoize allContent để tránh tính toán lại không cần thiết
  const allContent = useMemo(() => 
    features.flatMap((feature) => feature.content || []),
    [features]
  );
  const half = Math.ceil(allContent.length / 2);
  const columns = useMemo(() => [
    allContent.slice(0, half), 
    allContent.slice(half)
  ], [allContent, half]);

  return (
    <div className="mb-12 md:mb-14 xl:mb-16">
      <TabGroup as="div">
        <TabList as="ul" className="tab-ul justify-center">
          {processedContent && (
            <Tab
              key="description"
              as="li"
              className={({ selected }) =>
                selected
                  ? "tab-li-selected focus-visible:outline-0 focus-visible:outline-transparent"
                  : "tab-li focus-visible:outline-0 focus-visible:outline-transparent"
              }
            >
              Description
            </Tab>
          )}
          {includes && (
            <Tab
              key="includes"
              as="li"
              className={({ selected }) =>
                selected
                  ? "tab-li-selected focus-visible:outline-0 focus-visible:outline-transparent"
                  : "tab-li focus-visible:outline-0 focus-visible:outline-transparent"
              }
            >
              {includes ? "Includes" : ""}
            </Tab>
          )}
          {featuresRaw && (
            <Tab
              key="features"
              as="li"
              className={({ selected }) =>
                selected
                  ? "tab-li-selected focus-visible:outline-0 focus-visible:outline-transparent"
                  : "tab-li focus-visible:outline-0 focus-visible:outline-transparent"
              }
            >
              {featuresRaw ? "Features" : ""}
            </Tab>
          )}
        </TabList>
        <TabPanels className="md:px-20">
          {processedContent && (
            <TabPanel key="description">
              <div
                className="product-detail text-body text-sm leading-6"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(processedContent) }}
                suppressHydrationWarning
              />
            </TabPanel>
          )}
          {includes && (
            <TabPanel key="includes">
              <p
                className="text-body text-sm lg:text-sm leading-6 lg:leading-8"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(includes) }}
                suppressHydrationWarning
              ></p>
            </TabPanel>
          )}
          {features && features.length > 0 && allContent.length > 0 && (
            <TabPanel key="features">
              <motion.div
                key={JSON.stringify(allContent)} // Đổi key mỗi khi content thay đổi
                initial={false} // ✅ FIX: Hydration - Disable initial animation để match server
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="grid grid-cols-2 gap-4">
                  {columns.map((column, colIndex) => (
                    <ul key={colIndex} className="list-disc">
                      {column.map((content: string, index: number) => (
                        <li key={index}>{content}</li>
                      ))}
                    </ul>
                  ))}
                </div>
              </motion.div>
            </TabPanel>
          )}

          {/* <TabPanel>
                        {features ? (
                            features.map((item: any) => (
                                <ul className="">
                                    {item.content.map((content: any) => (
                                        <li>{content.featuredValue}</li>
                                    ))}
                                </ul>
                            ))
                        ) : (
                            <p className="text-body text-sm lg:text-sm leading-6 lg:leading-8"
                                dangerouslySetInnerHTML={{ __html: sanitizeHtml(includes) }}
                            ></p>
                        )}

                    </TabPanel> */}
        </TabPanels>
      </TabGroup>
    </div>
  );
}
