import Link from "@components/ui/link";
import type { Item } from "@contexts/cart/cart.utils";
import { useTranslation } from "next-i18next";
import Image from "next/image";
import { motion } from "framer-motion";
import { fadeInOut } from "@utils/motion/fade-in-out";
import { IoIosCloseCircle } from "react-icons/io";
import Counter from "@components/common/counter";
import { ROUTES } from "@utils/routes";
import { generateCartItemName } from "@utils/generate-cart-item-name";
import { useCartMutation } from "@framework/carts/use-cart";
import { number_format } from "src/helpers/my-helper";
import { useClearItemFromCart } from "@framework/carts/get-delete-cart";
import { useRemoveItemFromCart } from "@framework/carts/get-remove-cart";
import { getEffectiveCartPrice } from "@framework/carts/get-all-cart";

type CartItemProps = {
  item: Item;
};
const CartItem: React.FC<CartItemProps> = ({ item }) => {
  const { t } = useTranslation("common");
  const { mutate: updateCart } = useCartMutation();
  const { mutate: clearItemFromCart } = useClearItemFromCart();
  const { mutate: removeItemFromCart } = useRemoveItemFromCart();
  const unitPrice = getEffectiveCartPrice(item);
  const totalPrice = unitPrice * (item.quantity || 0);
  const motionProps = {
    layout: true as const,
    initial: "from" as const,
    animate: "to" as const,
    exit: "from" as const,
    variants: fadeInOut(0.25),
    className:
      "group w-full h-auto flex justify-start items-center bg-white py-4 md:py-7 border-b border-gray-100 relative last:border-b-0",
    title: item?.name,
  };
  return (
    <motion.div {...motionProps}>
      <div className="relative flex flex-shrink-0 w-24 h-24 overflow-hidden bg-gray-200 rounded-md cursor-pointer md:w-28 md:h-28 ltr:mr-4 rtl:ml-4">
        <Image
          src={`${item?.image}` || "/assets/placeholder/cart-item.svg"}
          width={112}
          height={112}
          loading="eager"
          alt={item.name || "Product Image"}
          className="object-cover bg-gray-300"
        />
        <div
          className="absolute top-0 flex items-center justify-center w-full h-full transition duration-200 ease-in-out bg-black ltr:left-0 rtl:right-0 bg-opacity-30 md:bg-opacity-0 md:group-hover:bg-opacity-30"
          onClick={() => clearItemFromCart(item.id)}
          role="button"
        >
          <IoIosCloseCircle className="relative text-2xl text-white transition duration-300 ease-in-out transform md:scale-0 md:opacity-0 md:group-hover:scale-100 md:group-hover:opacity-100" />
        </div>
      </div>

      <div className="flex flex-col w-full overflow-hidden">
        <Link
          href={`${ROUTES.PRODUCT}/${item?.slug}`}
          className="truncate text-sm text-heading mb-1.5 -mt-1"
        >
          {generateCartItemName(item.name, item.attributes)}
        </Link>
        <span className="text-sm">{item.sku}</span>
        <span className="text-sm text-gray-400 mb-2.5">
          {t("text-unit-price")}: {number_format(unitPrice)}
        </span>

        <div className="flex items-end justify-between">
          <Counter
            quantity={item.quantity ?? 0}
            onIncrement={() => updateCart({ item, quantity: 1 })}
            onDecrement={() => {
              const current = item.quantity || 0;
              if (current > 1) {
                // PATCH số lượng MỚI (absolute) = current - 1
                removeItemFromCart({ id: item.id, quantity: current - 1 });
              } else {
                // Số lượng về 0 → xoá hẳn item
                clearItemFromCart(item.id);
              }
            }}
            variant="dark"
          />
          <span className="text-sm font-semibold leading-5 md:text-base text-heading">
            {number_format(totalPrice || 0)}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default CartItem;
