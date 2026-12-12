import React, { useState, useMemo } from "react";
import { createPortal } from "react-dom";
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
  Coffee,
  Package,
  Croissant,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useToast } from "../../context/ToastContext";
import { sanitizeText, getSafeErrorMessage } from "../../utils/security";
import "./MenuRecipeManager.css";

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

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [savingCategory, setSavingCategory] = useState(false);
  const [deletingCategoryKey, setDeletingCategoryKey] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);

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
  const [recipeRows, setRecipeRows] = useState([]);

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

  const availableCount = useMemo(
    () => menuItems.filter((item) => item.is_available).length,
    [menuItems]
  );

  const featuredCount = useMemo(
    () => menuItems.filter((item) => item.is_featured).length,
    [menuItems]
  );

  const recipeCount = useMemo(
    () =>
      menuItems.filter(
        (item) =>
          Array.isArray(item.menu_item_recipes) &&
          item.menu_item_recipes.length > 0
      ).length,
    [menuItems]
  );

  const filteredMenu = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    return menuItems.filter((item) => {
      const itemAllergens = Array.isArray(item.allergens)
        ? item.allergens
        : [];

      const matchesSearch =
        !q ||
        (item.name || "").toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q) ||
        itemAllergens.some((a) => String(a).toLowerCase().includes(q));

      const matchesCategory =
        categoryFilter === "all" || item.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [menuItems, searchTerm, categoryFilter]);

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

      await onRefresh?.();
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

      await onRefresh?.();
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
      inventory_item_id:
        r.inventory_item_id || r.inventory_items?.id || "",
      quantity_required: String(r.quantity_required),
    }));

    setRecipeRows(existingRecipes);
    setModalOpen(true);
  };

  const toggleTag = (tagLabel) => {
    setTags((prev) =>
      prev.includes(tagLabel)
        ? prev.filter((tag) => tag !== tagLabel)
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

  const handleAddRecipeRow = () => {
    if (inventoryItems.length === 0) {
      showToast({
        title: "No Inventory Ingredients Yet",
        message:
          "Add raw ingredients in Inventory Manager before linking a recipe.",
        type: "info",
      });
      return;
    }

    const usedIds = new Set(recipeRows.map((row) => row.inventory_item_id));
    const nextAvailable = inventoryItems.find(
      (inv) => !usedIds.has(inv.id)
    );

    if (!nextAvailable) {
      showToast({
        title: "All Ingredients Linked",
        message:
          "Every available inventory ingredient is already in this recipe.",
        type: "info",
      });
      return;
    }

    setRecipeRows((prev) => [
      ...prev,
      {
        inventory_item_id: nextAvailable.id,
        quantity_required: "",
      },
    ]);
  };

  const handleRecipeRowChange = (index, field, value) => {
    setRecipeRows((prev) =>
      prev.map((row, idx) =>
        idx === index ? { ...row, [field]: value } : row
      )
    );
  };

  const handleRemoveRecipeRow = (index) => {
    setRecipeRows((prev) => prev.filter((_, idx) => idx !== index));
  };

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
        message:
          "Enter the name of the drink or pastry (at least 2 characters).",
        type: "error",
      });
      return;
    }

    if (price === "" || Number.isNaN(numericPrice) || numericPrice < 0) {
      showToast({
        title: "Invalid Price",
        message: "Enter a valid non-negative price in ₱.",
        type: "error",
      });
      return;
    }

    const validRecipes = [];
    const seenInvIds = new Set();

    for (const row of recipeRows) {
      if (!row.inventory_item_id) continue;

      const qty = Number(row.quantity_required);

      if (
        row.quantity_required === "" ||
        Number.isNaN(qty) ||
        qty <= 0
      ) {
        showToast({
          title: "Invalid Recipe Quantity",
          message:
            "Each linked ingredient must require a quantity greater than 0.",
          type: "error",
        });
        return;
      }

      if (seenInvIds.has(row.inventory_item_id)) {
        showToast({
          title: "Duplicate Recipe Ingredient",
          message:
            "Combine duplicate ingredients into a single recipe row.",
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

      const { error: delRecipeErr } = await supabase
        .from("menu_item_recipes")
        .delete()
        .eq("menu_item_id", targetMenuId);

      if (delRecipeErr) throw delRecipeErr;

      if (validRecipes.length > 0) {
        const rowsToInsert = validRecipes.map((row) => ({
          menu_item_id: targetMenuId,
          inventory_item_id: row.inventory_item_id,
          quantity_required: row.quantity_required,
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
      await onRefresh?.();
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
        message: `${item.name} is now ${
          nextState ? "orderable" : "hidden from ordering"
        }.`,
        type: "info",
        duration: 2600,
      });

      await onRefresh?.();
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

      await onRefresh?.();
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

  const handleDeleteItem = async (item) => {
    if (!supabase || busyId) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.name}"?`
    );

    if (!confirmed) return;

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

      await onRefresh?.();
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
    <main className="menu-manager">
      <div className="menu-decoration menu-beans-top" aria-hidden="true">
        <img src="/coffeebean1.png" alt="" />
      </div>

      <div className="menu-decoration menu-beans-bottom" aria-hidden="true">
        <img src="/coffeebean2.png" alt="" />
      </div>

      <div className="menu-decoration menu-pastry-decoration" aria-hidden="true">
        🥐
      </div>

      <section className="menu-heading">
        <div className="menu-heading-copy">
          <span className="menu-eyebrow">
            <Coffee size={15} />
            DOC'S COFFEE & KITCHEN
          </span>

          <h1>Menu & Recipe Studio</h1>

          <p>
            Manage your café selections, curate featured favorites, and
            connect every serving to your ingredient inventory.
          </p>
        </div>

        <div className="menu-heading-art" aria-hidden="true">
          <div className="menu-art-circle">
            <Coffee size={54} strokeWidth={1.2} />
          </div>
          <span className="menu-art-sparkle sparkle-one">✦</span>
          <span className="menu-art-sparkle sparkle-two">✧</span>
          <span className="menu-art-bean">☕</span>
        </div>
      </section>

      <section className="menu-stats">
        <div className="menu-stat-card stat-total">
          <div className="menu-stat-icon">
            <Package size={21} />
          </div>
          <div>
            <span className="menu-stat-label">Total Menu Items</span>
            <strong>{menuItems.length}</strong>
            <small>In your café collection</small>
          </div>
        </div>

        <div className="menu-stat-card stat-available">
          <div className="menu-stat-icon">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span className="menu-stat-label">Available</span>
            <strong>{availableCount}</strong>
            <small>Ready for customer orders</small>
          </div>
        </div>

        <div className="menu-stat-card stat-featured">
          <div className="menu-stat-icon">
            <Star size={21} />
          </div>
          <div>
            <span className="menu-stat-label">Featured Picks</span>
            <strong>{featuredCount}</strong>
            <small>Highlighted selections</small>
          </div>
        </div>

        <div className="menu-stat-card stat-recipes">
          <div className="menu-stat-icon">
            <FlaskConical size={21} />
          </div>
          <div>
            <span className="menu-stat-label">Recipes Linked</span>
            <strong>{recipeCount}</strong>
            <small>Connected to inventory</small>
          </div>
        </div>
      </section>

      <section className="menu-toolbar">
        <div className="menu-toolbar-title">
          <div className="menu-toolbar-icon">
            <Croissant size={21} />
          </div>
          <div>
            <h2>Your Café Collection</h2>
            <p>Browse and manage your drinks and pastries.</p>
          </div>
        </div>

        <div className="menu-toolbar-controls">
          <div className="menu-search">
            <Search size={17} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search items or allergens..."
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by menu category"
            className="menu-category-filter"
          >
            <option value="all">All Categories ({menuItems.length})</option>
            {categoryList.map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.name} ({itemCountByCategory[cat.name] || 0})
              </option>
            ))}
          </select>
        </div>

        <div className="menu-toolbar-actions">
          <button
            type="button"
            onClick={() => setCategoryModalOpen(true)}
            className="menu-manage-categories-button"
          >
            <Tags size={16} />
            Manage Categories ({categoryList.length})
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="menu-add-item-button"
          >
            <Plus size={17} />
            Add Menu Item &amp; Recipe
          </button>
        </div>
      </section>

      <div className="menu-results-row">
        <span>
          Showing <strong>{filteredMenu.length}</strong> of{" "}
          <strong>{menuItems.length}</strong> menu items
        </span>

        {(searchTerm || categoryFilter !== "all") && (
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              setCategoryFilter("all");
            }}
          >
            Clear filters <X size={13} />
          </button>
        )}
      </div>

      {filteredMenu.length === 0 ? (
        <section className="menu-empty-state">
          <div className="menu-empty-icon">
            <Coffee size={38} />
          </div>
          <h3>No menu items found</h3>
          <p>
            {menuItems.length === 0
              ? "Your menu is waiting! Add your first drink or pastry to get started."
              : "Try another search term or clear your category filter."}
          </p>
          {menuItems.length === 0 && (
            <button type="button" onClick={openCreateModal}>
              <Plus size={16} /> Add Your First Menu Item
            </button>
          )}
        </section>
      ) : (
        <section className="menu-card-grid">
          {filteredMenu.map((item) => {
            const recipes = item.menu_item_recipes || [];
            const itemAllergens = Array.isArray(item.allergens)
              ? item.allergens
              : [];

            const hasDepletedIngredient = recipes.some((r) => {
              const stock = Number(r.inventory_items?.current_stock || 0);
              return stock < Number(r.quantity_required || 0);
            });

            const effectivelySoldOut =
              !item.is_available || hasDepletedIngredient;

            return (
              <article key={item.id} className="menu-item-card">
                <div className="menu-item-card-top">
                  <div>
                    <span className="menu-item-category">
                      {item.category || "Uncategorized"}
                    </span>

                    <div className="menu-item-title-row">
                      <h3>{item.name}</h3>

                      {item.is_featured && (
                        <span className="menu-featured-badge">
                          <Star size={11} fill="currentColor" />
                          Featured
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="menu-item-price">
                    ₱{Number(item.price).toFixed(2)}
                  </span>
                </div>

                {item.description && (
                  <p className="menu-item-description">{item.description}</p>
                )}

                {itemAllergens.length > 0 && (
                  <div className="menu-allergen-list">
                    <span className="menu-allergen-label">
                      <ShieldAlert size={14} />
                      Contains:
                    </span>

                    {itemAllergens.map((allergen) => (
                      <span className="menu-allergen-chip" key={allergen}>
                        {allergen}
                      </span>
                    ))}
                  </div>
                )}

                <div className="menu-recipe-box">
                  <div className="menu-recipe-heading">
                    <div>
                      <FlaskConical size={16} />
                      <strong>Recipe Breakdown</strong>
                    </div>

                    <span>
                      {recipes.length}{" "}
                      {recipes.length === 1 ? "ingredient" : "ingredients"}
                    </span>
                  </div>

                  {recipes.length === 0 ? (
                    <div className="menu-no-recipe">
                      <Package size={16} />
                      <span>
                        No ingredients linked. Edit this item to build its
                        recipe.
                      </span>
                    </div>
                  ) : (
                    <div className="menu-recipe-list">
                      {recipes.map((recipe) => {
                        const inv = recipe.inventory_items;
                        const stock = Number(inv?.current_stock || 0);
                        const required = Number(
                          recipe.quantity_required || 0
                        );
                        const isShort = stock < required;

                        return (
                          <span
                            key={
                              recipe.id ||
                              `${item.id}-${inv?.id || recipe.inventory_item_id}`
                            }
                            className={`menu-ingredient-chip ${
                              isShort ? "ingredient-short" : ""
                            }`}
                          >
                            {isShort && <AlertTriangle size={12} />}
                            {required} {inv?.unit || ""}{" "}
                            {inv?.name || "Ingredient"}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="menu-card-footer">
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleToggleAvailable(item)}
                    className={`menu-availability ${
                      effectivelySoldOut ? "is-unavailable" : "is-available"
                    }`}
                  >
                    {busyId === item.id ? (
                      <Loader2 size={14} className="spin" />
                    ) : effectivelySoldOut ? (
                      <AlertTriangle size={14} />
                    ) : (
                      <CheckCircle2 size={14} />
                    )}

                    {effectivelySoldOut
                      ? hasDepletedIngredient && item.is_available
                        ? "Low Stock"
                        : "Sold Out"
                      : "Available"}
                  </button>

                  <div className="menu-card-actions">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleToggleFeatured(item)}
                      title={
                        item.is_featured
                          ? "Remove Featured badge"
                          : "Mark as Featured"
                      }
                      className={`menu-icon-action ${
                        item.is_featured ? "is-featured" : ""
                      }`}
                    >
                      <Star
                        size={15}
                        fill={item.is_featured ? "currentColor" : "none"}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="menu-edit-button"
                    >
                      <Pencil size={14} />
                      Edit Recipe
                    </button>

                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleDeleteItem(item)}
                      aria-label={`Delete ${item.name}`}
                      className="menu-icon-action delete-action"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {modalOpen &&
        createPortal(
          <div
            className="menu-modal-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="menu-modal-title"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget && !saving) {
                setModalOpen(false);
              }
            }}
          >
            <div className="menu-modal">
              <div className="menu-modal-header">
                <div>
                  <span className="menu-modal-eyebrow">
                    <Coffee size={13} /> DOC'S MENU STUDIO
                  </span>
                  <h2 id="menu-modal-title">
                    {editingItem
                      ? "Edit Menu Item"
                      : "Create Something Delicious"}
                  </h2>
                  <p>
                    Add the details and connect ingredients to your recipe.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="menu-modal-close"
                  aria-label="Close modal"
                >
                  <X size={19} />
                </button>
              </div>

              <form onSubmit={handleSaveMenuItem} className="menu-modal-form">
                <div className="menu-form-grid">
                  <div className="menu-field menu-field-name">
                    <label>Item Name *</label>
                    <input
                      type="text"
                      maxLength={80}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Vanilla Bean Oat Latte"
                      required
                    />
                  </div>

                  <div className="menu-field menu-field-category">
                    <div className="menu-field-label-row">
                      <label>Category *</label>
                      <button
                        type="button"
                        onClick={() => setCategoryModalOpen(true)}
                      >
                        + Manage
                      </button>
                    </div>

                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      {categoryList.map((cat) => (
                        <option key={cat.name} value={cat.name}>
                          {cat.name}
                        </option>
                      ))}
                      <option value="Uncategorized">Uncategorized</option>
                    </select>
                  </div>

                  <div className="menu-field menu-field-price">
                    <label>Price (PHP ₱) *</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="150.00"
                      required
                    />
                  </div>
                </div>

                <div className="menu-field">
                  <label>Tasting Notes &amp; Description</label>
                  <textarea
                    rows={2}
                    maxLength={300}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe origin notes, milk texture, or preparation method..."
                  />
                </div>

                <div className="menu-allergen-editor">
                  <label className="menu-allergen-editor-title">
                    <ShieldAlert size={16} />
                    Allergens (Displayed as Customer Safety Warnings)
                  </label>

                  <div className="menu-chip-options">
                    {PRESET_ALLERGENS.map((allergenLabel) => {
                      const active = allergens.includes(allergenLabel);

                      return (
                        <button
                          key={allergenLabel}
                          type="button"
                          onClick={() => toggleAllergen(allergenLabel)}
                          className={active ? "selected" : ""}
                        >
                          {active ? "✓" : "+"} {allergenLabel}
                        </button>
                      );
                    })}
                  </div>

                  {allergens.filter((a) => !PRESET_ALLERGENS.includes(a))
                    .length > 0 && (
                    <div className="menu-chip-options custom-allergen-options">
                      {allergens
                        .filter((a) => !PRESET_ALLERGENS.includes(a))
                        .map((custom) => (
                          <button
                            key={custom}
                            type="button"
                            className="selected"
                            onClick={() => toggleAllergen(custom)}
                          >
                            ✓ {custom} ×
                          </button>
                        ))}
                    </div>
                  )}

                  <div className="menu-inline-add">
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
                    />
                    <button type="button" onClick={handleAddCustomAllergen}>
                      Add Allergen
                    </button>
                  </div>
                </div>

                <section className="menu-form-section">
                  <div className="menu-form-section-heading">
                    <span className="menu-form-number">02</span>
                    <div>
                      <h3>Dietary & Editorial Tags</h3>
                      <p>Highlight special qualities of this item.</p>
                    </div>
                  </div>

                  <div className="menu-tag-options">
                    {PRESET_TAGS.map((tagLabel) => {
                      const active = tags.includes(tagLabel);

                      return (
                        <button
                          key={tagLabel}
                          type="button"
                          onClick={() => toggleTag(tagLabel)}
                          className={`menu-tag-option ${
                            active ? "tag-selected" : ""
                          }`}
                        >
                          {active ? <Check size={13} /> : <Plus size={13} />}
                          {tagLabel}
                        </button>
                      );
                    })}
                  </div>

                  <div className="menu-custom-tag">
                    <Tag size={16} />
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
                      placeholder="Create a custom tag..."
                    />
                    <button type="button" onClick={handleAddCustomTag}>
                      Add Tag
                    </button>
                  </div>

                  {tags.length > 0 && (
                    <div className="menu-selected-tags">
                      <span>Selected:</span>
                      {tags.map((tag) => (
                        <button
                          type="button"
                          key={tag}
                          onClick={() => toggleTag(tag)}
                          title={`Remove ${tag}`}
                        >
                          {tag} <X size={11} />
                        </button>
                      ))}
                    </div>
                  )}
                </section>

                <section className="menu-form-section">
                  <div className="menu-form-section-heading">
                    <span className="menu-form-number">03</span>
                    <div>
                      <h3>Menu Visibility</h3>
                      <p>Choose how this item appears to customers.</p>
                    </div>
                  </div>

                  <div className="menu-visibility-options">
                    <label className="menu-toggle-option">
                      <input
                        type="checkbox"
                        checked={isAvailable}
                        onChange={(e) => setIsAvailable(e.target.checked)}
                      />
                      <span className="menu-custom-checkbox">
                        <Check size={12} />
                      </span>
                      <span>
                        <strong>Available for Ordering</strong>
                        <small>Customers can order this item.</small>
                      </span>
                    </label>
                  </div>

                  <label className="menu-featured-toggle">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                    />
                    <span>Highlight as Featured Selection</span>
                  </label>
                </section>

                <section className="menu-recipe-builder">
                  <div className="menu-recipe-builder-heading">
                    <div>
                      <h3>Recipe Builder</h3>
                      <p>Set the ingredient quantities used per serving sold.</p>
                    </div>
                    <span className="menu-recipe-builder-icon">
                      <FlaskConical size={23} />
                    </span>
                  </div>

                  <div className="menu-recipe-builder-note">
                    <FlaskConical size={19} />
                    <p>
                      Linked ingredients can be used by your order workflow for
                      inventory deduction.
                    </p>
                  </div>

                  {inventoryItems.length === 0 ? (
                    <p className="menu-recipe-empty">
                      No raw ingredients found in your Inventory Manager yet.
                      Add ingredients in the <strong>Inventory Manager</strong>{" "}
                      tab first so you can link them here.
                    </p>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={handleAddRecipeRow}
                        className="menu-add-ingredient"
                      >
                        <Plus size={15} />
                        Add Ingredient
                      </button>

                      {recipeRows.length === 0 ? (
                        <p className="menu-recipe-empty">
                          No recipe ingredients attached yet. Click{" "}
                          <strong>+ Add Ingredient</strong> to link raw
                          inventory stock.
                        </p>
                      ) : (
                        <div className="menu-recipe-editor-list">
                          {recipeRows.map((row, idx) => {
                            const selectedInv = inventoryItems.find(
                              (inv) => inv.id === row.inventory_item_id
                            );

                            return (
                              <div className="menu-recipe-editor-row" key={idx}>
                                <span className="menu-recipe-row-number">
                                  {String(idx + 1).padStart(2, "0")}
                                </span>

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
                                >
                                  {inventoryItems.map((inv) => (
                                    <option key={inv.id} value={inv.id}>
                                      {inv.name} ({Number(inv.current_stock)}{" "}
                                      {inv.unit} in stock)
                                    </option>
                                  ))}
                                </select>

                                <div className="menu-recipe-quantity">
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
                                    aria-label="Quantity required"
                                  />
                                  <span>{selectedInv?.unit || "unit"}</span>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleRemoveRecipeRow(idx)}
                                  aria-label="Remove recipe ingredient"
                                  className="menu-remove-ingredient"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
                </section>

                <div className="menu-modal-footer">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    disabled={saving}
                    className="menu-cancel-button"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="menu-save-button"
                  >
                    {saving ? (
                      <>
                        <Loader2 size={16} className="spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Check size={16} />
                        {editingItem ? "Save Changes" : "Create Menu Item"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {categoryModalOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="manage-categories-title"
            className="menu-category-overlay"
          >
            <div className="menu-category-modal">
              <div className="menu-category-modal-header">
                <div>
                  <FolderPlus size={21} />
                  <h3 id="manage-categories-title">Menu Categories</h3>
                </div>

                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(false)}
                  aria-label="Close categories modal"
                >
                  <X size={17} />
                </button>
              </div>

              <form onSubmit={handleAddCategory} className="menu-category-add">
                <input
                  type="text"
                  maxLength={50}
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="New category (e.g., Matcha & Tea)..."
                />

                <button type="submit" disabled={savingCategory}>
                  {savingCategory ? (
                    <Loader2 size={15} className="spin" />
                  ) : (
                    <Plus size={15} />
                  )}
                  Add
                </button>
              </form>

              <div className="menu-category-safety-note">
                <AlertCircle size={15} />
                <span>
                  Deleting a category moves any drinks inside it to{" "}
                  <strong>Uncategorized</strong> so no menu items are lost.
                </span>
              </div>

              <ul className="menu-category-list">
                {categoryList.map((cat) => {
                  const count = itemCountByCategory[cat.name] || 0;
                  const isDeleting =
                    deletingCategoryKey === (cat.id || cat.name);

                  return (
                    <li key={cat.name}>
                      <div>
                        <strong>{cat.name}</strong>
                        <span>
                          {count} {count === 1 ? "item" : "items"}
                        </span>
                      </div>

                      {cat.name !== "Uncategorized" && (
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleDeleteCategory(cat)}
                          aria-label={`Delete category ${cat.name}`}
                        >
                          {isDeleting ? (
                            <Loader2 size={14} className="spin" />
                          ) : (
                            <Trash2 size={14} />
                          )}
                          Delete
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>,
          document.body
        )}
    </main>
  );
}