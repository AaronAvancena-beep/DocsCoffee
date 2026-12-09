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
import { getSafeErrorMessage } from "../utils/security";

import "./AdminPage.css";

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

  const [loadingData, setLoadingData] = useState(true);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [menuCategories, setMenuCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);

  // AUTHENTICATION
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

  // FETCH DASHBOARD DATA
  const fetchDashboardData = useCallback(async () => {
    if (!supabase || !session) return;

    setLoadingData(true);

    try {
      const [invRes, menuRes, catRes, ordersRes, resRes, prodRes, servRes] =
        await Promise.all([
          supabase
            .from("inventory_items")
            .select("*")
            .order("name", { ascending: true }),

          supabase
            .from("menu_items")
            .select(`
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
            `)
            .order("created_at", { ascending: true }),

          supabase
            .from("menu_categories")
            .select("*")
            .order("sort_order", { ascending: true })
            .order("name", { ascending: true }),

          supabase
            .from("orders")
            .select(`
              *,
              order_items (
                id,
                menu_item_id,
                item_name,
                quantity,
                unit_price
              )
            `)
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
      if (catRes.error) throw catRes.error;
      if (ordersRes.error) throw ordersRes.error;
      if (resRes.error) throw resRes.error;
      if (prodRes.error) throw prodRes.error;
      if (servRes.error) throw servRes.error;

      setInventoryItems(invRes.data || []);
      setMenuItems(menuRes.data || []);
      setMenuCategories(catRes.data || []);
      setOrders(ordersRes.data || []);
      setReservations(resRes.data || []);
      setProducts(prodRes.data || []);
      setServices(servRes.data || []);
    } catch (err) {
      showToast({
        title: "Failed to Load Dashboard Data",
        message: getSafeErrorMessage(
          err,
          "Unable to load live café records. Please refresh and try again."
        ),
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

  // LOW STOCK
  const lowStockItems = useMemo(
    () =>
      inventoryItems.filter(
        (item) =>
          Number(item.current_stock) <=
          Number(item.low_stock_threshold)
      ),
    [inventoryItems]
  );

  // DASHBOARD STATISTICS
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

  // SIGN OUT
  const handleSignOut = async () => {
    if (!supabase) return;

    await supabase.auth.signOut();

    showToast({
      title: "Signed Out",
      message: "You have exited the Doc's Coffee Dispensary Console.",
      type: "info",
    });
  };

  // AUTH LOADING
  if (authChecking) {
    return (
      <div className="admin-auth-loading">
        <div className="admin-auth-loading-card">
          <Loader2 className="animate-spin" size={22} />
          <span>Verifying Staff Credentials...</span>
        </div>
      </div>
    );
  }

  // LOGIN
  if (!session) {
    return <AdminLogin onBackToPublic={() => onNavigate("home")} />;
  }

  const queueAlertTotal =
    stats.activeOrdersCount + stats.pendingReservationsCount;

  return (
    <div className="admin-page-shell">
      {/* HEADER */}
      <header className="admin-topbar">
        <div className="admin-topbar-inner">
          <div className="admin-brand-section">
            <BrandMark size={46} />

            <div className="admin-brand-text">
              <div className="admin-brand-title">
                <h1>Doc's Coffee Console</h1>

                <span className="admin-role-badge">
                  <ShieldCheck size={13} />
                  ADMIN
                </span>
              </div>

              <p>
                Signed in as{" "}
                <strong>{session.user?.email}</strong>
              </p>
            </div>
          </div>

          <div className="admin-header-actions">
            <button
              type="button"
              onClick={fetchDashboardData}
              className="admin-action-btn refresh-btn"
              title="Refresh live data"
            >
              <RefreshCw size={15} />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => onNavigate("home")}
              className="admin-action-btn public-btn"
            >
              <ArrowLeft size={15} />
              Public Site
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="admin-action-btn signout-btn"
            >
              <LogOut size={15} />
              Sign Out
            </button>
          </div>
        </div>

        {/* NAVIGATION */}
        <nav className="admin-navigation">
          <div className="admin-navigation-inner">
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
                  className={`admin-tab-btn ${
                    isActive ? "active" : ""
                  }`}
                >
                  <IconComponent size={16} />

                  <span>{tab.label}</span>

                  {badgeCount > 0 && (
                    <span className="admin-tab-count">
                      {badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* MAIN WORKSPACE */}
      <main className="admin-workspace">
        {loadingData ? (
          <div className="admin-loading-content">
            <TableRowsSkeleton rows={5} />
          </div>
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
                menuCategories={menuCategories}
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