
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
import "./InventoryManager.css";

const UNIT_OPTIONS = ["g", "ml", "pcs", "oz", "shots"];

const InventoryManager = ({ inventoryItems = [], onRefresh }) => {
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterMode, setFilterMode] = useState("all");

  const [showAddForm, setShowAddForm] = useState(false);
  const [adding, setAdding] = useState(false);

  const [newItem, setNewItem] = useState({
    name: "",
    unit: "g",
    current_stock: "",
    low_stock_threshold: "",
  });

  const [restockTarget, setRestockTarget] = useState(null);
  const [restockAmount, setRestockAmount] = useState("");
  const [processingId, setProcessingId] = useState(null);

  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    unit: "",
    current_stock: "",
    low_stock_threshold: "",
  });
  const [savingEdit, setSavingEdit] = useState(false);

  const lowStockCount = useMemo(() => {
    return inventoryItems.filter(
      (item) =>
        Number(item.current_stock) <=
        Number(item.low_stock_threshold)
    ).length;
  }, [inventoryItems]);

  const filteredItems = useMemo(() => {
    return inventoryItems.filter((item) => {
      const matchesSearch = item.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      const isLowStock =
        Number(item.current_stock) <=
        Number(item.low_stock_threshold);

      const matchesFilter =
        filterMode === "all" || isLowStock;

      return matchesSearch && matchesFilter;
    });
  }, [inventoryItems, searchTerm, filterMode]);

  const handleAddIngredient = async (e) => {
    e.preventDefault();

    if (!newItem.name.trim()) {
      showToast("Please enter an ingredient name.", "error");
      return;
    }

    if (
      newItem.current_stock === "" ||
      newItem.low_stock_threshold === ""
    ) {
      showToast("Please complete the stock fields.", "error");
      return;
    }

    setAdding(true);

    try {
      const { error } = await supabase
        .from("inventory_items")
        .insert([
          {
            name: newItem.name.trim(),
            unit: newItem.unit,
            current_stock: Number(newItem.current_stock),
            low_stock_threshold: Number(
              newItem.low_stock_threshold
            ),
          },
        ]);

      if (error) {
        if (error.code === "23505") {
          showToast(
            "This ingredient already exists.",
            "error"
          );
        } else {
          throw error;
        }
      } else {
        showToast("Ingredient added successfully!", "success");

        setNewItem({
          name: "",
          unit: "g",
          current_stock: "",
          low_stock_threshold: "",
        });

        setShowAddForm(false);
        await onRefresh?.();
      }
    } catch (error) {
      console.error("Add ingredient error:", error);
      showToast("Unable to add ingredient.", "error");
    } finally {
      setAdding(false);
    }
  };

  const handleRestock = async (item) => {
    const amount = Number(restockAmount);

    if (!amount || amount <= 0) {
      showToast("Enter a valid restock amount.", "error");
      return;
    }

    setProcessingId(item.id);

    try {
      const updatedStock =
        Number(item.current_stock) + amount;

      const { error } = await supabase
        .from("inventory_items")
        .update({
          current_stock: updatedStock,
          updated_at: new Date().toISOString(),
        })
        .eq("id", item.id);

      if (error) throw error;

      showToast("Stock updated successfully!", "success");

      setRestockTarget(null);
      setRestockAmount("");
      await onRefresh?.();
    } catch (error) {
      console.error("Restock error:", error);
      showToast("Unable to update stock.", "error");
    } finally {
      setProcessingId(null);
    }
  };

  const openEditModal = (item) => {
    setEditingItem(item);

    setEditForm({
      name: item.name,
      unit: item.unit,
      current_stock: item.current_stock,
      low_stock_threshold: item.low_stock_threshold,
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();

    if (!editForm.name.trim()) {
      showToast("Ingredient name is required.", "error");
      return;
    }

    setSavingEdit(true);

    try {
      const { error } = await supabase
        .from("inventory_items")
        .update({
          name: editForm.name.trim(),
          unit: editForm.unit,
          current_stock: Number(editForm.current_stock),
          low_stock_threshold: Number(
            editForm.low_stock_threshold
          ),
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingItem.id);

      if (error) throw error;

      showToast("Ingredient updated successfully!", "success");

      setEditingItem(null);
      await onRefresh?.();
    } catch (error) {
      console.error("Edit ingredient error:", error);
      showToast("Unable to update ingredient.", "error");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteIngredient = async (item) => {
    const confirmed = window.confirm(
      `Delete "${item.name}" from inventory?`
    );

    if (!confirmed) return;

    setProcessingId(item.id);

    try {
      const { error } = await supabase
        .from("inventory_items")
        .delete()
        .eq("id", item.id);

      if (error) {
        if (error.code === "23503") {
          showToast(
            "This ingredient is linked to a recipe and cannot be deleted.",
            "error"
          );
        } else {
          throw error;
        }
      } else {
        showToast("Ingredient deleted.", "success");
        await onRefresh?.();
      }
    } catch (error) {
      console.error("Delete ingredient error:", error);
      showToast("Unable to delete ingredient.", "error");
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
    <div className="inventory-manager space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">
            Inventory Management
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage ingredients, stock levels, and supplies.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#214371] px-5 py-3 font-semibold text-white shadow-md hover:bg-[#184E77]"
        >
          <Plus size={18} />
          Add Ingredient
        </button>
      </div>

      {/* Inventory Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="inventory-panel flex items-center gap-4 p-5">
          <div className="rounded-xl bg-[#E2E2E6] p-3 text-[#214371]">
            <PackagePlus size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">
              Total Ingredients
            </p>
            <p className="text-2xl font-bold text-[#214371]">
              {inventoryItems.length}
            </p>
          </div>
        </div>

        <div className="inventory-panel flex items-center gap-4 p-5">
          <div className="rounded-xl bg-[#FCE8DF] p-3 text-[#C96F50]">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">
              Low Stock Items
            </p>
            <p className="text-2xl font-bold text-[#C96F50]">
              {lowStockCount}
            </p>
          </div>
        </div>
      </div>

      {/* Add Ingredient Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddIngredient}
          className="inventory-panel space-y-4 p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold">
              Add New Ingredient
            </h3>

            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-semibold">
                Ingredient Name
              </label>
              <input
                type="text"
                value={newItem.name}
                onChange={(e) =>
                  setNewItem({
                    ...newItem,
                    name: e.target.value,
                  })
                }
                placeholder="e.g. Coffee Beans"
                className="w-full px-3 py-2.5"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Unit
              </label>
              <select
                value={newItem.unit}
                onChange={(e) =>
                  setNewItem({
                    ...newItem,
                    unit: e.target.value,
                  })
                }
                className="w-full px-3 py-2.5"
              >
                {UNIT_OPTIONS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Current Stock
              </label>
              <input
                type="number"
                min="0"
                value={newItem.current_stock}
                onChange={(e) =>
                  setNewItem({
                    ...newItem,
                    current_stock: e.target.value,
                  })
                }
                placeholder="0"
                className="w-full px-3 py-2.5"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Low Stock Threshold
              </label>
              <input
                type="number"
                min="0"
                value={newItem.low_stock_threshold}
                onChange={(e) =>
                  setNewItem({
                    ...newItem,
                    low_stock_threshold: e.target.value,
                  })
                }
                placeholder="200"
                className="w-full px-3 py-2.5"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={adding}
              className="flex items-center gap-2 rounded-xl bg-[#4A2413] px-5 py-2.5 font-semibold text-white hover:bg-[#2C130B] disabled:opacity-60"
            >
              {adding ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Check size={18} />
              )}
              {adding ? "Adding..." : "Save Ingredient"}
            </button>
          </div>
        </form>
      )}

      {/* Search and Filter */}
      <div className="inventory-panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search ingredients..."
            className="w-full py-2.5 pl-10 pr-4"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFilterMode("all")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${
              filterMode === "all"
                ? "bg-[#214371] text-white"
                : "bg-[#E2E2E6] text-[#214371]"
            }`}
          >
            All Items
          </button>

          <button
            type="button"
            onClick={() => setFilterMode("low")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${
              filterMode === "low"
                ? "bg-[#C96F50] text-white"
                : "bg-[#FCE8DF] text-[#A6422B]"
            }`}
          >
            Low Stock
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="inventory-panel overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th className="text-left">Ingredient</th>
              <th className="text-left">Stock</th>
              <th className="text-left">Threshold</th>
              <th className="text-left">Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan="5" className="py-10 text-center">
                  <div className="flex flex-col items-center gap-2 text-gray-400">
                    <PackagePlus size={32} />
                    <p>No ingredients found.</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredItems.map((item) => {
                const isLowStock =
                  Number(item.current_stock) <=
                  Number(item.low_stock_threshold);

                return (
                  <tr key={item.id}>
                    <td>
                      <p className="font-semibold">
                        {item.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        Unit: {item.unit}
                      </p>
                    </td>

                    <td className="font-semibold">
                      {item.current_stock} {item.unit}
                    </td>

                    <td>
                      {item.low_stock_threshold} {item.unit}
                    </td>

                    <td>
                      {isLowStock ? (
                        <span className="low-stock inline-flex items-center gap-1">
                          <AlertTriangle size={13} />
                          Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                          <CheckCircle2 size={13} />
                          In Stock
                        </span>
                      )}
                    </td>

                    <td>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setRestockTarget(item);
                            setRestockAmount(
                              String(getQuickStep(item.unit))
                            );
                          }}
                          title="Restock"
                          className="rounded-lg bg-[#E2E2E6] p-2 text-[#214371] hover:bg-[#D0D5DA]"
                        >
                          <PackagePlus size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          title="Edit"
                          className="rounded-lg bg-[#F3F1EC] p-2 text-[#4A2413] hover:bg-[#E8DED2]"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteIngredient(item)
                          }
                          disabled={processingId === item.id}
                          title="Delete"
                          className="rounded-lg bg-[#FCE8DF] p-2 text-[#C96F50] hover:bg-[#F5D5C8] disabled:opacity-50"
                        >
                          {processingId === item.id ? (
                            <Loader2
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Restock Modal */}
      {restockTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="inventory-modal w-full max-w-md space-y-5 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">
                Restock Ingredient
              </h3>

              <button
                type="button"
                onClick={() => {
                  setRestockTarget(null);
                  setRestockAmount("");
                }}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="rounded-xl bg-[#F3F1EC] p-4">
              <p className="font-semibold text-[#4A2413]">
                {restockTarget.name}
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Current stock: {restockTarget.current_stock}{" "}
                {restockTarget.unit}
              </p>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Amount to Add ({restockTarget.unit})
              </label>
              <input
                type="number"
                min="1"
                value={restockAmount}
                onChange={(e) =>
                  setRestockAmount(e.target.value)
                }
                className="w-full px-3 py-2.5"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setRestockTarget(null);
                  setRestockAmount("");
                }}
                className="rounded-xl bg-gray-100 px-4 py-2.5 font-semibold text-gray-600"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => handleRestock(restockTarget)}
                disabled={processingId === restockTarget.id}
                className="flex items-center gap-2 rounded-xl bg-[#214371] px-4 py-2.5 font-semibold text-white disabled:opacity-60"
              >
                {processingId === restockTarget.id ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Check size={16} />
                )}
                Confirm Restock
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveEdit}
            className="inventory-modal w-full max-w-lg space-y-4 p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">
                Edit Ingredient
              </h3>

              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Ingredient Name
              </label>
              <input
                type="text"
                value={editForm.name}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    name: e.target.value,
                  })
                }
                className="w-full px-3 py-2.5"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Unit
                </label>
                <select
                  value={editForm.unit}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      unit: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2.5"
                >
                  {UNIT_OPTIONS.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Current Stock
                </label>
                <input
                  type="number"
                  min="0"
                  value={editForm.current_stock}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      current_stock: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2.5"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Threshold
                </label>
                <input
                  type="number"
                  min="0"
                  value={editForm.low_stock_threshold}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      low_stock_threshold: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2.5"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-xl bg-gray-100 px-4 py-2.5 font-semibold text-gray-600"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={savingEdit}
                className="flex items-center gap-2 rounded-xl bg-[#4A2413] px-5 py-2.5 font-semibold text-white hover:bg-[#2C130B] disabled:opacity-60"
              >
                {savingEdit ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Check size={16} />
                )}
                {savingEdit ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default InventoryManager;
