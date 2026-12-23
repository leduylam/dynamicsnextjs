import { useMemo, useState } from "react";
import { useMounted } from "@utils/use-mounted";
import { Collapse } from "@components/common/accordion";

interface Props {
  /** Product — `spec` đọc động (string JSON / mảng / object), nên không ép kiểu cứng. */
  data?: object | null;
}

const normalizeSpec = (specValue: unknown): unknown[] => {
  if (!specValue) {
    return [];
  }

  if (Array.isArray(specValue)) {
    return specValue;
  }

  if (typeof specValue === "object") {
    return Object.values(specValue as Record<string, unknown>);
  }

  if (typeof specValue === "string") {
    const trimmed = specValue.trim();
    if (!trimmed) {
      return [];
    }

    const firstChar = trimmed[0];
    if (firstChar === "{" || firstChar === "[") {
      try {
        const parsed = JSON.parse(trimmed);
        return normalizeSpec(parsed);
      } catch {
        // fall through to treat the value as plain text below
      }
    }

    return trimmed
      .split(/\r?\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
  }

  return [];
};

const ProductMetaReview: React.FC<Props> = ({ data }) => {
  // ✅ FIX: Hydration - Initialize với empty array để đảm bảo server và client giống nhau
  const [expanded, setExpanded] = useState<number>(0);

  // ✅ FIX: Hydration - Chỉ process sau khi mount (SSR + hydrate đầu tiên = rỗng)
  const mounted = useMounted();
  const metas = useMemo(
    () =>
      mounted
        ? [{ id: 1, title: "SPECS", content: normalizeSpec((data as { spec?: unknown } | null | undefined)?.spec) }]
        : [],
    [mounted, data],
  );

  const renderContent = (content: unknown[]) => {
    if (!content || content.length === 0) {
      return <p className="text-sm text-gray-500">No specifications available.</p>;
    }

    return (
      <ul className="list-disc ml-6">
        {content.map((item, index) => {
          if (item === null || item === undefined) {
            return null;
          }

          if (typeof item === "string") {
            return <li key={index}>{item}</li>;
          }

          if (typeof item === "object") {
            const value = Object.prototype.hasOwnProperty.call(item, "spectValue")
              ? String((item as { spectValue: unknown }).spectValue)
              : Object.values(item).join(" ");
            return <li key={index}>{value}</li>;
          }

          return <li key={index}>{String(item)}</li>;
        })}
      </ul>
    );
  };

  return (
    <>
      {metas.map((item, index) => (
        <Collapse
          i={index}
          key={item.title}
          title={item.title}
          translatorNS="review"
          content={renderContent(item.content)}
          expanded={expanded}
          setExpanded={setExpanded}
          variant="transparent"
        />
      ))}
    </>
  );
};

export default ProductMetaReview;
