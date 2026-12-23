import { motion } from "framer-motion";
import { fadeInTop } from "@utils/motion/fade-in-top";
import Link from "@components/ui/link";
import { useWindowSize } from "@utils/use-window-size";
import { useSsrCompatible } from "@utils/use-ssr-compatible";
import {
  useOrdersQuery,
  type OrdersResponse,
  type OrderSummary,
} from "@framework/order/get-all-orders";
import { number_format } from "src/helpers/my-helper";
import { FaEye } from "react-icons/fa";

const OrdersTable: React.FC = () => {
  const { width } = useSsrCompatible(useWindowSize(), { width: 0, height: 0 });
  const { data, isLoading, isFetching, isError } = useOrdersQuery();
  const orders =
    ((data as OrdersResponse | undefined)?.orders ?? []) as OrderSummary[];
  const showSkeleton = (!orders.length && isLoading) || (!orders.length && isFetching);

  return (
    <>
      <h2 className="mb-6 text-lg font-bold md:text-xl xl:text-2xl text-heading xl:mb-8">
        Orders
      </h2>
      <motion.div
        layout
        initial="from"
        animate="to"
        exit="from"
        //@ts-expect-error: fadeInTop trả string thường, framer-motion đòi literal union của Variants
        variants={fadeInTop(0.35)}
        className="w-full flex flex-col"
      >
        {showSkeleton ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-16 w-full animate-pulse rounded-md bg-gray-100"
              />
            ))}
          </div>
        ) : isError ? (
          // Load lỗi ≠ chưa có đơn — nói rõ để user không tưởng đơn vừa đặt bị mất.
          <p className="text-sm text-red-500">
            We couldn&apos;t load your orders. Your order may still have been
            placed — please refresh the page or contact us before re-ordering.
          </p>
        ) : !orders.length ? (
          <p className="text-sm text-body">
            You have no orders yet. If you just placed an order and don&apos;t
            see it here, please refresh the page or contact us.
          </p>
        ) : width >= 1025 ? (
          <table>
            <thead className="text-sm lg:text-base">
              <tr>
                <th className="p-4 font-semibold bg-gray-100 text-heading ltr:text-left rtl:text-right ltr:first:rounded-tl-md rtl:first:rounded-tr-md">
                  Order
                </th>
                <th className="p-4 font-semibold bg-gray-100 text-heading ltr:text-left rtl:text-right lg:text-center">
                  Date
                </th>
                <th className="p-4 font-semibold bg-gray-100 text-heading ltr:text-left rtl:text-right lg:text-center">
                  Status
                </th>
                <th className="p-4 font-semibold bg-gray-100 text-heading ltr:text-left rtl:text-right lg:text-center">
                  Memo
                </th>
                <th className="p-4 font-semibold bg-gray-100 text-heading ltr:text-left rtl:text-right lg:text-center">
                  Total
                </th>
                <th className="p-4 font-semibold bg-gray-100 text-heading ltr:text-left rtl:text-right ltr:lg:text-right rtl:lg:text-left ltr:last:rounded-tr-md rtl:last:rounded-tl-md">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="text-sm lg:text-base">
              {orders.map((order) => (
                <tr className="border-b border-gray-300 last:border-b-0" key={order.id}>
                  <td className="px-4 py-5 ltr:text-left rtl:text-right">
                    <Link
                      href={`/my-account/orders/${order.id}`}
                      className="underline hover:no-underline text-body"
                    >
                      {order.order_code}
                    </Link>
                  </td>
                  <td className="px-4 py-5 ltr:text-left rtl:text-right lg:text-center text-heading">
                    {order.created_at}
                  </td>
                  <td className="px-4 py-5 ltr:text-left rtl:text-right lg:text-center text-heading">
                    <span
                      className={`${order.publish.className} inline-block px-2 rounded-md shadow-vendorCard text-sm font-semibold`}
                    >
                      {order.publish.name}
                    </span>
                  </td>
                  <td className="px-4 py-5 ltr:text-left rtl:text-right lg:text-center text-heading">
                    {order.memo}
                  </td>
                  <td className="px-4 py-5 ltr:text-left rtl:text-right lg:text-center text-heading">
                    {number_format(order.grand_total)}
                  </td>
                  <td className="px-4 py-5 ltr:text-right rtl:text-left text-heading">
                    <Link
                      href={`/my-account/orders/${order.id}`}
                      className="text-sm leading-4 bg-heading text-white px-4 py-2.5 inline-block rounded-md hover:text-white hover:bg-gray-600"
                    >
                      <FaEye />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="w-full space-y-4">
            {orders.map((order) => (
              <ul
                className="flex flex-col px-4 pt-5 pb-6 space-y-5 text-sm font-semibold border border-gray-300 rounded-md text-heading"
                key={order.id}
              >
                <li className="flex items-center justify-between">
                  Order
                  <span className="font-normal">
                    <Link
                      href={`/my-account/orders/${order.id}`}
                      className="underline hover:no-underline text-body"
                    >
                      {order.order_code}
                    </Link>
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  Date
                  <span className="font-normal">{order.created_at}</span>
                </li>
                <li className="flex items-center justify-between">
                  Status
                  <span className="font-normal">{order.publish.name}</span>
                </li>
                <li className="flex items-center justify-between">
                  Total
                  <span className="font-normal">{number_format(order.grand_total)}</span>
                </li>
                <li className="flex items-center justify-between">
                  Note
                  <span className="font-normal">{order.memo}</span>
                </li>
                <li className="flex items-center justify-between">
                  Actions
                  <span className="font-normal">
                    <Link
                      href={`/my-account/orders/${order.id}`}
                      className="text-sm leading-4 bg-heading text-white px-4 py-2.5 inline-block rounded-md hover:text-white hover:bg-gray-600"
                    >
                      View
                    </Link>
                  </span>
                </li>
              </ul>
            ))}
          </div>
        )}
      </motion.div>
    </>
  );
};

export default OrdersTable;
