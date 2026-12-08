import React, { useState, useMemo } from "react";
import {
  Plus,
  Search,
  AlertTriangle,
  CheckCircle2,
  PackagePlus,
  Pencil,
  Trash2,
  X,
  Check,
  Loader2,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useToast } from "../../context/ToastContext";

const UNIT_OPTIONS = ["g", "ml", "pcs", "oz", "shots"];

export default function InventoryManager({ inventoryItems, onRefresh }) {
  const { showToast } = useToast();

  // Filter & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [filterMode, setFilterMode] = useState("all"); // 'all' | 'low'

  // Add New Ingredient Form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({
    name: "",
    unit: "g",
    current_stock: "",
    low_stock_threshold: "100",
  });
  const [adding, setAdding] = useState(false);

  // Quick Custom Restock Row State
  const [restockTargetId, setRestockTargetId] = useState(null);
  const [restockDelta, setRestockDelta] = useState("");
  const [processingId, setProcessingId] = useState(null);

  // Edit Modal State
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    unit: "g",
    current_stock: "",
    low_stock_threshold: "",
  });
  const [savingEdit, setSavingEdit] = useState(false);

  const filteredItems = useMemo(() => {
    return inventoryItems.filter((item) => {
      const matchesSearch = item.name
        .toLowerCase()
        .includes(searchTerm.trim().toLowerCase());
      const isLow =
        Number(item.current_stock) <= Number(item.low_stock_threshold);
      const matchesFilter = filterMode === "all" || isLow;
      return matchesSearch && matchesFilter;
    });
  }, [inventoryItems, searchTerm, filterMode]);

  const lowStockCount = useMemo(
    () =>
      inventoryItems.filter(
        (i) => Number(i.current_stock) <= Number(i.low_stock_threshold)
      ).length,
    [inventoryItems]
  );

  // Create New Ingredient
  const handleAddIngredient = async (e) => {
    e.preventDefault();
    if (!supabase || adding) return;

    const cleanName = newItem.name.trim();
    const stockNum = Number(newItem.current_stock);
    const thresholdNum = Number(newItem.low_stock_threshold);

    if (!cleanName) {
      showToast({
        title: "Ingredient Name Required",
        message: "Enter a descriptive name such as Espresso Beans or Oat Milk.",
        type: "error",
      });
      return;
    }

    if (Number.isNaN(stockNum) || stockNum < 0) {
      showToast({
        title: "Invalid Starting Stock",
        message: "Starting stock must be 0 or greater.",
        type: "error",
      });
      return;
    }

    if (Number.isNaN(thresholdNum) || thresholdNum < 0) {
      showToast({
        title: "Invalid Alert Threshold",
        message: "Low-stock threshold must be 0 or greater.",
        type: "error",
      });
      return;
    }

    setAdding(true);
    try {
      const { error } = await supabase.from("inventory_items").insert([
        {
          name: cleanName,
          unit: newItem.unit,
          current_stock: stockNum,
          low_stock_threshold: thresholdNum,
        },
      ]);

      if (error) throw error;

      showToast({
        title: "Ingredient Added",
        message: `${cleanName} (${stockNum} ${newItem.unit}) added to inventory.`,
        type: "success",
      });

      setNewItem({
        name: "",
        unit: "g",
        current_stock: "",
        low_stock_threshold: "100",
      });
      setShowAddForm(false);
      await onRefresh();
    } catch (err) {
      console.error("[Doc’s Coffee] Add ingredient failed:", err);
      showToast({
        title: "Could Not Add Ingredient",
        message:
          err.code === "23505"
            ? "An ingredient with this name already exists."
            : err.message,
        type: "error",
      });
    } finally {
      setAdding(false);
    }
  };

  // Increment Stock (+ quick restock or custom amount)
  const handleRestock = async (item, amountToAdd) => {
    if (!supabase || processingId) return;
    const increment = Number(amountToAdd);
    if (Number.isNaN(increment) || increment <= 0) {
      showToast({
        title: "Enter a Positive Amount",
        message: "Specify how much stock to add.",
        type: "error",
      });
      return;
    }

    setProcessingId(item.id);
    try {
      const updatedStock = Number(item.current_stock) + increment;
      const { error } = await supabase
        .from("inventory_items")
        .update({
          current_stock: updatedStock,
          updated_at: new Date().toISOString(),
        })
        .eq("id", item.id);

      if (error) throw error;

      showToast({
        title: "Stock Restocked",
        message: `Added +${increment} ${item.unit} to ${item.name} (New total: ${updatedStock} ${item.unit}).`,
        type: "success",
      });

      setRestockTargetId(null);
      setRestockDelta("");
      await onRefresh();
    } catch (err) {
      console.error("[Doc’s Coffee] Restock failed:", err);
      showToast({
        title: "Restock Failed",
        message: err.message,
        type: "error",
      });
    } finally {
      setProcessingId(null);
    }
  };

  // Open Edit Modal
  const openEditModal = (item) => {
    setEditingItem(item);
    setEditForm({
      name: item.name,
      unit: item.unit,
      current_stock: String(item.current_stock),
      low_stock_threshold: String(item.low_stock_threshold),
    });
  };

  // Save Direct Edit
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!supabase || !editingItem || savingEdit) return;

    const cleanName = editForm.name.trim();
    const stockNum = Number(editForm.current_stock);
    const thresholdNum = Number(editForm.low_stock_threshold);

    if (!cleanName || Number.isNaN(stockNum) || stockNum < 0 || Number.isNaN(thresholdNum) || thresholdNum < 0) {
      showToast({
        title: "Invalid Values",
        message: "Ensure name is filled and stock/threshold are non-negative numbers.",
        type: "error",
      });
      return;
    }

    setSavingEdit(true);
    try {
      const { error } = await supabase
        .from("inventory_items")
        .update({
          name: cleanName,
          unit: editForm.unit,
          current_stock: stockNum,
          low_stock_threshold: thresholdNum,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingItem.id);

      if (error) throw error;

      showToast({
        title: "Ingredient Updated",
        message: `${cleanName} has been updated.`,
        type: "success",
      });

      setEditingItem(null);
      await onRefresh();
    } catch (err) {
      console.error("[Doc’s Coffee] Update ingredient failed:", err);
      showToast({
        title: "Update Failed",
        message: err.message,
        type: "error",
      });
    } finally {
      setSavingEdit(false);
    }
  };

  // Delete Unused Ingredient
  const handleDeleteIngredient = async (item) => {
    if (!supabase || processingId) return;
    setProcessingId(item.id);

    try {
      const { error } = await supabase
        .from("inventory_items")
        .delete()
        .eq("id", item.id);

      if (error) throw error;

      showToast({
        title: "Ingredient Removed",
        message: `${item.name} was deleted from inventory.`,
        type: "info",
      });

      await onRefresh();
    } catch (err) {
      console.error("[Doc’s Coffee] Delete ingredient failed:", err);
      showToast({
        title: "Cannot Delete Ingredient",
        message:
          err.code === "23503"
            ? `"${item.name}" is currently linked to one or more menu item recipes. Remove it from those recipes first.`
            : err.message,
        type: "error",
      });
    } finally {
      setProcessingId(null);
    }
  };

  const getQuickStep = (unit) => {
    if (unit === "g" || unit === "ml") return 500;
    if (unit === "oz") return 16;
    return 10;
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar: Search, Low-Stock Filter & Add Button */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-5 shadow-2xs lg:flex-row lg:items-center">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search Input */}
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#426680]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search ingredients..."
              className="w-full rounded-full border border-[#D0D5DA] bg-[#F5F6F7] py-2 pr-4 pl-10 text-xs font-medium text-[#2B1608] placeholder:text-[#7A5036]/60 sm:text-sm"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterMode("all")}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                filterMode === "all"
                  ? "bg-[#0F5278] text-[#FFFFFF]"
                  : "border border-[#D0D5DA] bg-[#F5F6F7] text-[#2B1608] hover:border-[#426680]"
              }`}
            >
              All ({inventoryItems.length})
            </button>

            <button
              type="button"
              onClick={() => setFilterMode("low")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                filterMode === "low"
                  ? "bg-[#0F5278] text-[#FFFFFF]"
                  : "bg-[#A8CBE0]/65 text-[#2B1608] hover:bg-[#A8CBE0]"
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Low Stock ({lowStockCount})
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0F5278] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680] sm:text-sm"
        >
          {showAddForm ? (
            <>
              <X className="h-4 w-4" />
              Close Form
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Add Raw Ingredient
            </>
          )}
        </button>
      </div>

      {/* Collapsible Add New Ingredient Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddIngredient}
          className="animate-page-enter rounded-2xl border border-[#426680] bg-[#FFFFFF] p-6 shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-[#D0D5DA] pb-3">
            <h3 className="font-editorial text-2xl font-semibold text-[#2B1608]">
              New Raw Ingredient
            </h3>
            <span className="text-xs text-[#7A5036]">
              Available immediately in the Menu Recipe Builder
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <label className="block text-xs font-semibold text-[#2B1608]">
                Ingredient Name *
              </label>
              <input
                type="text"
                value={newItem.name}
                onChange={(e) =>
                  setNewItem({ ...newItem, name: e.target.value })
                }
                placeholder="e.g., Almond Milk, Dark Cacao Ganache"
                className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-sm text-[#2B1608]"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-[#2B1608]">
                Unit *
              </label>
              <select
                value={newItem.unit}
                onChange={(e) =>
                  setNewItem({ ...newItem, unit: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-2 text-sm text-[#2B1608]"
              >
                {UNIT_OPTIONS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-[#2B1608]">
                Starting Stock *
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={newItem.current_stock}
                onChange={(e) =>
                  setNewItem({ ...newItem, current_stock: e.target.value })
                }
                placeholder="1000"
                className="tabular-prices mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-sm text-[#2B1608]"
              />
            </div>

            <div className="lg:col-span-3">
              <label className="block text-xs font-semibold text-[#2B1608]">
                Low-Stock Threshold *
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={newItem.low_stock_threshold}
                onChange={(e) =>
                  setNewItem({
                    ...newItem,
                    low_stock_threshold: e.target.value,
                  })
                }
                placeholder="200"
                className="tabular-prices mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-sm text-[#2B1608]"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-full border border-[#D0D5DA] bg-[#FFFFFF] px-5 py-2 text-xs font-semibold text-[#2B1608] hover:border-[#426680]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={adding}
              className="inline-flex items-center gap-2 rounded-full bg-[#0F5278] px-6 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680] disabled:opacity-65"
            >
              {adding ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Save Ingredient
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Inventory Ledger Table / Cards */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-12 text-center">
          <p className="font-editorial text-2xl font-semibold text-[#2B1608]">
            No matching inventory ingredients
          </p>
          <p className="mt-1.5 text-sm text-[#7A5036]">
            {inventoryItems.length === 0
              ? "Click “Add Raw Ingredient” above or use the Sample Data Seeder in Overview."
              : "Adjust your search query or clear the Low Stock filter."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#D0D5DA] bg-[#F5F6F7] text-[11px] font-semibold tracking-wider text-[#7A5036] uppercase">
                  <th className="px-6 py-4">Ingredient</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Current Stock</th>
                  <th className="px-6 py-4">Alert Threshold</th>
                  <th className="px-6 py-4 text-right">Quick Restock &amp; Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D0D5DA]">
                {filteredItems.map((item) => {
                  const isLow =
                    Number(item.current_stock) <=
                    Number(item.low_stock_threshold);
                  const quickStep = getQuickStep(item.unit);
                  const isBusy = processingId === item.id;

                  return (
                    <tr
                      key={item.id}
                      className={`transition-colors ${
                        isLow ? "bg-[#A8CBE0]/15" : "hover:bg-[#F5F6F7]/70"
                      }`}
                    >
                      {/* Name */}
                      <td className="px-6 py-4 font-semibold text-[#2B1608]">
                        {item.name}
                      </td>

                      {/* Status Badge */}
                      <td className="px-6 py-4">
                        {isLow ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#A8CBE0]/85 px-3 py-1 text-xs font-semibold text-[#2B1608]">
                            <AlertTriangle className="h-3.5 w-3.5 text-[#0F5278]" />
                            Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-1 text-xs font-medium text-[#426680]">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#0F5278]" />
                            Optimal
                          </span>
                        )}
                      </td>

                      {/* Current Stock */}
                      <td className="tabular-prices px-6 py-4">
                        <span className="rounded-lg border border-[#D0D5DA] bg-[#FFFFFF] px-3 py-1 font-bold text-[#2B1608]">
                          {Number(item.current_stock)} {item.unit}
                        </span>
                      </td>

                      {/* Threshold */}
                      <td className="tabular-prices px-6 py-4 text-xs font-medium text-[#7A5036]">
                        {Number(item.low_stock_threshold)} {item.unit}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          {restockTargetId === item.id ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                min="1"
                                step="any"
                                value={restockDelta}
                                onChange={(e) =>
                                  setRestockDelta(e.target.value)
                                }
                                placeholder={`+${quickStep}`}
                                className="tabular-prices w-24 rounded-lg border border-[#426680] bg-[#FFFFFF] px-2.5 py-1 text-xs font-semibold text-[#2B1608]"
                              />
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleRestock(item, restockDelta)
                                }
                                className="rounded-lg bg-[#0F5278] px-2.5 py-1 text-xs font-semibold text-[#FFFFFF] hover:bg-[#426680]"
                              >
                                Add
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRestockTargetId(null);
                                  setRestockDelta("");
                                }}
                                className="rounded-lg border border-[#D0D5DA] bg-[#FFFFFF] p-1 text-[#7A5036] hover:text-[#2B1608]"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleRestock(item, quickStep)}
                                title={`Quick add +${quickStep} ${item.unit}`}
                                className="tabular-prices inline-flex items-center gap-1 rounded-full bg-[#0F5278] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680] disabled:opacity-50"
                              >
                                <Plus className="h-3 w-3" />
                                {quickStep} {item.unit}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setRestockTargetId(item.id);
                                  setRestockDelta("");
                                }}
                                title="Custom restock amount"
                                className="inline-flex items-center gap-1 rounded-full border border-[#426680] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#0F5278] transition-colors hover:bg-[#F5F6F7]"
                              >
                                <PackagePlus className="h-3.5 w-3.5" />
                                Restock
                              </button>
                            </>
                          )}

                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            aria-label={`Edit ${item.name}`}
                            className="rounded-lg border border-[#D0D5DA] bg-[#FFFFFF] p-1.5 text-[#2B1608] transition-colors hover:border-[#426680] hover:text-[#0F5278]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDeleteIngredient(item)}
                            aria-label={`Delete ${item.name}`}
                            className="rounded-lg border border-[#D0D5DA] bg-[#FFFFFF] p-1.5 text-[#7A5036] transition-colors hover:border-[#7A5036] hover:text-[#2B1608] disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Ingredient Modal */}
      {editingItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-inv-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1608]/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-xl sm:p-7">
            <div className="flex items-center justify-between border-b border-[#D0D5DA] pb-3">
              <h3
                id="edit-inv-title"
                className="font-editorial text-2xl font-semibold text-[#2B1608]"
              >
                Edit Ingredient
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-full border border-[#D0D5DA] p-1.5 text-[#2B1608] hover:border-[#426680]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#2B1608]">
                  Ingredient Name
                </label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-sm text-[#2B1608]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#2B1608]">
                    Unit
                  </label>
                  <select
                    value={editForm.unit}
                    onChange={(e) =>
                      setEditForm({ ...editForm, unit: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-2 text-sm text-[#2B1608]"
                  >
                    {UNIT_OPTIONS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2B1608]">
                    Exact Stock
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={editForm.current_stock}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        current_stock: e.target.value,
                      })
                    }
                    className="tabular-prices mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-2 text-sm text-[#2B1608]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2B1608]">
                    Alert Level
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={editForm.low_stock_threshold}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        low_stock_threshold: e.target.value,
                      })
                    }
                    className="tabular-prices mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-2 text-sm text-[#2B1608]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="rounded-full border border-[#D0D5DA] bg-[#FFFFFF] px-5 py-2 text-xs font-semibold text-[#2B1608]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0F5278] px-6 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#426680] disabled:opacity-65"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}