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
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useToast } from "../../context/ToastContext";
import {
  SAMPLE_INVENTORY,
  SAMPLE_MENU_WITH_RECIPES,
  SAMPLE_PRODUCTS,
  SAMPLE_SERVICES,
} from "../../data/seedData";

export default function AdminOverview({
  stats,
  lowStockItems,
  onSelectTab,
  onDataSeeded,
}) {
  const { showToast } = useToast();
  const [seeding, setSeeding] = useState(false);

  const isAlreadySeeded = stats.inventoryCount > 0 || stats.menuCount > 0;

  const handleSeedSampleData = async () => {
    if (!supabase || seeding) return;
    setSeeding(true);

    try {
      // 1. Seed Raw Inventory Ingredients (ignoring duplicates by unique name)
      const { error: invInsertError } = await supabase
        .from("inventory_items")
        .upsert(SAMPLE_INVENTORY, {
          onConflict: "name",
          ignoreDuplicates: true,
        });

      if (invInsertError) throw invInsertError;

      // Fetch all inventory rows to map name -> id
      const { data: allInventory, error: invFetchError } = await supabase
        .from("inventory_items")
        .select("id, name");

      if (invFetchError) throw invFetchError;

      const invMap = new Map(
        (allInventory || []).map((item) => [item.name.toLowerCase(), item.id])
      );

      // 2. Seed Sample Menu Items (skip if name already exists)
      const { data: existingMenu, error: existingMenuError } = await supabase
        .from("menu_items")
        .select("id, name");

      if (existingMenuError) throw existingMenuError;

      const existingMenuNames = new Set(
        (existingMenu || []).map((m) => m.name.toLowerCase())
      );

      const newMenuPayloads = SAMPLE_MENU_WITH_RECIPES.filter(
        (item) => !existingMenuNames.has(item.name.toLowerCase())
      ).map(({ recipe, ...menuFields }) => menuFields);

      if (newMenuPayloads.length > 0) {
        const { error: menuInsertError } = await supabase
          .from("menu_items")
          .insert(newMenuPayloads);

        if (menuInsertError) throw menuInsertError;
      }

      // Fetch all menu items to map name -> id
      const { data: allMenu, error: menuFetchError } = await supabase
        .from("menu_items")
        .select("id, name");

      if (menuFetchError) throw menuFetchError;

      const menuMap = new Map(
        (allMenu || []).map((m) => [m.name.toLowerCase(), m.id])
      );

      // 3. Seed Recipe Links (menu_item_recipes)
      const recipeRows = [];
      for (const item of SAMPLE_MENU_WITH_RECIPES) {
        const menuId = menuMap.get(item.name.toLowerCase());
        if (!menuId) continue;

        for (const step of item.recipe) {
          const invId = invMap.get(step.ingredientName.toLowerCase());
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

      // 4. Seed Sample Retail Products & Services if empty
      const { count: prodCount } = await supabase
        .from("products")
        .select("*", { count: "exact", head: true });

      if ((prodCount || 0) === 0) {
        await supabase.from("products").insert(SAMPLE_PRODUCTS);
      }

      const { count: servCount } = await supabase
        .from("services")
        .select("*", { count: "exact", head: true });

      if ((servCount || 0) === 0) {
        await supabase.from("services").insert(SAMPLE_SERVICES);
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
        message: err.message || "Check your Supabase RLS policies and try again.",
        type: "error",
      });
    } finally {
      setSeeding(false);
    }
  };

  const KPI_CARDS = [
    {
      id: "low-stock",
      label: "Low-Stock Alerts",
      value: lowStockItems.length,
      subtext:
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
      subtext: "Pending & preparing queue",
      icon: ClipboardList,
      targetTab: "orders",
      highlight: false,
    },
    {
      id: "pending-reservations",
      label: "Pending Reservations",
      value: stats.pendingReservationsCount,
      subtext: "Awaiting host confirmation",
      icon: CalendarDays,
      targetTab: "orders",
      highlight: false,
    },
    {
      id: "menu-items",
      label: "Total Menu Items",
      value: stats.menuCount,
      subtext: `${stats.inventoryCount} tracked raw ingredients`,
      icon: UtensilsCrossed,
      targetTab: "menu",
      highlight: false,
    },
  ];

  return (
    <div className="space-y-8">
      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {KPI_CARDS.map((card) => {
          const IconComponent = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelectTab(card.targetTab)}
              className="group flex flex-col justify-between rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 text-left shadow-2xs transition-all duration-200 hover:border-[#426680]"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full border ${
                    card.highlight
                      ? "border-[#0F5278] bg-[#A8CBE0]/70 text-[#0F5278]"
                      : "border-[#426680] bg-[#F5F6F7] text-[#0F5278]"
                  }`}
                >
                  <IconComponent className="h-5 w-5" />
                </span>

                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F5278] opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100">
                  Manage
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="mt-5">
                <p className="text-xs font-semibold tracking-wider text-[#7A5036] uppercase">
                  {card.label}
                </p>
                <p className="font-editorial tabular-prices mt-1 text-4xl font-semibold text-[#2B1608]">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-[#7A5036]">{card.subtext}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Two-Column Operational Panels: Low-Stock Watchlist & One-Click Data Seeder */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Low-Stock Watchlist */}
        <div className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-2xs sm:p-8 lg:col-span-7">
          <div className="flex items-center justify-between gap-4 border-b border-[#D0D5DA] pb-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-[#7A5036] uppercase">
                Dispensary Stock Telemetry
              </p>
              <h2 className="font-editorial mt-1 text-2xl font-semibold text-[#2B1608]">
                Low-Stock Watchlist
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onSelectTab("inventory")}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#426680] bg-[#F5F6F7] px-4 py-2 text-xs font-semibold text-[#0F5278] transition-colors hover:bg-[#0F5278] hover:text-[#FFFFFF]"
            >
              <Boxes className="h-3.5 w-3.5" />
              Open Inventory
            </button>
          </div>

          {lowStockItems.length === 0 ? (
            <div className="py-10 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#426680] bg-[#A8CBE0]/45 text-[#0F5278]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <p className="font-editorial mt-3 text-xl font-semibold text-[#2B1608]">
                All Ingredients Above Threshold
              </p>
              <p className="mt-1 text-xs text-[#7A5036]">
                Every raw ingredient in your inventory currently exceeds its minimum alert level.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[#D0D5DA]">
              {lowStockItems.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#2B1608]">
                        {item.name}
                      </span>
                      <span className="rounded-full bg-[#A8CBE0]/75 px-2.5 py-0.5 text-[11px] font-semibold text-[#2B1608]">
                        Low Stock
                      </span>
                    </div>
                    <p className="tabular-prices mt-0.5 text-xs text-[#7A5036]">
                      Alert threshold: {Number(item.low_stock_threshold)} {item.unit}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="tabular-prices rounded-lg border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-1 text-sm font-bold text-[#2B1608]">
                      {Number(item.current_stock)} {item.unit} left
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectTab("inventory")}
                      className="rounded-full bg-[#0F5278] px-3.5 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680]"
                    >
                      Restock
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right: Sample Café Data Seeder */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-2xs sm:p-8 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#A8CBE0]/75 px-3 py-1 text-xs font-semibold text-[#2B1608]">
                <Sparkles className="h-3.5 w-3.5 text-[#0F5278]" />
                Quick Setup Utility
              </span>
              {isAlreadySeeded && (
                <span className="text-xs font-semibold text-[#0F5278]">
                  Data Active
                </span>
              )}
            </div>

            <h2 className="font-editorial mt-4 text-2xl font-semibold text-[#2B1608]">
              Seed Sample Café Data
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#7A5036]">
              Populate your Supabase PostgreSQL tables with starter raw ingredients, signature drinks &amp; pastries, linked recipe quantities, retail bags, and café services.
            </p>

            <ul className="mt-4 space-y-2 rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] p-4 text-xs text-[#2B1608]">
              <li>• 10 Raw Ingredients (Espresso Beans, Whole &amp; Oat Milk, Matcha, Pastries)</li>
              <li>• 8 Signature Menu Items linked via Bill-of-Materials Recipes</li>
              <li>• 4 Retail Coffee Bags &amp; Gear + 3 Hospitality Services</li>
            </ul>
          </div>

          <div className="mt-6 border-t border-[#D0D5DA] pt-5">
            <button
              type="button"
              onClick={handleSeedSampleData}
              disabled={seeding}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0F5278] px-6 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {seeding ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Seeding Café Database...
                </>
              ) : (
                <>
                  <Database className="h-4 w-4" />
                  {isAlreadySeeded
                    ? "Ensure Default Sample Data"
                    : "Seed Sample Café Data"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}