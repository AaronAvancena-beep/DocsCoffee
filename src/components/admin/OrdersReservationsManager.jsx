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

const ORDER_STATUS_META = {
  pending: {
    label: "Pending",
    badgeClass: "bg-[#A8CBE0]/85 text-[#2B1608]",
  },
  preparing: {
    label: "Preparing",
    badgeClass: "bg-[#0F5278] text-[#FFFFFF]",
  },
  completed: {
    label: "Completed",
    badgeClass: "border border-[#D0D5DA] bg-[#F5F6F7] text-[#426680]",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "border border-[#7A5036]/40 bg-[#E2E4E6] text-[#7A5036]",
  },
};

const RESERVATION_STATUS_META = {
  pending: {
    label: "Pending",
    badgeClass: "bg-[#A8CBE0]/85 text-[#2B1608]",
  },
  confirmed: {
    label: "Confirmed",
    badgeClass: "bg-[#0F5278] text-[#FFFFFF]",
  },
  completed: {
    label: "Completed",
    badgeClass: "border border-[#D0D5DA] bg-[#F5F6F7] text-[#426680]",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "border border-[#7A5036]/40 bg-[#E2E4E6] text-[#7A5036]",
  },
};

export default function OrdersReservationsManager({
  orders,
  reservations,
  onRefresh,
}) {
  const { showToast } = useToast();
  const [section, setSection] = useState("orders"); // 'orders' | 'reservations'
  const [orderFilter, setOrderFilter] = useState("active"); // 'active' | 'pending' | 'preparing' | 'completed' | 'cancelled' | 'all'
  const [resFilter, setResFilter] = useState("all"); // 'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled'
  const [busyId, setBusyId] = useState(null);

  const activeOrderCount = useMemo(
    () =>
      orders.filter((o) => o.status === "pending" || o.status === "preparing")
        .length,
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

  // Update Order Status
  const handleUpdateOrderStatus = async (order, nextStatus) => {
    if (!supabase || busyId) return;
    setBusyId(order.id);
    try {
      const { error } = await supabase
        .from("orders")
        .update({ status: nextStatus })
        .eq("id", order.id);

      if (error) throw error;

      showToast({
        title: `Order #${order.order_number} Updated`,
        message: `Status changed to ${ORDER_STATUS_META[nextStatus]?.label || nextStatus}.`,
        type: "success",
        duration: 2800,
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

  // Delete Order Record
  const handleDeleteOrder = async (order) => {
    if (!supabase || busyId) return;
    setBusyId(order.id);
    try {
      const { error } = await supabase
        .from("orders")
        .delete()
        .eq("id", order.id);

      if (error) throw error;

      showToast({
        title: "Order Removed",
        message: `Ticket #${order.order_number} has been deleted.`,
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

  // Update Reservation Status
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

  // Delete Reservation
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
    <div className="space-y-6">
      {/* Top Sub-Section Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-4 shadow-2xs sm:p-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSection("orders")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
              section === "orders"
                ? "bg-[#0F5278] text-[#FFFFFF]"
                : "border border-[#D0D5DA] bg-[#F5F6F7] text-[#2B1608] hover:border-[#426680]"
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            <span>Live Barista Orders</span>
            {activeOrderCount > 0 && (
              <span className="tabular-prices rounded-full bg-[#A8CBE0] px-2 py-0.5 text-[11px] font-bold text-[#2B1608]">
                {activeOrderCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSection("reservations")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
              section === "reservations"
                ? "bg-[#0F5278] text-[#FFFFFF]"
                : "border border-[#D0D5DA] bg-[#F5F6F7] text-[#2B1608] hover:border-[#426680]"
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            <span>Table Reservations</span>
            {pendingResCount > 0 && (
              <span className="tabular-prices rounded-full bg-[#A8CBE0] px-2 py-0.5 text-[11px] font-bold text-[#2B1608]">
                {pendingResCount}
              </span>
            )}
          </button>
        </div>

        <p className="text-xs text-[#7A5036]">
          {section === "orders"
            ? `${orders.length} total recorded tickets`
            : `${reservations.length} total table requests`}
        </p>
      </div>

      {/* =====================================================================
          SUB-VIEW A: LIVE BARISTA ORDERS QUEUE
      ====================================================================== */}
      {section === "orders" && (
        <div className="space-y-5">
          {/* Status Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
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
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  orderFilter === pill.id
                    ? "bg-[#0F5278] text-[#FFFFFF]"
                    : "border border-[#D0D5DA] bg-[#FFFFFF] text-[#2B1608] hover:border-[#426680]"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-12 text-center">
              <p className="font-editorial text-2xl font-semibold text-[#2B1608]">
                No orders in this view
              </p>
              <p className="mt-1.5 text-sm text-[#7A5036]">
                Customer orders placed from the public Menu Cart appear here immediately with inventory already deducted.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredOrders.map((order) => {
                const statusMeta =
                  ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
                const lineItems = order.order_items || [];
                const isBusy = busyId === order.id;

                return (
                  <article
                    key={order.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-2xs"
                  >
                    <div>
                      {/* Ticket Header */}
                      <div className="flex items-start justify-between gap-3 border-b border-[#D0D5DA] pb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-editorial tabular-prices text-2xl font-bold text-[#0F5278]">
                              #{order.order_number}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#D0D5DA] bg-[#F5F6F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#2B1608]">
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

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>

                      {/* Order Line Items */}
                      <ul className="mt-4 divide-y divide-[#D0D5DA] rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5">
                        {lineItems.map((line) => (
                          <li
                            key={line.id}
                            className="flex items-center justify-between py-2.5 text-xs"
                          >
                            <span className="font-semibold text-[#2B1608]">
                              <span className="tabular-prices mr-1.5 text-[#0F5278]">
                                {line.quantity}×
                              </span>
                              {line.item_name}
                            </span>
                            <span className="tabular-prices font-semibold text-[#7A5036]">
                              $
                              {(
                                Number(line.unit_price) * Number(line.quantity)
                              ).toFixed(2)}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {/* Preparation Notes */}
                      {order.notes && (
                        <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] p-3 text-xs">
                          <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F5278]" />
                          <span className="text-[#2B1608]">{order.notes}</span>
                        </div>
                      )}
                    </div>

                    {/* Footer: Total & Fulfillment Controls */}
                    <div className="mt-5 border-t border-[#D0D5DA] pt-4">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#7A5036]">
                          Ticket Total
                        </span>
                        <span className="font-editorial tabular-prices text-xl font-bold text-[#2B1608]">
                          ${Number(order.total_amount).toFixed(2)}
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
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#0F5278] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680] disabled:opacity-50"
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
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#0F5278] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680] disabled:opacity-50"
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
                            className="inline-flex items-center justify-center gap-1 rounded-full border border-[#7A5036]/45 bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#7A5036] transition-colors hover:bg-[#F5F6F7] disabled:opacity-50"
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
                              className="rounded-full border border-[#426680] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold text-[#0F5278] hover:bg-[#F5F6F7]"
                            >
                              Reopen Ticket
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDeleteOrder(order)}
                              aria-label={`Delete order #${order.order_number}`}
                              className="rounded-lg border border-[#D0D5DA] bg-[#FFFFFF] p-1.5 text-[#7A5036] hover:border-[#7A5036] hover:text-[#2B1608]"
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

      {/* =====================================================================
          SUB-VIEW B: TABLE RESERVATIONS MANAGER
      ====================================================================== */}
      {section === "reservations" && (
        <div className="space-y-5">
          {/* Status Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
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
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  resFilter === pill.id
                    ? "bg-[#0F5278] text-[#FFFFFF]"
                    : "border border-[#D0D5DA] bg-[#FFFFFF] text-[#2B1608] hover:border-[#426680]"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {filteredReservations.length === 0 ? (
            <div className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-12 text-center">
              <p className="font-editorial text-2xl font-semibold text-[#2B1608]">
                No table reservations found
              </p>
              <p className="mt-1.5 text-sm text-[#7A5036]">
                Guest table bookings submitted on the Reservations page will appear here for confirmation.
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
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-2xs lg:flex-row lg:items-center"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-editorial text-2xl font-semibold text-[#2B1608]">
                          {res.full_name}
                        </h3>
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-semibold ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#2B1608]">
                        <span className="tabular-prices inline-flex items-center gap-1.5 font-semibold">
                          <CalendarDays className="h-3.5 w-3.5 text-[#0F5278]" />
                          {res.date} at {res.time_slot}
                        </span>
                        <span className="tabular-prices inline-flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-[#426680]" />
                          {res.party_size}{" "}
                          {Number(res.party_size) === 1 ? "Guest" : "Guests"}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[#7A5036]">
                          <MapPin className="h-3.5 w-3.5 text-[#426680]" />
                          {res.seating_preference}
                        </span>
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
                        <p className="rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-2 text-xs text-[#2B1608]">
                          <strong>Guest Note:</strong> {res.notes}
                        </p>
                      )}
                    </div>

                    {/* Host Action Controls */}
                    <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                      {res.status !== "confirmed" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleUpdateReservationStatus(res, "confirmed")
                          }
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#0F5278] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680] disabled:opacity-50"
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
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#426680] bg-[#F5F6F7] px-4 py-2 text-xs font-semibold text-[#0F5278] transition-colors hover:bg-[#0F5278] hover:text-[#FFFFFF] disabled:opacity-50"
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
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#7A5036]/45 bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#7A5036] transition-colors hover:bg-[#F5F6F7] disabled:opacity-50"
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
                        className="rounded-lg border border-[#D0D5DA] bg-[#FFFFFF] p-2 text-[#7A5036] transition-colors hover:border-[#7A5036] hover:text-[#2B1608] disabled:opacity-50"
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