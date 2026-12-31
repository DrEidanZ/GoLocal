import { useState } from "react";

import { Package, Trash2 } from "lucide-react";

import { ORDER_STATUSES } from "../../lib/orders";
import { formatPrice } from "../../lib/places";
import { EmptyState, Page } from "../ui/Page";
import PlaceLogo from "../ui/PlaceLogo";

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
};

function OrderCard({ order, isRemoving, onRemove }) {
  const step = ORDER_STATUSES.indexOf(order.status);
  const isDelivered = order.status === "Delivered";

  return (
    <article
      className={`animate-rise rounded-3xl bg-white p-4 shadow-sm transition-opacity dark:bg-gray-900 ${
        isRemoving ? "opacity-50" : ""
      }`}
    >
      <div className="flex items-center gap-3">
        <PlaceLogo place={order} />

        <div className="min-w-0 flex-1">
          <h2 className="truncate font-bold text-gray-900 dark:text-white">
            {order.name}
          </h2>
          <p className="truncate text-xs text-gray-500 dark:text-gray-400">
            {formatDate(order.createdAt)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onRemove(order.id)}
          disabled={isRemoving}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/15"
          aria-label={`Remove order from ${order.name}`}
        >
          <Trash2 size={17} />
        </button>
      </div>

      <div className="mt-4">
        <p
          className={`text-sm font-bold ${
            isDelivered
              ? "text-green-600 dark:text-green-400"
              : "text-blue-600 dark:text-blue-400"
          }`}
        >
          {order.status}
        </p>
        <div className="mt-2 flex gap-1.5" aria-hidden="true">
          {ORDER_STATUSES.map((name, index) => (
            <span
              key={name}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${
                index > step
                  ? "bg-gray-200 dark:bg-gray-700"
                  : isDelivered
                    ? "bg-green-500"
                    : "bg-blue-600"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between border-t border-gray-100 pt-3 dark:border-gray-800">
        <p className="text-sm text-gray-600 dark:text-gray-300">
          {order.quantity} × {order.item}
          <span className="block text-xs text-gray-500 dark:text-gray-400">
            Includes {formatPrice(order.deliveryFee)} delivery
          </span>
        </p>
        <p className="text-lg font-extrabold tabular-nums text-gray-900 dark:text-white">
          {formatPrice(order.total)}
        </p>
      </div>
    </article>
  );
}

function Orders({ orders, onRemove, onExplore }) {
  const [removingId, setRemovingId] = useState(null);

  const handleRemove = async (orderId) => {
    setRemovingId(orderId);
    await onRemove(orderId);
    setRemovingId(null);
  };

  return (
    <Page title="Your orders" subtitle="Track deliveries and past orders">
      {orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders yet"
          text="Find somewhere to eat and your order will show up here."
          onExplore={onExplore}
        />
      ) : (
        orders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            isRemoving={removingId === order.id}
            onRemove={handleRemove}
          />
        ))
      )}
    </Page>
  );
}

export default Orders;
