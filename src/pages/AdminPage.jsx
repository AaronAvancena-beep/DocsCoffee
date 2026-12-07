import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  LayoutDashboard,
  Boxes,
  UtensilsCrossed,
  ClipboardList,
  ShoppingBag,
  LogOut,
  ArrowLeft,
  RefreshCw,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import BrandMark from "../components/BrandMark";
import AdminLogin from "../components/admin/AdminLogin";
import AdminOverview from "../components/admin/AdminOverview";
import InventoryManager from "../components/admin/InventoryManager";
import MenuRecipeManager from "../components/admin/MenuRecipeManager";
import OrdersReservationsManager from "../components/admin/OrdersReservationsManager";
import ProductsServicesManager from "../components/admin/ProductsServicesManager";
import { TableRowsSkeleton } from "../components/Skeletons";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { useToast } from "../context/ToastContext";

const ADMIN_TABS = [
  { id: "overview", label: "Overview & Seeder", icon: LayoutDashboard },
  { id: "inventory", label: "Inventory Manager", icon: Boxes },
  { id: "menu", label: "Menu & Recipes", icon: UtensilsCrossed },
  { id: "orders", label: "Orders & Reservations", icon: ClipboardList },
  { id: "products", label: "Products & Services", icon: ShoppingBag },
];

