
import React, { useState } from "react";
import {
  AlertTriangle,
  ClipboardList,
  CalendarDays,
  UtensilsCrossed,
  Database,
  CheckCircle2,
  ArrowRight,
  Loader2,
  Boxes,
  Sparkles,
  Coffee,
  Package,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import { useToast } from "../../context/ToastContext";

import {
  SAMPLE_INVENTORY,
  SAMPLE_MENU_WITH_RECIPES,
  SAMPLE_PRODUCTS,
  SAMPLE_SERVICES,
} from "../../data/seedData";

import "./AdminOverview.css";

export default function AdminOverview({
  stats,
  lowStockItems,
  onSelectTab,
  onDataSeeded,
}) {
  const { showToast } = useToast();
  const [seeding, setSeeding] = useState(false);

  const isAlreadySeeded =
    stats.inventoryCount > 0 || stats.menuCount > 0;

  // =========================================
  // SUPABASE SAMPLE DATA SEEDER
  // =========================================

  const handleSeedSampleData = async () => {
    if (!supabase || seeding) return;

    setSeeding(true);

    try {
      // 1. Seed Raw Inventory Ingredients
      const { error: invInsertError } = await supabase
        .from("inventory_items")
        .upsert(SAMPLE_INVENTORY, {
          onConflict: "name",
          ignoreDuplicates: true,
        });

      if (invInsertError) throw invInsertError;

      // Fetch all inventory rows
      const { data: allInventory, error: invFetchError } =
        await supabase
          .from("inventory_items")
          .select("id, name");

      if (invFetchError) throw invFetchError;

      const invMap = new Map(
        (allInventory || []).map((item) => [
          item.name.toLowerCase(),
          item.id,
        ])
      );

      // 2. Seed Sample Menu Items
      const { data: existingMenu, error: existingMenuError } =
        await supabase
          .from("menu_items")
          .select("id, name");

      if (existingMenuError) throw existingMenuError;

      const existingMenuNames = new Set(
        (existingMenu || []).map((m) => m.name.toLowerCase())
      );

      const newMenuPayloads = SAMPLE_MENU_WITH_RECIPES
        .filter(
          (item) =>
            !existingMenuNames.has(item.name.toLowerCase())
        )
        .map(({ recipe, ...menuFields }) => menuFields);

      if (newMenuPayloads.length > 0) {
        const { error: menuInsertError } = await supabase
          .from("menu_items")
          .insert(newMenuPayloads);

        if (menuInsertError) throw menuInsertError;
      }

      // Fetch all menu items
      const { data: allMenu, error: menuFetchError } =
        await supabase
          .from("menu_items")
          .select("id, name");

      if (menuFetchError) throw menuFetchError;

      const menuMap = new Map(
        (allMenu || []).map((m) => [
          m.name.toLowerCase(),
          m.id,
        ])
      );

      // 3. Seed Recipe Links
      const recipeRows = [];

      for (const item of SAMPLE_MENU_WITH_RECIPES) {
        const menuId = menuMap.get(item.name.toLowerCase());

        if (!menuId) continue;

        for (const step of item.recipe) {
          const invId = invMap.get(
            step.ingredientName.toLowerCase()
          );

          if (!invId) continue;

          recipeRows.push({
            menu_item_id: menuId,
            inventory_item_id: invId,
            quantity_required: step.quantity_required,
          });
        }
      }

      if (recipeRows.length > 0) {
        const { error: recipeError } = await supabase
          .from("menu_item_recipes")
          .upsert(recipeRows, {
            onConflict: "menu_item_id,inventory_item_id",
            ignoreDuplicates: true,
          });

        if (recipeError) throw recipeError;
      }

      // 4. Seed Retail Products if empty
      const { count: prodCount } = await supabase
        .from("products")
        .select("*", {
          count: "exact",
          head: true,
        });

      if ((prodCount || 0) === 0) {
        const { error } = await supabase
          .from("products")
          .insert(SAMPLE_PRODUCTS);

        if (error) throw error;
      }

      // 5. Seed Services if empty
      const { count: servCount } = await supabase
        .from("services")
        .select("*", {
          count: "exact",
          head: true,
        });

      if ((servCount || 0) === 0) {
        const { error } = await supabase
          .from("services")
          .insert(SAMPLE_SERVICES);

        if (error) throw error;
      }

      showToast({
        title: "Sample Café Data Seeded",
        message:
          "Populated inventory ingredients, signature menu items, and recipe links.",
        type: "success",
      });

      if (onDataSeeded) {
        await onDataSeeded();
      }
    } catch (err) {
      console.error("[Doc’s Coffee] Seed failed:", err);

      showToast({
        title: "Unable to Seed Data",
        message:
          err.message ||
          "Check your Supabase RLS policies and try again.",
        type: "error",
      });
    } finally {
      setSeeding(false);
    }
  };

  // =========================================
  // KPI CARDS
  // =========================================

  const KPI_CARDS = [
    {
      id: "low-stock",
      label: "Low-Stock Alerts",
      value: lowStockItems.length,
      description:
        lowStockItems.length > 0
          ? "Ingredients at or below threshold"
          : "All ingredients well stocked",
      icon: AlertTriangle,
      targetTab: "inventory",
      highlight: lowStockItems.length > 0,
    },
    {
      id: "active-orders",
      label: "Active Orders",
      value: stats.activeOrdersCount,
      description: "Pending & preparing queue",
      icon: ClipboardList,
      targetTab: "orders",
    },
    {
      id: "pending-reservations",
      label: "Pending Reservations",
      value: stats.pendingReservationsCount,
      description: "Awaiting host confirmation",
      icon: CalendarDays,
      targetTab: "orders",
    },
    {
      id: "menu-items",
      label: "Total Menu Items",
      value: stats.menuCount,
      description: `${stats.inventoryCount} tracked raw ingredients`,
      icon: UtensilsCrossed,
      targetTab: "menu",
    },
  ];

  return (
    <div className="admin-overview">

      {/* WELCOME BANNER */}
      <section className="overview-welcome">
        <div className="welcome-decoration-circle welcome-circle-one" />
        <div className="welcome-decoration-circle welcome-circle-two" />

        <img
          src="/coffeebean1.png"
          alt=""
          aria-hidden="true"
          className="welcome-coffee-beans"
        />

        <div className="welcome-content">
          <div className="welcome-brand">
            <Coffee size={15} />
            <span>DOC'S COFFEE + KITCHEN</span>
          </div>

          <p className="welcome-eyebrow">
            Café Management System
          </p>

          <h1>Dashboard Overview</h1>

          <p className="welcome-description">
            Welcome to your café workspace. Keep track of your
            inventory, orders, reservations, and daily operations
            all in one place.
          </p>

          <div className="welcome-caption">
            <Sparkles size={15} />
            <span>Your daily café operations at a glance</span>
          </div>
        </div>
      </section>

      {/* KPI SUMMARY */}
      <section className="overview-kpi-section">
        <div className="overview-section-heading">
          <div>
            <p className="overview-eyebrow">
              PERFORMANCE SUMMARY
            </p>
            <h2>Café at a Glance</h2>
          </div>

          <span className="overview-live-label">
            <span className="live-dot" />
            Live Overview
          </span>
        </div>

        <div className="overview-kpi-grid">
          {KPI_CARDS.map((card, index) => {
            const IconComponent = card.icon;

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectTab(card.targetTab)}
                className={`overview-kpi-card kpi-card-${index + 1} ${
                  card.highlight ? "kpi-highlight" : ""
                }`}
              >
                <div className="kpi-top-row">
                  <span className="kpi-icon">
                    <IconComponent size={21} />
                  </span>

                  <ArrowRight className="kpi-arrow" size={17} />
                </div>

                <div className="kpi-information">
                  <p className="kpi-label">{card.label}</p>
                  <p className="kpi-value">{card.value}</p>
                  <p className="kpi-description">
                    {card.description}
                  </p>
                </div>

                <span className="kpi-bottom-line" />
              </button>
            );
          })}
        </div>
      </section>

      {/* OPERATIONAL PANELS */}
      <section className="overview-panels">

        {/* LOW STOCK WATCHLIST */}
        <div className="overview-panel stock-panel">
          <div className="panel-heading">
            <div className="panel-heading-content">
              <p className="panel-eyebrow">
                <Package size={14} />
                INVENTORY MONITORING
              </p>

              <h2>Low-Stock Watchlist</h2>

              <p className="panel-subtitle">
                Monitor ingredients that need attention.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectTab("inventory")}
              className="inventory-button"
            >
              <Boxes size={15} />
              Open Inventory
              <ArrowRight size={14} />
            </button>
          </div>

          {lowStockItems.length === 0 ? (
            <div className="stock-empty-state">
              <div className="stock-success-icon">
                <CheckCircle2 size={28} />
              </div>

              <h3>All Ingredients Above Threshold</h3>

              <p>
                Every raw ingredient in your inventory currently
                exceeds its minimum alert level.
              </p>

              <span className="stock-good-label">
                <CheckCircle2 size={14} />
                Inventory Looking Good
              </span>
            </div>
          ) : (
            <ul className="stock-list">
              {lowStockItems.map((item) => (
                <li key={item.id} className="stock-list-item">
                  <div className="stock-item-information">
                    <div className="stock-item-name-row">
                      <span className="stock-item-name">
                        {item.name}
                      </span>

                      <span className="stock-warning-label">
                        Low Stock
                      </span>
                    </div>

                    <p className="stock-threshold">
                      Alert threshold:{" "}
                      {Number(item.low_stock_threshold)} {item.unit}
                    </p>
                  </div>

                  <div className="stock-item-actions">
                    <span className="stock-quantity">
                      {Number(item.current_stock)} {item.unit} left
                    </span>

                    <button
                      type="button"
                      onClick={() => onSelectTab("inventory")}
                      className="restock-button"
                    >
                      Restock
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* QUICK SETUP / DATA SEEDER */}
        <div className="overview-panel setup-panel">
          

          <div className="setup-content">
            <div className="setup-top-row">
              <span className="setup-badge">
                <Sparkles size={14} />
                QUICK SETUP UTILITY
              </span>

              {isAlreadySeeded && (
                <span className="setup-active-label">
                  <CheckCircle2 size={13} />
                  Data Active
                </span>
              )}
            </div>

            <div className="setup-icon">
              <Database size={22} />
            </div>

            <h2>Seed Sample Café Data</h2>

            <p className="setup-description">
              Populate your Supabase PostgreSQL tables with starter
              raw ingredients, signature drinks and pastries,
              linked recipe quantities, retail bags, and café services.
            </p>

            <ul className="setup-feature-list">
              <li>
                <CheckCircle2 size={16} />
                <span>
                  <strong>10 Raw Ingredients</strong>
                  <small>
                    Espresso Beans, Whole & Oat Milk, Matcha, Pastries
                  </small>
                </span>
              </li>

              <li>
                <CheckCircle2 size={16} />
                <span>
                  <strong>8 Signature Menu Items</strong>
                  <small>
                    Linked via Bill-of-Materials Recipes
                  </small>
                </span>
              </li>

              <li>
                <CheckCircle2 size={16} />
                <span>
                  <strong>4 Retail Items + 3 Services</strong>
                  <small>
                    Coffee Bags, Gear and Hospitality Services
                  </small>
                </span>
              </li>
            </ul>
          </div>

          <div className="setup-footer">
            <button
              type="button"
              onClick={handleSeedSampleData}
              disabled={seeding}
              className="seed-button"
            >
              {seeding ? (
                <>
                  <Loader2 size={17} className="seed-spinner" />
                  Seeding Café Database...
                </>
              ) : (
                <>
                  <Database size={17} />
                  {isAlreadySeeded
                    ? "Ensure Default Sample Data"
                    : "Seed Sample Café Data"}
                  <ArrowRight size={17} />
                </>
              )}
            </button>

            <p>Supabase Database Setup Utility</p>
          </div>
        </div>
      </section>

    </div>
  );
}
