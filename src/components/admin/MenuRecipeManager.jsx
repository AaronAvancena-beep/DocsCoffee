import React, { useState, useMemo } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Check,
  Loader2,
  FlaskConical,
  Star,
  AlertTriangle,
  CheckCircle2,
  Tag,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useToast } from "../../context/ToastContext";

const DEFAULT_CATEGORIES = [
  "Signature Espresso",
  "Hand-Poured Single Origins",
  "Cold Brews & Botanicals",
  "Artisanal Pastries & Brunch",
];

const PRESET_TAGS = [
  "Signature",
  "V",
  "GF",
  "Oat Option",
  "Single Origin",
  "House Baked",
];

export default function MenuRecipeManager({
  menuItems,
  inventoryItems,
  onRefresh,
}) {
  const { showToast } = useToast();

  // Filter & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);

  // Add / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);

  // Form Fields
  const [name, setName] = useState("");
  const [category, setCategory] = useState(DEFAULT_CATEGORIES[0]);
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState([]);
  const [customTag, setCustomTag] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  // Recipe Builder Rows: [{ inventory_item_id, quantity_required }]
  const [recipeRows, setRecipeRows] = useState([]);

  const availableCategories = useMemo(() => {
    const set = new Set(DEFAULT_CATEGORIES);
    menuItems.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return Array.from(set);
  }, [menuItems]);

  const filteredMenu = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchTerm.trim().toLowerCase()) ||
        (item.description || "")
          .toLowerCase()
          .includes(searchTerm.trim().toLowerCase());
      const matchesCategory =
        categoryFilter === "all" || item.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [menuItems, searchTerm, categoryFilter]);

  const openCreateModal = () => {
    setEditingItem(null);
    setName("");
    setCategory(DEFAULT_CATEGORIES[0]);
    setPrice("");
    setDescription("");
    setTags([]);
    setCustomTag("");
    setIsAvailable(true);
    setIsFeatured(false);
    setRecipeRows([]);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setName(item.name);
    setCategory(item.category || DEFAULT_CATEGORIES[0]);
    setPrice(String(item.price));
    setDescription(item.description || "");
    setTags(Array.isArray(item.tags) ? [...item.tags] : []);
    setCustomTag("");
    setIsAvailable(Boolean(item.is_available));
    setIsFeatured(Boolean(item.is_featured));

    const existingRecipes = (item.menu_item_recipes || []).map((r) => ({
      inventory_item_id: r.inventory_item_id || r.inventory_items?.id || "",
      quantity_required: String(r.quantity_required),
    }));
    setRecipeRows(existingRecipes);
    setModalOpen(true);
  };

  const toggleTag = (tagLabel) => {
    setTags((prev) =>
      prev.includes(tagLabel)
        ? prev.filter((t) => t !== tagLabel)
        : [...prev, tagLabel]
    );
  };

  const handleAddCustomTag = () => {
    const clean = customTag.trim();
    if (!clean) return;
    if (!tags.includes(clean)) {
      setTags((prev) => [...prev, clean]);
    }
    setCustomTag("");
  };

  // Recipe Builder Row Handlers
  const handleAddRecipeRow = () => {
    if (inventoryItems.length === 0) {
      showToast({
        title: "No Inventory Ingredients Yet",
        message: "Add raw ingredients in Inventory Manager before linking a recipe.",
        type: "info",
      });
      return;
    }

    const usedIds = new Set(recipeRows.map((r) => r.inventory_item_id));
    const nextAvailable = inventoryItems.find((inv) => !usedIds.has(inv.id));

    if (!nextAvailable) {
      showToast({
        title: "All Ingredients Linked",
        message: "Every available inventory ingredient is already in this recipe.",
        type: "info",
      });
      return;
    }

    setRecipeRows((prev) => [
      ...prev,
      { inventory_item_id: nextAvailable.id, quantity_required: "" },
    ]);
  };

  const handleRecipeRowChange = (index, field, value) => {
    setRecipeRows((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
  };

  const handleRemoveRecipeRow = (index) => {
    setRecipeRows((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Save Menu Item + Sync Recipe Rows
  const handleSaveMenuItem = async (e) => {
    e.preventDefault();
    if (!supabase || saving) return;

    const cleanName = name.trim();
    const numericPrice = Number(price);

    if (!cleanName) {
      showToast({
        title: "Item Name Required",
        message: "Enter the name of the drink or pastry.",
        type: "error",
      });
      return;
    }

    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      showToast({
        title: "Invalid Price",
        message: "Enter a valid non-negative price.",
        type: "error",
      });
      return;
    }

    // Validate recipe rows
    const validRecipes = [];
    const seenInvIds = new Set();

    for (const row of recipeRows) {
      if (!row.inventory_item_id) continue;
      const qty = Number(row.quantity_required);
      if (Number.isNaN(qty) || qty <= 0) {
        showToast({
          title: "Invalid Recipe Quantity",
          message: "Each linked ingredient must require a quantity greater than 0.",
          type: "error",
        });
        return;
      }
      if (seenInvIds.has(row.inventory_item_id)) {
        showToast({
          title: "Duplicate Recipe Ingredient",
          message: "Combine duplicate ingredients into a single recipe row.",
          type: "error",
        });
        return;
      }
      seenInvIds.add(row.inventory_item_id);
      validRecipes.push({
        inventory_item_id: row.inventory_item_id,
        quantity_required: qty,
      });
    }

    setSaving(true);
    try {
      let targetMenuId = editingItem?.id;

      const menuPayload = {
        name: cleanName,
        category: category.trim() || DEFAULT_CATEGORIES[0],
        price: numericPrice,
        description: description.trim(),
        tags,
        is_available: isAvailable,
        is_featured: isFeatured,
      };

      if (editingItem) {
        const { error: updateErr } = await supabase
          .from("menu_items")
          .update(menuPayload)
          .eq("id", editingItem.id);

        if (updateErr) throw updateErr;
      } else {
        const { data: inserted, error: insertErr } = await supabase
          .from("menu_items")
          .insert([menuPayload])
          .select("id")
          .single();

        if (insertErr) throw insertErr;
        targetMenuId = inserted.id;
      }

      // Replace recipe links cleanly for targetMenuId
      const { error: delRecipeErr } = await supabase
        .from("menu_item_recipes")
        .delete()
        .eq("menu_item_id", targetMenuId);

      if (delRecipeErr) throw delRecipeErr;

      if (validRecipes.length > 0) {
        const rowsToInsert = validRecipes.map((r) => ({
          menu_item_id: targetMenuId,
          inventory_item_id: r.inventory_item_id,
          quantity_required: r.quantity_required,
        }));

        const { error: insRecipeErr } = await supabase
          .from("menu_item_recipes")
          .insert(rowsToInsert);

        if (insRecipeErr) throw insRecipeErr;
      }

      showToast({
        title: editingItem ? "Menu Item Updated" : "Menu Item Created",
        message: `${cleanName} saved with ${validRecipes.length} linked recipe ${
          validRecipes.length === 1 ? "ingredient" : "ingredients"
        }.`,
        type: "success",
      });

      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      console.error("[Doc’s Coffee] Save menu item failed:", err);
      showToast({
        title: "Save Failed",
        message: err.message,
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  // Quick Toggle Availability
  const handleToggleAvailable = async (item) => {
    if (!supabase || busyId) return;
    setBusyId(item.id);
    try {
      const nextState = !item.is_available;
      const { error } = await supabase
        .from("menu_items")
        .update({ is_available: nextState })
        .eq("id", item.id);

      if (error) throw error;

      showToast({
        title: nextState ? "Marked Available" : "Marked Sold Out",
        message: `${item.name} is now ${nextState ? "orderable" : "hidden from ordering"}.`,
        type: "info",
        duration: 2600,
      });

      await onRefresh();
    } catch (err) {
      showToast({ title: "Toggle Failed", message: err.message, type: "error" });
    } finally {
      setBusyId(null);
    }
  };

  // Quick Toggle Featured
  const handleToggleFeatured = async (item) => {
    if (!supabase || busyId) return;
    setBusyId(item.id);
    try {
      const nextState = !item.is_featured;
      const { error } = await supabase
        .from("menu_items")
        .update({ is_featured: nextState })
        .eq("id", item.id);

      if (error) throw error;
      await onRefresh();
    } catch (err) {
      showToast({ title: "Update Failed", message: err.message, type: "error" });
    } finally {
      setBusyId(null);
    }
  };

  // Delete Menu Item
  const handleDeleteItem = async (item) => {
    if (!supabase || busyId) return;
    setBusyId(item.id);
    try {
      const { error } = await supabase
        .from("menu_items")
        .delete()
        .eq("id", item.id);

      if (error) throw error;

      showToast({
        title: "Menu Item Removed",
        message: `${item.name} has been deleted.`,
        type: "info",
      });

      await onRefresh();
    } catch (err) {
      showToast({ title: "Delete Failed", message: err.message, type: "error" });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-5 shadow-2xs lg:flex-row lg:items-center">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#426680]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search drinks or pastries..."
              className="w-full rounded-full border border-[#D0D5DA] bg-[#F5F6F7] py-2 pr-4 pl-10 text-xs font-medium text-[#2B1608] placeholder:text-[#7A5036]/60 sm:text-sm"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by menu category"
            className="rounded-full border border-[#D0D5DA] bg-[#F5F6F7] px-4 py-2 text-xs font-semibold text-[#2B1608] sm:text-sm"
          >
            <option value="all">All Categories ({menuItems.length})</option>
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0F5278] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680] sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          Add Menu Item &amp; Recipe
        </button>
      </div>

      {/* Menu Cards Grid */}
      {filteredMenu.length === 0 ? (
        <div className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-12 text-center">
          <p className="font-editorial text-2xl font-semibold text-[#2B1608]">
            No menu items found
          </p>
          <p className="mt-1.5 text-sm text-[#7A5036]">
            {menuItems.length === 0
              ? "Click “Add Menu Item & Recipe” or use the Sample Data Seeder in Overview."
              : "Try clearing your search or category filter."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filteredMenu.map((item) => {
            const recipes = item.menu_item_recipes || [];
            const hasDepletedIngredient = recipes.some((r) => {
              const stock = Number(r.inventory_items?.current_stock || 0);
              return stock < Number(r.quantity_required || 0);
            });
            const effectivelySoldOut = !item.is_available || hasDepletedIngredient;

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-2xs transition-all hover:border-[#426680]"
              >
                <div>
                  {/* Top Row: Category + Price */}
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[11px] font-semibold tracking-wider text-[#7A5036] uppercase">
                        {item.category}
                      </span>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <h3 className="font-editorial text-2xl font-semibold text-[#2B1608]">
                          {item.name}
                        </h3>
                        {item.is_featured && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#A8CBE0]/75 px-2.5 py-0.5 text-[10px] font-bold text-[#2B1608] uppercase">
                            <Star className="h-2.5 w-2.5 fill-[#0F5278] text-[#0F5278]" />
                            Featured
                          </span>
                        )}
                      </div>
                    </div>

                    <span className="tabular-prices rounded-lg border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-1 text-base font-bold text-[#2B1608]">
                      ${Number(item.price).toFixed(2)}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="mt-2.5 text-sm leading-relaxed text-[#7A5036]">
                    {item.description}
                  </p>

                  {/* Recipe Bill of Materials Box */}
                  <div className="mt-4 rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] p-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#2B1608]">
                        <FlaskConical className="h-3.5 w-3.5 text-[#0F5278]" />
                        Recipe Deduction Per Serving
                      </span>
                      <span className="text-[11px] text-[#7A5036]">
                        {recipes.length}{" "}
                        {recipes.length === 1 ? "ingredient" : "ingredients"}
                      </span>
                    </div>

                    {recipes.length === 0 ? (
                      <p className="mt-1.5 text-xs text-[#7A5036]">
                        No ingredients linked yet — click Edit to attach inventory stock.
                      </p>
                    ) : (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {recipes.map((r) => {
                          const inv = r.inventory_items;
                          const stock = Number(inv?.current_stock || 0);
                          const req = Number(r.quantity_required || 0);
                          const isShort = stock < req;

                          return (
                            <span
                              key={r.id || `${item.id}-${inv?.id}`}
                              className={`tabular-prices inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                isShort
                                  ? "border border-[#7A5036]/50 bg-[#FFFFFF] text-[#7A5036]"
                                  : "bg-[#A8CBE0]/65 text-[#2B1608]"
                              }`}
                            >
                              {isShort && (
                                <AlertTriangle className="h-3 w-3 text-[#7A5036]" />
                              )}
                              {req} {inv?.unit || ""} {inv?.name || "Ingredient"}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Controls Bar */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#D0D5DA] pt-4">
                  {/* Status Toggle */}
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleToggleAvailable(item)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      effectivelySoldOut
                        ? "border border-[#7A5036]/45 bg-[#E2E4E6] text-[#7A5036] hover:border-[#0F5278]"
                        : "bg-[#A8CBE0]/75 text-[#2B1608] hover:bg-[#A8CBE0]"
                    }`}
                  >
                    {effectivelySoldOut ? (
                      <>
                        <AlertTriangle className="h-3.5 w-3.5" />
                        {hasDepletedIngredient && item.is_available
                          ? "Sold Out (Low Stock)"
                          : "Marked Sold Out"}
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#0F5278]" />
                        Available on Menu
                      </>
                    )}
                  </button>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleToggleFeatured(item)}
                      title={
                        item.is_featured
                          ? "Remove Featured badge"
                          : "Mark as Featured"
                      }
                      className={`rounded-lg border p-2 transition-colors ${
                        item.is_featured
                          ? "border-[#0F5278] bg-[#A8CBE0]/50 text-[#0F5278]"
                          : "border-[#D0D5DA] bg-[#FFFFFF] text-[#7A5036] hover:border-[#426680]"
                      }`}
                    >
                      <Star className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#426680] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold text-[#0F5278] transition-colors hover:bg-[#0F5278] hover:text-[#FFFFFF]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit &amp; Recipe
                    </button>

                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleDeleteItem(item)}
                      aria-label={`Delete ${item.name}`}
                      className="rounded-lg border border-[#D0D5DA] bg-[#FFFFFF] p-2 text-[#7A5036] transition-colors hover:border-[#7A5036] hover:text-[#2B1608]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* =====================================================================
          ADD / EDIT MENU ITEM + RECIPE BUILDER MODAL
      ====================================================================== */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="menu-recipe-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#2B1608]/50 p-4 backdrop-blur-xs"
        >
          <div className="my-8 w-full max-w-2xl rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-xl sm:p-8">
            <div className="flex items-center justify-between border-b border-[#D0D5DA] pb-4">
              <div>
                <span className="text-[11px] font-semibold tracking-wider text-[#7A5036] uppercase">
                  Menu &amp; Bill-of-Materials Editor
                </span>
                <h3
                  id="menu-recipe-modal-title"
                  className="font-editorial text-2xl font-semibold text-[#2B1608] sm:text-3xl"
                >
                  {editingItem ? `Edit ${editingItem.name}` : "New Menu Item & Recipe"}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-full border border-[#D0D5DA] p-2 text-[#2B1608] hover:border-[#426680]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMenuItem} className="mt-5 space-y-5">
              {/* Name, Category & Price */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <label className="block text-xs font-semibold text-[#2B1608]">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Vanilla Bean Oat Latte"
                    className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-sm text-[#2B1608]"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block text-xs font-semibold text-[#2B1608]">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-2 text-sm text-[#2B1608]"
                  >
                    {availableCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-[#2B1608]">
                    Price (USD) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="5.75"
                    className="tabular-prices mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-sm text-[#2B1608]"
                  />
                </div>
              </div>

              {/* Description / Tasting Notes */}
              <div>
                <label className="block text-xs font-semibold text-[#2B1608]">
                  Tasting Notes &amp; Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe origin notes, milk texture, or preparation method..."
                  className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-sm text-[#2B1608]"
                />
              </div>

              {/* Dietary & Editorial Tags */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#2B1608]">
                  <Tag className="h-3.5 w-3.5 text-[#0F5278]" />
                  Dietary &amp; Editorial Badges
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PRESET_TAGS.map((tagLabel) => {
                    const active = tags.includes(tagLabel);
                    return (
                      <button
                        key={tagLabel}
                        type="button"
                        onClick={() => toggleTag(tagLabel)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                          active
                            ? "bg-[#0F5278] text-[#FFFFFF]"
                            : "bg-[#A8CBE0]/60 text-[#2B1608] hover:bg-[#A8CBE0]"
                        }`}
                      >
                        {active ? `✓ ${tagLabel}` : `+ ${tagLabel}`}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2.5 flex gap-2">
                  <input
                    type="text"
                    value={customTag}
                    onChange={(e) => setCustomTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddCustomTag();
                      }
                    }}
                    placeholder="Add custom tag (e.g., Rare Lot)..."
                    className="flex-1 rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-1.5 text-xs text-[#2B1608]"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomTag}
                    className="rounded-xl border border-[#426680] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold text-[#0F5278] hover:bg-[#F5F6F7]"
                  >
                    Add Tag
                  </button>
                </div>
              </div>

              {/* Availability & Featured Checkboxes */}
              <div className="flex flex-wrap gap-6 rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-4 py-3 text-xs font-semibold text-[#2B1608]">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                    className="h-4 w-4 accent-[#0F5278]"
                  />
                  <span>Available for Customer Ordering</span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="h-4 w-4 accent-[#0F5278]"
                  />
                  <span>Highlight as Featured Selection</span>
                </label>
              </div>

              {/* =============================================================
                  RECIPE BUILDER (Links Inventory Ingredients -> Auto-Deduction)
              ============================================================== */}
              <div className="rounded-2xl border border-[#426680] bg-[#F5F6F7] p-4 sm:p-5">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <h4 className="flex items-center gap-1.5 text-sm font-bold text-[#2B1608]">
                      <FlaskConical className="h-4 w-4 text-[#0F5278]" />
                      Recipe Builder (Auto-Deducted on Order)
                    </h4>
                    <p className="text-xs text-[#7A5036]">
                      Specify the exact ingredient quantities consumed per 1 serving sold.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddRecipeRow}
                    className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#0F5278] px-3.5 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680] sm:self-auto"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Ingredient
                  </button>
                </div>

                {recipeRows.length === 0 ? (
                  <p className="mt-3 rounded-xl border border-dashed border-[#D0D5DA] bg-[#FFFFFF] p-4 text-center text-xs text-[#7A5036]">
                    No recipe ingredients attached yet. Click <strong>+ Add Ingredient</strong> to link raw inventory stock.
                  </p>
                ) : (
                  <div className="mt-3 space-y-2.5">
                    {recipeRows.map((row, idx) => {
                      const selectedInv = inventoryItems.find(
                        (i) => i.id === row.inventory_item_id
                      );

                      return (
                        <div
                          key={idx}
                          className="flex flex-col gap-2 rounded-xl border border-[#D0D5DA] bg-[#FFFFFF] p-3 sm:flex-row sm:items-center"
                        >
                          <select
                            value={row.inventory_item_id}
                            onChange={(e) =>
                              handleRecipeRowChange(
                                idx,
                                "inventory_item_id",
                                e.target.value
                              )
                            }
                            aria-label="Select ingredient"
                            className="flex-1 rounded-lg border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-1.5 text-xs font-semibold text-[#2B1608]"
                          >
                            {inventoryItems.map((inv) => (
                              <option key={inv.id} value={inv.id}>
                                {inv.name} ({Number(inv.current_stock)} {inv.unit} in stock)
                              </option>
                            ))}
                          </select>

                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min="0.01"
                              step="any"
                              value={row.quantity_required}
                              onChange={(e) =>
                                handleRecipeRowChange(
                                  idx,
                                  "quantity_required",
                                  e.target.value
                                )
                              }
                              placeholder="Qty"
                              className="tabular-prices w-24 rounded-lg border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-1.5 text-xs font-bold text-[#2B1608]"
                            />

                            <span className="min-w-9 text-xs font-semibold text-[#7A5036]">
                              {selectedInv?.unit || "unit"}
                            </span>

                            <button
                              type="button"
                              onClick={() => handleRemoveRecipeRow(idx)}
                              aria-label="Remove recipe ingredient"
                              className="rounded-lg border border-[#D0D5DA] p-1.5 text-[#7A5036] hover:border-[#7A5036] hover:text-[#2B1608]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Modal Footer Buttons */}
              <div className="flex justify-end gap-3 border-t border-[#D0D5DA] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-[#D0D5DA] bg-[#FFFFFF] px-5 py-2.5 text-xs font-semibold text-[#2B1608] hover:border-[#426680]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0F5278] px-6 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680] disabled:opacity-65 sm:text-sm"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving Menu &amp; Recipe...
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      Save Menu Item
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}