export default function AdminPage({ onNavigate }) {
  const { showToast } = useToast();
  const [session, setSession] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  // Operational State
  const [loadingData, setLoadingData] = useState(true);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthChecking(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data?.session || null);
        setAuthChecking(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) {
        setSession(nextSession);
        setAuthChecking(false);
      }
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const fetchDashboardData = useCallback(async () => {
    if (!supabase || !session) return;
    setLoadingData(true);

    try {
      const [invRes, menuRes, ordersRes, resRes, prodRes, servRes] =
        await Promise.all([
          supabase
            .from("inventory_items")
            .select("*")
            .order("name", { ascending: true }),
          supabase
            .from("menu_items")
            .select(
              `
              *,
              menu_item_recipes (
                id,
                menu_item_id,
                inventory_item_id,
                quantity_required,
                inventory_items (
                  id,
                  name,
                  unit,
                  current_stock
                )
              )
            `
            )
            .order("created_at", { ascending: true }),
          supabase
            .from("orders")
            .select(
              `
              *,
              order_items (
                id,
                menu_item_id,
                item_name,
                quantity,
                unit_price
              )
            `
            )
            .order("created_at", { ascending: false }),
          supabase
            .from("reservations")
            .select("*")
            .order("date", { ascending: true })
            .order("created_at", { ascending: false }),
          supabase
            .from("products")
            .select("*")
            .order("created_at", { ascending: true }),
          supabase
            .from("services")
            .select("*")
            .order("created_at", { ascending: true }),
        ]);

      if (invRes.error) throw invRes.error;
      if (menuRes.error) throw menuRes.error;
      if (ordersRes.error) throw ordersRes.error;
      if (resRes.error) throw resRes.error;
      if (prodRes.error) throw prodRes.error;
      if (servRes.error) throw servRes.error;

      setInventoryItems(invRes.data || []);
      setMenuItems(menuRes.data || []);
      setOrders(ordersRes.data || []);
      setReservations(resRes.data || []);
      setProducts(prodRes.data || []);
      setServices(servRes.data || []);
    } catch (err) {
      console.error("[Doc’s Coffee] Admin fetch error:", err);
      showToast({
        title: "Failed to Load Dashboard Data",
        message: err.message,
        type: "error",
      });
    } finally {
      setLoadingData(false);
    }
  }, [session, showToast]);

  useEffect(() => {
    if (session) {
      fetchDashboardData();
    }
  }, [session, fetchDashboardData]);

  const lowStockItems = useMemo(
    () =>
      inventoryItems.filter(
        (item) => Number(item.current_stock) <= Number(item.low_stock_threshold)
      ),
    [inventoryItems]
  );

  const stats = useMemo(() => {
    const activeOrdersCount = orders.filter(
      (o) => o.status === "pending" || o.status === "preparing"
    ).length;
    const pendingReservationsCount = reservations.filter(
      (r) => r.status === "pending"
    ).length;

    return {
      inventoryCount: inventoryItems.length,
      menuCount: menuItems.length,
      activeOrdersCount,
      pendingReservationsCount,
    };
  }, [inventoryItems, menuItems, orders, reservations]);

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    showToast({
      title: "Signed Out",
      message: "You have exited the Doc’s Coffee Dispensary Console.",
      type: "info",
    });
  };

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#E2E4E6] text-[#2B1608]">
        <div className="flex items-center gap-3 rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] px-6 py-4 shadow-2xs">
          <Loader2 className="h-5 w-5 animate-spin text-[#0F5278]" />
          <span className="text-sm font-semibold">
            Verifying Staff Credentials...
          </span>
        </div>
      </div>
    );
  }

  if (!session) {
    return <AdminLogin onBackToPublic={() => onNavigate("home")} />;
  }

  const queueAlertTotal =
    stats.activeOrdersCount + stats.pendingReservationsCount;

  return (
    <div className="min-h-screen bg-[#E2E4E6] text-[#2B1608]">
      {/* Top Admin Console Header */}
      <header className="sticky top-0 z-30 border-b border-[#D0D5DA] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 py-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandMark size={42} />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-editorial text-2xl font-semibold leading-none text-[#2B1608]">
                  Doc’s Coffee Console
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#A8CBE0]/75 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#2B1608] uppercase">
                  <ShieldCheck className="h-3 w-3 text-[#0F5278]" />
                  Admin
                </span>
              </div>
              <p className="mt-1 text-xs text-[#7A5036]">
                Signed in as{" "}
                <strong className="text-[#2B1608]">{session.user?.email}</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={fetchDashboardData}
              title="Refresh live data"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-xs font-semibold text-[#2B1608] transition-colors hover:border-[#426680] hover:text-[#0F5278]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => onNavigate("home")}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#426680] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#0F5278] transition-colors hover:bg-[#F5F6F7]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Public Site
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F5278] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="border-t border-[#D0D5DA] bg-[#F5F6F7]">
          <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-2.5 sm:px-6 lg:px-8">
            {ADMIN_TABS.map((tab) => {
              const IconComponent = tab.icon;
              const isActive = activeTab === tab.id;
              const badgeCount =
                tab.id === "inventory"
                  ? lowStockItems.length
                  : tab.id === "orders"
                    ? queueAlertTotal
                    : 0;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-[#0F5278] text-[#FFFFFF] shadow-2xs"
                      : "border border-[#D0D5DA] bg-[#FFFFFF] text-[#2B1608] hover:border-[#426680] hover:text-[#0F5278]"
                  }`}
                >
                  <IconComponent className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                  {badgeCount > 0 && (
                    <span className="tabular-prices rounded-full bg-[#A8CBE0]/90 px-1.5 py-0.2 text-[10px] font-bold text-[#2B1608]">
                      {badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Dashboard Workspace */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {loadingData ? (
          <TableRowsSkeleton rows={5} />
        ) : (
          <>
            {activeTab === "overview" && (
              <AdminOverview
                stats={stats}
                lowStockItems={lowStockItems}
                onSelectTab={setActiveTab}
                onDataSeeded={fetchDashboardData}
              />
            )}

            {activeTab === "inventory" && (
              <InventoryManager
                inventoryItems={inventoryItems}
                onRefresh={fetchDashboardData}
              />
            )}

            {activeTab === "menu" && (
              <MenuRecipeManager
                menuItems={menuItems}
                inventoryItems={inventoryItems}
                onRefresh={fetchDashboardData}
              />
            )}

            {activeTab === "orders" && (
              <OrdersReservationsManager
                orders={orders}
                reservations={reservations}
                onRefresh={fetchDashboardData}
              />
            )}

            {activeTab === "products" && (
              <ProductsServicesManager
                products={products}
                services={services}
                onRefresh={fetchDashboardData}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}