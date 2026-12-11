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
  Tags,
  FolderPlus,
  AlertCircle,
  ShieldAlert,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useToast } from "../../context/ToastContext";
import { sanitizeText, getSafeErrorMessage } from "../../utils/security";

const FALLBACK_CATEGORIES = [
  "Espresso",
  "Matcha Series",
  "Frappuccino",
  "Non Coffee Frappe",
  "Add Ons",
  "Appetizers",
  "Main Course",
  "Refreshers",
];

const PRESET_TAGS = [
  "Signature",
  "V",
  "GF",
  "Oat Option",
  "Single Origin",
  "House Baked",
];

const PRESET_ALLERGENS = [
  "Dairy",
  "Gluten",
  "Tree Nuts",
  "Peanuts",
  "Soy",
  "Eggs",
  "Fish",
  "Shellfish",
  "Sesame",
];

export default function MenuRecipeManager({
  menuItems = [],
  menuCategories = [],
  inventoryItems = [],
  onRefresh,
}) {
  const { showToast } = useToast();

  // Filter & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);

  // Category Manager Modal State
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [savingCategory, setSavingCategory] = useState(false);
  const [deletingCategoryKey, setDeletingCategoryKey] = useState(null);

  // Add / Edit Menu Item Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);

  // Form Fields
  const [name, setName] = useState("");
  const [category, setCategory] = useState(FALLBACK_CATEGORIES[0]);
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState([]);
  const [customTag, setCustomTag] = useState("");
  const [allergens, setAllergens] = useState([]);
  const [customAllergen, setCustomAllergen] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  // Recipe Builder Rows: [{ inventory_item_id, quantity_required }]
  const [recipeRows, setRecipeRows] = useState([]);

  // Combine DB menu_categories with any category strings currently assigned to menuItems
  const categoryList = useMemo(() => {
    const map = new Map();

    menuCategories.forEach((cat) => {
      const clean = (cat.name || "").trim();
      if (clean) {
        map.set(clean.toLowerCase(), { id: cat.id, name: clean });
      }
    });

    menuItems.forEach((item) => {
      const clean = (item.category || "").trim();
      if (clean && !map.has(clean.toLowerCase())) {
        map.set(clean.toLowerCase(), { id: null, name: clean });
      }
    });

    if (map.size === 0) {
      FALLBACK_CATEGORIES.forEach((fallback) => {
        map.set(fallback.toLowerCase(), { id: null, name: fallback });
      });
    }

    return Array.from(map.values());
  }, [menuCategories, menuItems]);

  const itemCountByCategory = useMemo(() => {
    const counts = {};
    menuItems.forEach((item) => {
      const key = (item.category || "Uncategorized").trim();
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [menuItems]);

  const filteredMenu = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return menuItems.filter((item) => {
      const itemAllergens = Array.isArray(item.allergens) ? item.allergens : [];
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q) ||
        itemAllergens.some((a) => a.toLowerCase().includes(q));
      const matchesCategory =
        categoryFilter === "all" || item.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [menuItems, searchTerm, categoryFilter]);

  // =========================================================================
  // CATEGORY CREATE & DELETE HANDLERS
  // =========================================================================
  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!supabase || savingCategory) return;

    const cleanName = sanitizeText(newCategoryName, { maxLength: 50 });
    if (cleanName.length < 2) {
      showToast({
        title: "Invalid Category Name",
        message: "Category name must be between 2 and 50 characters.",
        type: "error",
      });
      return;
    }

    const alreadyExists = categoryList.some(
      (c) => c.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (alreadyExists) {
      showToast({
        title: "Category Already Exists",
        message: `"${cleanName}" is already in your menu categories.`,
        type: "info",
      });
      return;
    }

    setSavingCategory(true);
    try {
      const { error } = await supabase.from("menu_categories").insert([
        {
          name: cleanName,
          sort_order: menuCategories.length + 1,
        },
      ]);

      if (error) throw error;

      setNewCategoryName("");
      if (modalOpen) {
        setCategory(cleanName);
      }

      showToast({
        title: "Category Added",
        message: `"${cleanName}" is now available for menu items.`,
        type: "success",
      });

      await onRefresh();
    } catch (err) {
      showToast({
        title: "Failed to Add Category",
        message: getSafeErrorMessage(
          err,
          "Unable to add category. Ensure the menu_categories table exists in Supabase."
        ),
        type: "error",
      });
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (catObj) => {
    if (!supabase || deletingCategoryKey) return;
    const key = catObj.id || catObj.name;
    setDeletingCategoryKey(key);

    try {
      const assignedCount = itemCountByCategory[catObj.name] || 0;

      if (assignedCount > 0) {
        const { error: reassignErr } = await supabase
          .from("menu_items")
          .update({ category: "Uncategorized" })
          .eq("category", catObj.name);

        if (reassignErr) throw reassignErr;
      }

      if (catObj.id) {
        const { error: delErr } = await supabase
          .from("menu_categories")
          .delete()
          .eq("id", catObj.id);

        if (delErr) throw delErr;
      }

      if (categoryFilter === catObj.name) {
        setCategoryFilter("all");
      }

      if (category === catObj.name) {
        setCategory("Uncategorized");
      }

      showToast({
        title: "Category Deleted",
        message:
          assignedCount > 0
            ? `Removed "${catObj.name}" and moved ${assignedCount} item(s) to Uncategorized.`
            : `Removed "${catObj.name}" from menu categories.`,
        type: "info",
      });

      await onRefresh();
    } catch (err) {
      showToast({
        title: "Delete Failed",
        message: getSafeErrorMessage(err, "Unable to delete menu category."),
        type: "error",
      });
    } finally {
      setDeletingCategoryKey(null);
    }
  };

  // =========================================================================
  // MENU ITEM & RECIPE MODAL HANDLERS
  // =========================================================================
  const openCreateModal = () => {
    setEditingItem(null);
    setName("");
    setCategory(categoryList[0]?.name || "Uncategorized");
    setPrice("");
    setDescription("");
    setTags([]);
    setCustomTag("");
    setAllergens([]);
    setCustomAllergen("");
    setIsAvailable(true);
    setIsFeatured(false);
    setRecipeRows([]);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setName(item.name);
    setCategory(item.category || categoryList[0]?.name || "Uncategorized");
    setPrice(String(item.price));
    setDescription(item.description || "");
    setTags(Array.isArray(item.tags) ? [...item.tags] : []);
    setCustomTag("");
    setAllergens(Array.isArray(item.allergens) ? [...item.allergens] : []);
    setCustomAllergen("");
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
    const clean = sanitizeText(customTag, { maxLength: 30 });
    if (!clean) return;
    if (!tags.includes(clean)) {
      setTags((prev) => [...prev, clean]);
    }
    setCustomTag("");
  };

  const toggleAllergen = (allergenLabel) => {
    setAllergens((prev) =>
      prev.includes(allergenLabel)
        ? prev.filter((a) => a !== allergenLabel)
        : [...prev, allergenLabel]
    );
  };

  const handleAddCustomAllergen = () => {
    const clean = sanitizeText(customAllergen, { maxLength: 30 });
    if (!clean) return;
    const exists = allergens.some(
      (a) => a.toLowerCase() === clean.toLowerCase()
    );
    if (!exists) {
      setAllergens((prev) => [...prev, clean]);
    }
    setCustomAllergen("");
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

    const cleanName = sanitizeText(name, { maxLength: 80 });
    const cleanCategory =
      sanitizeText(category, { maxLength: 50 }) || "Uncategorized";
    const cleanDescription = sanitizeText(description, { maxLength: 300 });
    const numericPrice = Number(price);

    if (cleanName.length < 2) {
      showToast({
        title: "Item Name Required",
        message: "Enter the name of the drink or pastry (at least 2 characters).",
        type: "error",
      });
      return;
    }

    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      showToast({
        title: "Invalid Price",
        message: "Enter a valid non-negative price in ₱.",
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
        category: cleanCategory,
        price: numericPrice,
        description: cleanDescription,
        tags,
        allergens,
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
      showToast({
        title: "Save Failed",
        message: getSafeErrorMessage(err, "Unable to save menu item."),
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
      showToast({
        title: "Toggle Failed",
        message: getSafeErrorMessage(err, "Unable to update availability."),
        type: "error",
      });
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
      showToast({
        title: "Update Failed",
        message: getSafeErrorMessage(err, "Unable to update featured status."),
        type: "error",
      });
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
      showToast({
        title: "Delete Failed",
        message: getSafeErrorMessage(err, "Unable to delete menu item."),
        type: "error",
      });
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
              placeholder="Search items or allergens..."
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
            {categoryList.map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.name} ({itemCountByCategory[cat.name] || 0})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCategoryModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#426680] bg-[#F5F6F7] px-4 py-2.5 text-xs font-semibold text-[#0F5278] transition-colors hover:bg-[#0F5278] hover:text-[#FFFFFF] sm:text-sm"
          >
            <Tags className="h-4 w-4" />
            Manage Categories ({categoryList.length})
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0F5278] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680] sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Add Menu Item &amp; Recipe
          </button>
        </div>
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
            const itemAllergens = Array.isArray(item.allergens)
              ? item.allergens
              : [];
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
                        {item.category || "Uncategorized"}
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
                      ₱{Number(item.price).toFixed(2)}
                    </span>
                  </div>

                  {/* Description */}
                  {item.description && (
                    <p className="mt-2.5 text-sm leading-relaxed text-[#7A5036]">
                      {item.description}
                    </p>
                  )}

                  {/* Allergen Warning Badges */}
                  {itemAllergens.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#9A3412] uppercase">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Contains:
                      </span>
                      {itemAllergens.map((allergen) => (
                        <span
                          key={allergen}
                          className="rounded-full border border-[#FDBA74] bg-[#FFF7ED] px-2.5 py-0.5 text-[11px] font-semibold text-[#9A3412]"
                        >
                          {allergen}
                        </span>
                      ))}
                    </div>
                  )}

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
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Vanilla Bean Oat Latte"
                    className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-sm text-[#2B1608]"
                  />
                </div>

                <div className="sm:col-span-4">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-[#2B1608]">
                      Category *
                    </label>
                    <button
                      type="button"
                      onClick={() => setCategoryModalOpen(true)}
                      className="text-[11px] font-semibold text-[#0F5278] hover:underline"
                    >
                      + Manage
                    </button>
                  </div>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-2 text-sm text-[#2B1608]"
                  >
                    {categoryList.map((cat) => (
                      <option key={cat.name} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                    <option value="Uncategorized">Uncategorized</option>
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-[#2B1608]">
                    Price (PHP ₱) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="150.00"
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
                  maxLength={300}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe origin notes, milk texture, or preparation method..."
                  className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-sm text-[#2B1608]"
                />
              </div>

              {/* Allergen Warnings */}
              <div className="rounded-xl border border-[#FDBA74] bg-[#FFF7ED]/70 p-4">
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#9A3412]">
                  <ShieldAlert className="h-4 w-4 text-[#9A3412]" />
                  Allergens (Displayed as Customer Safety Warnings)
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PRESET_ALLERGENS.map((allergenLabel) => {
                    const active = allergens.includes(allergenLabel);
                    return (
                      <button
                        key={allergenLabel}
                        type="button"
                        onClick={() => toggleAllergen(allergenLabel)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                          active
                            ? "bg-[#9A3412] text-[#FFFFFF]"
                            : "border border-[#FDBA74] bg-[#FFFFFF] text-[#9A3412] hover:bg-[#FFEDD5]"
                        }`}
                      >
                        {active ? `✓ ${allergenLabel}` : `+ ${allergenLabel}`}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Allergen Chips (if any non-preset allergens exist) */}
                {allergens.filter((a) => !PRESET_ALLERGENS.includes(a)).length >
                  0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {allergens
                      .filter((a) => !PRESET_ALLERGENS.includes(a))
                      .map((custom) => (
                        <button
                          key={custom}
                          type="button"
                          onClick={() => toggleAllergen(custom)}
                          className="rounded-full bg-[#9A3412] px-3 py-1 text-xs font-semibold text-[#FFFFFF]"
                        >
                          ✓ {custom} ×
                        </button>
                      ))}
                  </div>
                )}

                <div className="mt-2.5 flex gap-2">
                  <input
                    type="text"
                    maxLength={30}
                    value={customAllergen}
                    onChange={(e) => setCustomAllergen(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddCustomAllergen();
                      }
                    }}
                    placeholder="Add custom allergen (e.g., Sulfites, Crustaceans)..."
                    className="flex-1 rounded-xl border border-[#FDBA74] bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#2B1608]"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomAllergen}
                    className="rounded-xl border border-[#9A3412] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold text-[#9A3412] hover:bg-[#FFEDD5]"
                  >
                    Add Allergen
                  </button>
                </div>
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
                    maxLength={30}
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

              {/* RECIPE BUILDER */}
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
                    No recipe ingredients attached yet. Click{" "}
                    <strong>+ Add Ingredient</strong> to link raw inventory stock.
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

      {/* =====================================================================
          MANAGE MENU CATEGORIES MODAL (ADD & DELETE)
      ====================================================================== */}
      {categoryModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="manage-categories-title"
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#2B1608]/55 p-4 backdrop-blur-xs"
        >
          <div className="my-8 w-full max-w-lg rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-xl sm:p-7">
            <div className="flex items-center justify-between border-b border-[#D0D5DA] pb-3.5">
              <div className="flex items-center gap-2">
                <FolderPlus className="h-5 w-5 text-[#0F5278]" />
                <h3
                  id="manage-categories-title"
                  className="font-editorial text-2xl font-semibold text-[#2B1608]"
                >
                  Menu Categories
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setCategoryModalOpen(false)}
                aria-label="Close categories modal"
                className="rounded-full border border-[#D0D5DA] p-1.5 text-[#2B1608] hover:border-[#426680]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Add Category Form */}
            <form onSubmit={handleAddCategory} className="mt-4 flex gap-2">
              <input
                type="text"
                maxLength={50}
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="New category (e.g., Matcha & Tea)..."
                className="flex-1 rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-sm text-[#2B1608]"
              />
              <button
                type="submit"
                disabled={savingCategory}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0F5278] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680] disabled:opacity-65"
              >
                {savingCategory ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Add
              </button>
            </form>

            {/* Deletion Safety Note */}
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] p-3 text-xs text-[#7A5036]">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F5278]" />
              <span>
                Deleting a category moves any drinks inside it to{" "}
                <strong className="text-[#2B1608]">Uncategorized</strong> so no
                menu items are lost.
              </span>
            </div>

            {/* Category List */}
            <ul className="mt-4 max-h-72 divide-y divide-[#D0D5DA] overflow-y-auto rounded-xl border border-[#D0D5DA]">
              {categoryList.map((cat) => {
                const count = itemCountByCategory[cat.name] || 0;
                const isDeleting = deletingCategoryKey === (cat.id || cat.name);

                return (
                  <li
                    key={cat.name}
                    className="flex items-center justify-between bg-[#FFFFFF] px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#2B1608]">
                        {cat.name}
                      </p>
                      <p className="tabular-prices text-xs text-[#7A5036]">
                        {count} {count === 1 ? "item" : "items"}
                      </p>
                    </div>

                    {cat.name !== "Uncategorized" && (
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleDeleteCategory(cat)}
                        aria-label={`Delete category ${cat.name}`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#7A5036]/40 bg-[#F5F6F7] px-3 py-1.5 text-xs font-semibold text-[#7A5036] transition-colors hover:border-[#7A5036] hover:text-[#2B1608] disabled:opacity-50"
                      >
                        {isDeleting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                        Delete
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
      
    </div>
  );
}