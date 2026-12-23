import Link from "./link";
import type { CategoryNode } from "@framework/types";

type ListMenuProps = {
  data: CategoryNode;
  // Giữ cùng chữ ký các nơi gọi (header-menu): chỉ cần `data`, phần còn lại không dùng.
  dept?: number;
  hasSubMenu?: boolean;
  menuName?: string;
  menuIndex?: number;
};

const ListMenu = ({ data }: ListMenuProps) => {
  return (
    <li className="group relative">
      <Link
        href={"/categories/" + data.slug}
        className="flex items-center py-2 ltr:pl-5 rtl:pr-5 ltr:xl:pl-7 rtl:xl:pr-7 ltr:pr-3 rtl:pl-3 ltr:xl:pr-3.5 rtl:xl:pl-3.5 hover:text-heading hover:bg-gray-300"
      >
        {data.name}
      </Link>
    </li>
  );
};

export default ListMenu;
