import React, { useState, useMemo } from "react";
import {
  ClipboardList,
  CalendarDays,
  Clock,
  CheckCircle2,
  ChefHat,
  XCircle,
  Trash2,
  Users,
  Mail,
  Phone,
  MapPin,
  Utensils,
  ShoppingBag,
  FileText,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useToast } from "../../context/ToastContext";
import "./OrdersReservationsManager.css";

const ORDER_STATUS_META = {
  pending: {
    label: "Pending",
    className: "status-pending",
  },
  preparing: {
    label: "Preparing",
    className: "status-preparing",
  },
  completed: {
    label: "Completed",
    className: "status-completed",
  },
  cancelled: {
    label: "Cancelled",
    className: "status-cancelled",
  },
};

const RESERVATION_STATUS_META = {
  pending: {
    label: "Pending",
    className: "status-pending",
  },
  confirmed: {
    label: "Confirmed",
    className: "status-confirmed",
  },
  completed: {
    label: "Completed",
    className: "status-completed",
  },
  cancelled: {
    label: "Cancelled",
    className: "status-cancelled",
  },
};

export default function OrdersReservationsManager({
  orders,
  reservations,
  onRefresh,
}) {
  const { showToast } = useToast();

  const [section, setSection] = useState("orders");
  const [orderFilter, setOrderFilter] = useState("active");
  const [resFilter, setResFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);

  const activeOrderCount = useMemo(
    () =>
      orders.filter(
        (o) => o.status === "pending" || o.status === "preparing"
      ).length,
    [orders]
  );

  const pendingResCount = useMemo(
    () => reservations.filter((r) => r.status === "pending").length,
    [reservations]
  );

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (orderFilter === "active") {
        return order.status === "pending" || order.status === "preparing";
      }

      if (orderFilter === "all") return true;

      return order.status === orderFilter;
    });
  }, [orders, orderFilter]);

  const filteredReservations = useMemo(() => {
    return reservations.filter((res) => {
      if (resFilter === "all") return true;
      return res.status === resFilter;
    });
  }, [reservations, resFilter]);

  const handleUpdateOrderStatus = async (order, nextStatus) => {
    if (!supabase || busyId) return;

    setBusyId(order.id);
    const ticketNumber = order.ticket_number || order.order_number;

    try {
      const { data, error } = await supabase.rpc(
        "update_order_status_and_sync_inventory",
        {
          p_order_id: order.id,
          p_new_status: nextStatus,
        }
      );

      if (error) throw error;

      const affected = Number(data?.ingredients_affected || 0);
      const unlinked = Array.isArray(data?.unlinked_items)
        ? data.unlinked_items
        : [];

      let toastMessage = `Status changed to ${
        ORDER_STATUS_META[nextStatus]?.label || nextStatus
      }.`;

      if (nextStatus === "completed") {
        if (affected > 0 && unlinked.length === 0) {
          toastMessage = `Completed and deducted ${affected} ${
            affected === 1 ? "ingredient" : "ingredients"
          } from inventory.`;
        } else if (affected > 0 && unlinked.length > 0) {
          toastMessage = `Deducted ${affected} ingredient(s). No recipe linked for: ${unlinked.join(", ")}.`;
        } else {
          toastMessage = `Completed, but no ingredients were deducted because ${
            unlinked.length > 0 ? unlinked.join(", ") : "these items"
          } have no recipe linked in Menu & Recipes.`;
        }
      } else if (order.inventory_deducted && affected > 0) {
        toastMessage = `Status changed to ${
          ORDER_STATUS_META[nextStatus]?.label || nextStatus
        } and restored ${affected} deducted ingredient(s) to inventory.`;
      }

      showToast({
        title: `Ticket #${ticketNumber} Updated`,
        message: toastMessage,
        type: nextStatus === "completed" && affected === 0 ? "info" : "success",
        duration: 4000,
      });

      await onRefresh();
    } catch (err) {
      showToast({
        title: "Order Update Failed",
        message: err.message,
        type: "error",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteOrder = async (order) => {
    if (!supabase || busyId) return;

    setBusyId(order.id);
    const ticketNumber = order.ticket_number || order.order_number;

    try {
      const { error } = await supabase
        .from("orders")
        .delete()
        .eq("id", order.id);

      if (error) throw error;

      showToast({
        title: "Order Removed",
        message: `Ticket #${ticketNumber} has been deleted.`,
        type: "info",
        duration: 2600,
      });

      await onRefresh();
    } catch (err) {
      showToast({
        title: "Delete Failed",
        message: err.message,
        type: "error",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateReservationStatus = async (res, nextStatus) => {
    if (!supabase || busyId) return;

    setBusyId(res.id);

    try {
      const { error } = await supabase
        .from("reservations")
        .update({ status: nextStatus })
        .eq("id", res.id);

      if (error) throw error;

      showToast({
        title: "Reservation Updated",
        message: `${res.full_name}’s booking is now ${
          RESERVATION_STATUS_META[nextStatus]?.label || nextStatus
        }.`,
        type: "success",
        duration: 2800,
      });

      await onRefresh();
    } catch (err) {
      showToast({
        title: "Reservation Update Failed",
        message: err.message,
        type: "error",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteReservation = async (res) => {
    if (!supabase || busyId) return;

    setBusyId(res.id);

    try {
      const { error } = await supabase
        .from("reservations")
        .delete()
        .eq("id", res.id);

      if (error) throw error;

      showToast({
        title: "Reservation Deleted",
        message: `Removed booking for ${res.full_name}.`,
        type: "info",
        duration: 2600,
      });

      await onRefresh();
    } catch (err) {
      showToast({
        title: "Delete Failed",
        message: err.message,
        type: "error",
      });
    } finally {
      setBusyId(null);
    }
  };

  const formatTimestamp = (isoString) => {
    if (!isoString) return "";

    const d = new Date(isoString);

    return d.toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="orders-reservations-manager space-y-6">
      {/* SECTION SWITCHER */}
      <div className="orders-section-switcher flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSection("orders")}
            className={`admin-section-tab inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
              section === "orders" ? "active" : ""
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            <span>Live Barista Orders</span>

            {activeOrderCount > 0 && (
              <span className="tabular-prices rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-bold text-[#2B1608]">
                {activeOrderCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSection("reservations")}
            className={`admin-section-tab inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
              section === "reservations" ? "active" : ""
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            <span>Table Reservations</span>

            {pendingResCount > 0 && (
              <span className="tabular-prices rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-bold text-[#2B1608]">
                {pendingResCount}
              </span>
            )}
          </button>
        </div>

        <p className="text-xs font-medium text-[#7A5036]">
          {section === "orders"
            ? `${orders.length} total recorded tickets`
            : `${reservations.length} total table requests`}
        </p>
      </div>

      {/* LIVE BARISTA ORDERS */}
      {section === "orders" && (
        <div className="space-y-5">
          <div className="orders-filter-panel flex flex-wrap items-center gap-2 rounded-2xl p-3">
            {[
              { id: "active", label: `Active Queue (${activeOrderCount})` },
              { id: "pending", label: "Pending" },
              { id: "preparing", label: "Preparing" },
              { id: "completed", label: "Completed" },
              { id: "cancelled", label: "Cancelled" },
              { id: "all", label: `All (${orders.length})` },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setOrderFilter(pill.id)}
                className={`admin-filter-pill ${
                  orderFilter === pill.id ? "active" : ""
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <div className="orders-empty-state rounded-2xl p-12 text-center">
              <ClipboardList className="mx-auto mb-4 h-10 w-10 text-[#597899]" />

              <p className="font-editorial text-2xl font-semibold text-[#2B1608]">
                No orders in this view
              </p>

              <p className="mt-1.5 text-sm text-[#7A5036]">
                Customer orders placed from the public Menu Cart appear here and
                automatically deduct linked recipe ingredients once completed.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredOrders.map((order) => {
                const statusMeta =
                  ORDER_STATUS_META[order.status] ||
                  ORDER_STATUS_META.pending;

                const lineItems = order.order_items || [];
                const isBusy = busyId === order.id;
                const ticketNumber = order.ticket_number || order.order_number;

                return (
                  <article
                    key={order.id}
                    className="order-ticket-card flex flex-col justify-between rounded-2xl p-6 shadow-sm"
                  >
                    <div>
                      {/* TICKET HEADER */}
                      <div className="flex items-start justify-between gap-3 border-b border-[#D0D5DA]/70 pb-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-editorial tabular-prices text-2xl font-bold text-[#0F5278]">
                              Ticket #{ticketNumber}
                            </span>

                            <span className="inline-flex items-center gap-1 rounded-full border border-[#D0D5DA] bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#2B1608]">
                              {order.order_type === "Takeout" ? (
                                <ShoppingBag className="h-3 w-3 text-[#0F5278]" />
                              ) : (
                                <Utensils className="h-3 w-3 text-[#0F5278]" />
                              )}
                              {order.order_type}
                            </span>
                          </div>

                          <h3 className="mt-1 text-base font-bold text-[#2B1608]">
                            {order.customer_name}
                          </h3>

                          <p className="mt-0.5 flex items-center gap-1 text-xs text-[#7A5036]">
                            <Clock className="h-3 w-3" />
                            {formatTimestamp(order.created_at)}
                          </p>
                        </div>

                        <span className={`status-badge ${statusMeta.className}`}>
                          {statusMeta.label}
                        </span>
                      </div>

                      {/* ORDER ITEMS */}
                      <ul className="order-items-list mt-4 divide-y divide-[#D0D5DA]/70 rounded-xl px-3.5">
                        {lineItems.map((line) => (
                          <li
                            key={line.id}
                            className="flex items-center justify-between gap-3 py-2.5 text-xs"
                          >
                            <span className="font-semibold text-[#2B1608]">
                              <span className="tabular-prices mr-1.5 text-[#0F5278]">
                                {line.quantity}×
                              </span>
                              {line.item_name}
                            </span>

                            <span className="tabular-prices font-semibold text-[#7A5036]">
                              ₱
                              {(
                                Number(line.unit_price) *
                                Number(line.quantity)
                              ).toFixed(2)}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {/* PREPARATION NOTES */}
                      {order.notes && (
                        <div className="order-note mt-3 flex items-start gap-2 rounded-xl p-3 text-xs">
                          <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F5278]" />
                          <span className="text-[#2B1608]">
                            {order.notes}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* ORDER FOOTER */}
                    <div className="mt-5 border-t border-[#D0D5DA]/70 pt-4">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#7A5036]">
                          Ticket Total
                        </span>

                        <span className="font-editorial tabular-prices text-xl font-bold text-[#2B1608]">
                          ₱{Number(order.total_amount).toFixed(2)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {order.status === "pending" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleUpdateOrderStatus(order, "preparing")
                            }
                            className="admin-primary-action inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
                          >
                            <ChefHat className="h-3.5 w-3.5" />
                            Start Preparing
                          </button>
                        )}

                        {order.status === "preparing" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleUpdateOrderStatus(order, "completed")
                            }
                            className="admin-complete-action inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Completed
                          </button>
                        )}

                        {(order.status === "pending" ||
                          order.status === "preparing") && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleUpdateOrderStatus(order, "cancelled")
                            }
                            className="admin-cancel-action inline-flex items-center justify-center gap-1 rounded-full px-3 py-2 text-xs font-semibold disabled:opacity-50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                        )}

                        {(order.status === "completed" ||
                          order.status === "cancelled") && (
                          <div className="flex w-full items-center justify-between gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleUpdateOrderStatus(order, "pending")
                              }
                              className="admin-reopen-action rounded-full px-3.5 py-1.5 text-xs font-semibold disabled:opacity-50"
                            >
                              Reopen Ticket
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDeleteOrder(order)}
                              aria-label={`Delete ticket #${ticketNumber}`}
                              className="admin-delete-action rounded-lg p-1.5"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TABLE RESERVATIONS */}
      {section === "reservations" && (
        <div className="space-y-5">
          <div className="reservations-filter-panel flex flex-wrap items-center gap-2 rounded-2xl p-3">
            {[
              { id: "all", label: `All (${reservations.length})` },
              { id: "pending", label: `Pending (${pendingResCount})` },
              { id: "confirmed", label: "Confirmed" },
              { id: "completed", label: "Completed" },
              { id: "cancelled", label: "Cancelled" },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setResFilter(pill.id)}
                className={`admin-filter-pill ${
                  resFilter === pill.id ? "active reservation-active" : ""
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {filteredReservations.length === 0 ? (
            <div className="reservations-empty-state rounded-2xl p-12 text-center">
              <CalendarDays className="mx-auto mb-4 h-10 w-10 text-[#A36A42]" />

              <p className="font-editorial text-2xl font-semibold text-[#2B1608]">
                No table reservations found
              </p>

              <p className="mt-1.5 text-sm text-[#7A5036]">
                Guest table bookings submitted on the Reservations page will
                appear here for confirmation.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReservations.map((res) => {
                const statusMeta =
                  RESERVATION_STATUS_META[res.status] ||
                  RESERVATION_STATUS_META.pending;

                const isBusy = busyId === res.id;

                return (
                  <article
                    key={res.id}
                    className="reservation-card flex flex-col justify-between gap-4 rounded-2xl p-6 shadow-sm lg:flex-row lg:items-center"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-editorial text-2xl font-semibold text-[#2B1608]">
                          {res.full_name}
                        </h3>

                        <span className={`status-badge ${statusMeta.className}`}>
                          {statusMeta.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#2B1608]">
                        <span className="tabular-prices inline-flex items-center gap-1.5 font-semibold">
                          <CalendarDays className="h-3.5 w-3.5 text-[#A36A42]" />
                          {res.date} at {res.time_slot}
                        </span>

                        <span className="tabular-prices inline-flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-[#A36A42]" />
                          {res.party_size}{" "}
                          {Number(res.party_size) === 1 ? "Guest" : "Guests"}
                        </span>

                        {res.seating_preference &&
                          res.seating_preference !== "Any Available" && (
                            <span className="inline-flex items-center gap-1.5 text-[#7A5036]">
                              <MapPin className="h-3.5 w-3.5 text-[#A36A42]" />
                              {res.seating_preference}
                            </span>
                          )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#7A5036]">
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5" />
                          {res.email}
                        </span>

                        <span className="tabular-prices inline-flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5" />
                          {res.phone}
                        </span>
                      </div>

                      {res.notes && (
                        <p className="reservation-note rounded-xl px-3 py-2 text-xs text-[#2B1608]">
                          <strong>Guest Note:</strong> {res.notes}
                        </p>
                      )}
                    </div>

                    {/* RESERVATION ACTIONS */}
                    <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                      {res.status !== "confirmed" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleUpdateReservationStatus(res, "confirmed")
                          }
                          className="admin-confirm-action inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Confirm
                        </button>
                      )}

                      {res.status === "confirmed" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleUpdateReservationStatus(res, "completed")
                          }
                          className="admin-complete-action inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Seated / Complete
                        </button>
                      )}

                      {res.status !== "cancelled" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleUpdateReservationStatus(res, "cancelled")
                          }
                          className="admin-cancel-action inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDeleteReservation(res)}
                        aria-label={`Delete reservation for ${res.full_name}`}
                        className="admin-delete-action rounded-lg p-2 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}