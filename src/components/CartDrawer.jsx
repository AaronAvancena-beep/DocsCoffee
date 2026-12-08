import React, { useState, useEffect, useRef } from "react";
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Receipt,
  Copy,
  Check,
  Utensils,
  ArrowRight,
  Clock,
} from "lucide-react";
import BrandMark from "./BrandMark";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import {
  sanitizeText,
  getSafeErrorMessage,
  startCooldown,
  getRemainingCooldown,
} from "../utils/security";

const ORDER_COOLDOWN_KEY = "place_order";
const ORDER_COOLDOWN_SECONDS = 15;

export default function CartDrawer({ onNavigateToMenu }) {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
    totalItems,
    subtotal,
    triggerMenuRefresh,
  } = useCart();
  const { showToast } = useToast();

  const [customerName, setCustomerName] = useState("");
  const [orderType, setOrderType] = useState("Dine-in");
  const [notes, setNotes] = useState("");
  const [honeypot, setHoneypot] = useState(""); // Anti-bot trap field

  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(() =>
    getRemainingCooldown(ORDER_COOLDOWN_KEY)
  );

  const [receipt, setReceipt] = useState(null);
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  // Sync cooldown countdown every second while active
  useEffect(() => {
    const syncTimer = () => {
      setCooldownSeconds(getRemainingCooldown(ORDER_COOLDOWN_KEY));
    };
    syncTimer();
    const interval = setInterval(syncTimer, 1000);
    return () => clearInterval(interval);
  }, [isOpen]);

  // Close drawer on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        closeCart();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setFormError("");

    // 1. Honeypot trap: silently abort without hitting Supabase if filled
    if (honeypot.trim() !== "") {
      return;
    }

    // 2. Client-side submit lock & cooldown check
    if (submitLockRef.current || submitting) {
      return;
    }

    const activeCooldown = getRemainingCooldown(ORDER_COOLDOWN_KEY);
    if (activeCooldown > 0) {
      setCooldownSeconds(activeCooldown);
      setFormError(
        `Please wait ${activeCooldown} second${activeCooldown === 1 ? "" : "s"} before submitting another order.`
      );
      return;
    }

    if (items.length === 0) {
      setFormError("Your order bag is empty.");
      return;
    }

    // 3. Sanitize & validate inputs
    const cleanName = sanitizeText(customerName, { maxLength: 80 });
    const cleanNotes = sanitizeText(notes, { maxLength: 300 });
    const cleanType =
      orderType === "Takeout" || orderType === "Dine-in"
        ? orderType
        : "Dine-in";

    if (cleanName.length < 2) {
      setFormError("Please enter your name (at least 2 characters) for barista callout.");
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setFormError("Online ordering is temporarily unavailable. Please try again shortly.");
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);

    try {
      const rpcItems = items.map((item) => ({
        menu_item_id: item.id,
        quantity: item.quantity,
      }));

      const { data, error } = await supabase.rpc(
        "place_order_and_deduct_inventory",
        {
          p_customer_name: cleanName,
          p_order_type: cleanType,
          p_notes: cleanNotes,
          p_items: rpcItems,
        }
      );

      if (error) {
        throw error;
      }

      // Engage 15-second anti-spam cooldown on successful order
      startCooldown(ORDER_COOLDOWN_KEY, ORDER_COOLDOWN_SECONDS);
      setCooldownSeconds(ORDER_COOLDOWN_SECONDS);

      const confirmedReceipt = {
        orderNumber: data?.order_number || "—",
        orderId: data?.order_id || "",
        customerName: cleanName,
        orderType: cleanType,
        notes: cleanNotes,
        items: [...items],
        totalAmount: Number(data?.total_amount ?? subtotal),
        placedAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setReceipt(confirmedReceipt);
      clearCart();
      triggerMenuRefresh();

      showToast({
        title: `Order #${confirmedReceipt.orderNumber} Confirmed`,
        message:
          "Your order is in the barista queue and recipe stock has been updated.",
        type: "success",
      });
    } catch (err) {
      const safeMsg = getSafeErrorMessage(
        err,
        "Unable to place your order right now. Please verify item availability and try again."
      );
      setFormError(safeMsg);
      showToast({
        title: safeMsg.toLowerCase().includes("too many requests")
          ? "Rate Limit Reached"
          : "Order Could Not Be Placed",
        message: safeMsg,
        type: "error",
      });
      triggerMenuRefresh();
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  const handleCopyReceipt = () => {
    if (!receipt) return;
    const lines = [
      `Doc’s Coffee — Order #${receipt.orderNumber} (${receipt.orderType})`,
      `Guest: ${receipt.customerName} · ${receipt.placedAt}`,
      ...receipt.items.map(
        (i) => `• ${i.quantity}x ${i.name} — $${(i.price * i.quantity).toFixed(2)}`
      ),
      `Total: $${receipt.totalAmount.toFixed(2)}`,
    ];
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(lines.join("\n"));
    }
    setCopiedReceipt(true);
    setTimeout(() => setCopiedReceipt(false), 2500);
  };

  const handleStartNewOrder = () => {
    setReceipt(null);
    setFormError("");
    setNotes("");
    closeCart();
    if (onNavigateToMenu) {
      onNavigateToMenu();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-[#2B1608]/45 backdrop-blur-xs"
    >
      <div className="flex-1" onClick={closeCart} aria-hidden="true" />

      <aside className="animate-drawer-left flex h-full w-full max-w-md flex-col border-l border-[#D0D5DA] bg-[#FFFFFF] text-[#2B1608] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#D0D5DA] bg-[#F5F6F7] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#426680] bg-[#FFFFFF] text-[#0F5278]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="cart-drawer-title"
                className="font-editorial text-2xl font-semibold leading-none text-[#2B1608]"
              >
                {receipt ? "Order Receipt" : "Dispensary Order"}
              </h2>
              <p className="mt-1 text-xs text-[#7A5036]">
                {receipt
                  ? `Ticket #${receipt.orderNumber} · Sent to Bar`
                  : `${totalItems} ${totalItems === 1 ? "item" : "items"} ready for preparation`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeCart}
            aria-label="Close order drawer"
            className="rounded-full border border-[#D0D5DA] bg-[#FFFFFF] p-2 text-[#2B1608] transition-colors hover:border-[#426680] hover:text-[#0F5278]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {receipt ? (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#D0D5DA] bg-[#F5F6F7] p-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#426680] bg-[#A8CBE0]/60 text-[#0F5278]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>

                <span className="mt-3 inline-block rounded-full bg-[#A8CBE0]/75 px-3 py-0.5 text-xs font-semibold text-[#2B1608]">
                  Order #{receipt.orderNumber} Confirmed
                </span>

                <h3 className="font-editorial mt-2 text-3xl font-semibold text-[#2B1608]">
                  Thank you, {receipt.customerName}
                </h3>

                <p className="mt-1 text-xs text-[#7A5036]">
                  {receipt.orderType} · Logged at {receipt.placedAt}
                </p>
              </div>

              <div className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-5">
                <div className="flex items-center justify-between border-b border-[#D0D5DA] pb-3">
                  <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#7A5036] uppercase">
                    <Receipt className="h-3.5 w-3.5 text-[#0F5278]" />
                    Dispensary Ticket
                  </span>
                  <BrandMark size={30} />
                </div>

                <ul className="divide-y divide-[#D0D5DA]">
                  {receipt.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-[#2B1608]">
                          <span className="tabular-prices mr-1.5 text-[#0F5278]">
                            {item.quantity}×
                          </span>
                          {item.name}
                        </p>
                        <p className="tabular-prices text-xs text-[#7A5036]">
                          ${item.price.toFixed(2)} each
                        </p>
                      </div>
                      <span className="tabular-prices font-bold text-[#2B1608]">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>

                {receipt.notes && (
                  <div className="mt-3 rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] p-3 text-xs">
                    <span className="font-semibold text-[#2B1608]">
                      Barista Note:{" "}
                    </span>
                    <span className="text-[#7A5036]">{receipt.notes}</span>
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-[#D0D5DA] pt-4">
                  <span className="text-sm font-semibold text-[#2B1608]">
                    Total Amount
                  </span>
                  <span className="font-editorial tabular-prices text-2xl font-bold text-[#0F5278]">
                    ${receipt.totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyReceipt}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#426680] bg-[#FFFFFF] px-5 py-2.5 text-xs font-semibold text-[#0F5278] transition-colors hover:bg-[#F5F6F7]"
                >
                  {copiedReceipt ? (
                    <>
                      <Check className="h-4 w-4" />
                      Receipt Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy Order Ticket
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleStartNewOrder}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F5278] px-5 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680]"
                >
                  Back to Menu
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#426680] bg-[#F5F6F7] text-[#0F5278]">
                <Utensils className="h-6 w-6" />
              </div>
              <h3 className="font-editorial mt-4 text-2xl font-semibold text-[#2B1608]">
                Your Order Bag Is Empty
              </h3>
              <p className="mt-2 max-w-xs text-sm text-[#7A5036]">
                Select calibrated espresso drinks, single-origin pour-overs, or morning pastries from our seasonal menu.
              </p>
              <button
                type="button"
                onClick={() => {
                  closeCart();
                  if (onNavigateToMenu) onNavigateToMenu();
                }}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0F5278] px-6 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680]"
              >
                Explore Menu
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Cart Line Items */}
              <ul className="divide-y divide-[#D0D5DA] rounded-2xl border border-[#D0D5DA] bg-[#F5F6F7] px-4">
                {items.map((item) => (
                  <li key={item.id} className="py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-semibold tracking-wider text-[#7A5036] uppercase">
                          {item.category}
                        </p>
                        <h3 className="font-editorial text-lg font-semibold text-[#2B1608]">
                          {item.name}
                        </h3>
                        <p className="tabular-prices text-xs text-[#7A5036]">
                          ${item.price.toFixed(2)} each
                        </p>
                      </div>

                      <span className="tabular-prices text-sm font-bold text-[#2B1608]">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#D0D5DA] bg-[#FFFFFF] p-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#2B1608] transition-colors hover:bg-[#F5F6F7] hover:text-[#0F5278]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="tabular-prices min-w-8 text-center text-xs font-bold text-[#2B1608]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#2B1608] transition-colors hover:bg-[#F5F6F7] hover:text-[#0F5278]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#7A5036] transition-colors hover:text-[#2B1608]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Checkout Details Form */}
              <form
                id="cart-checkout-form"
                onSubmit={handlePlaceOrder}
                noValidate
                className="space-y-4"
              >
                {/* Hidden Honeypot Anti-Bot Field */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none fixed -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                >
                  <label htmlFor="cart-website-url">Website</label>
                  <input
                    id="cart-website-url"
                    name="website_url"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-[#7A5036]/45 bg-[#F5F6F7] p-3 text-xs text-[#2B1608]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#7A5036]" />
                    <span>{formError}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="order-customer-name"
                    className="block text-xs font-semibold text-[#2B1608]"
                  >
                    Guest Name for Barista Callout *
                  </label>
                  <input
                    id="order-customer-name"
                    type="text"
                    maxLength={80}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g., Aaron or Table 4"
                    className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2.5 text-sm text-[#2B1608] placeholder:text-[#7A5036]/60"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#2B1608]">
                    Service Preference
                  </span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                    {["Dine-in", "Takeout"].map((typeOption) => {
                      const active = orderType === typeOption;
                      return (
                        <button
                          key={typeOption}
                          type="button"
                          onClick={() => setOrderType(typeOption)}
                          className={`rounded-xl border py-2.5 text-xs font-semibold transition-colors ${
                            active
                              ? "border-[#0F5278] bg-[#0F5278] text-[#FFFFFF]"
                              : "border-[#D0D5DA] bg-[#F5F6F7] text-[#2B1608] hover:border-[#426680]"
                          }`}
                        >
                          {typeOption}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="order-notes"
                      className="block text-xs font-semibold text-[#2B1608]"
                    >
                      Preparation Notes (Optional)
                    </label>
                    <span className="tabular-prices text-[11px] text-[#7A5036]">
                      {notes.length}/300
                    </span>
                  </div>
                  <textarea
                    id="order-notes"
                    rows={2}
                    maxLength={300}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Sub oat milk, extra hot, or warmed pastry..."
                    className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-sm text-[#2B1608] placeholder:text-[#7A5036]/60"
                  />
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Sticky Checkout Footer */}
        {!receipt && items.length > 0 && (
          <div className="border-t border-[#D0D5DA] bg-[#F5F6F7] px-6 py-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-medium text-[#7A5036]">
                Order Subtotal
              </span>
              <span className="font-editorial tabular-prices text-2xl font-bold text-[#2B1608]">
                ${subtotal.toFixed(2)}
              </span>
            </div>

            <button
              type="submit"
              form="cart-checkout-form"
              disabled={submitting || cooldownSeconds > 0}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0F5278] px-6 py-3.5 text-sm font-semibold text-[#FFFFFF] shadow-xs transition-colors hover:bg-[#426680] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending to Barista Queue...
                </>
              ) : cooldownSeconds > 0 ? (
                <>
                  <Clock className="h-4 w-4" />
                  Please wait {cooldownSeconds}s...
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  Place Order · ${subtotal.toFixed(2)}
                </>
              )}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}