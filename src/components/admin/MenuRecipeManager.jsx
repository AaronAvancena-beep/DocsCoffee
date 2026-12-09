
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
  Coffee,
  Croissant,
  Package,
  Sparkles,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useToast } from "../../context/ToastContext";
import "./MenuRecipeManager.css";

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
  menuItems = [],
  inventoryItems = [],
  onRefresh,
}) {
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [category, setCategory] = useState(DEFAULT_CATEGORIES[0]);
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState([]);
  const [customTag, setCustomTag] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [recipeRows, setRecipeRows] = useState([]);

  const availableCategories = useMemo(() => {
    const categories = new Set(DEFAULT_CATEGORIES);
    menuItems.forEach((item) => {
      if (item.category) categories.add(item.category);
    });
    return Array.from(categories);
  }, [menuItems]);

  const filteredMenu = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return menuItems.filter((item) => {
      const matchesSearch =
        (item.name || "").toLowerCase().includes(search) ||
        (item.description || "").toLowerCase().includes(search);

      const matchesCategory =
        categoryFilter === "all" || item.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [menuItems, searchTerm, categoryFilter]);

  const featuredCount = menuItems.filter((item) => item.is_featured).length;
  const availableCount = menuItems.filter((item) => item.is_available).length;
  const recipeCount = menuItems.filter(
    (item) => (item.menu_item_recipes || []).length > 0
  ).length;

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
    const clean = customTag.trim();
    if (!clean) return;

    if (!tags.includes(clean)) {
      setTags((prev) => [...prev, clean]);
    }

    setCustomTag("");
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

    if (price === "" || Number.isNaN(numericPrice) || numericPrice < 0) {
      showToast({
        title: "Invalid Price",
        message: "Enter a valid non-negative price.",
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
      await onRefresh();
    } catch (err) {
      console.error("[Doc's Coffee] Save menu item failed:", err);

      showToast({
        title: "Save Failed",
        message: err.message,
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

      await onRefresh();
    } catch (err) {
      showToast({
        title: "Toggle Failed",
        message: err.message,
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

      await onRefresh();
    } catch (err) {
      showToast({
        title: "Update Failed",
        message: err.message,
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

      await onRefresh();
    } catch (err) {
      showToast({
        title: "Delete Failed",
        message: err.message,
        type: "error",
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="menu-manager">
      {/* Decorative café elements */}
      <div className="menu-decoration menu-beans-top" aria-hidden="true">
        <img src="/coffeebean1.png" alt="" />
      </div>

      <div className="menu-decoration menu-beans-bottom" aria-hidden="true">
        <img src="/coffeebean2.png" alt="" />
      </div>

      <div className="menu-decoration menu-pastry-decoration" aria-hidden="true">
        🥐
      </div>

      {/* Page heading */}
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

      {/* Overview stats */}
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

      {/* Toolbar */}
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
              placeholder="Search menu..."
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by menu category"
            className="menu-category-filter"
          >
            <option value="all">All Categories ({menuItems.length})</option>
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={openCreateModal}
            className="menu-add-button"
          >
            <Plus size={17} />
            Add Menu Item
          </button>
        </div>
      </section>

      {/* Results label */}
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

      {/* Menu cards */}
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

            const hasDepletedIngredient = recipes.some((recipe) => {
              const stock = Number(
                recipe.inventory_items?.current_stock || 0
              );
              return stock < Number(recipe.quantity_required || 0);
            });

            const effectivelySoldOut =
              !item.is_available || hasDepletedIngredient;

            return (
              <article className="menu-item-card" key={item.id}>
                <div className="menu-card-top-accent" />

                <div className="menu-card-content">
                  <div className="menu-card-heading">
                    <div className="menu-card-title-group">
                      <span className="menu-card-category">
                        {item.category || "Uncategorized"}
                      </span>

                      <h3>{item.name}</h3>
                    </div>

                    <div className="menu-card-price">
                      <span>$</span>
                      {Number(item.price).toFixed(2)}
                    </div>
                  </div>

                  <div className="menu-card-badges">
                    {item.is_featured && (
                      <span className="menu-badge featured-badge">
                        <Star size={12} fill="currentColor" />
                        Featured
                      </span>
                    )}

                    {Array.isArray(item.tags) &&
                      item.tags.map((tag) => (
                        <span className="menu-badge dietary-badge" key={tag}>
                          {tag}
                        </span>
                      ))}
                  </div>

                  <p className="menu-card-description">
                    {item.description || "No description provided yet."}
                  </p>

                  {/* Recipe box */}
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

                  {/* Card footer */}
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
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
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
                  {editingItem ? "Edit Menu Item" : "Create Something Delicious"}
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
              {/* Basic information */}
              <section className="menu-form-section">
                <div className="menu-form-section-heading">
                  <span className="menu-form-number">01</span>
                  <div>
                    <h3>Menu Details</h3>
                    <p>Tell us about this café selection.</p>
                  </div>
                </div>

                <div className="menu-form-grid">
                  <div className="menu-field menu-field-wide">
                    <label htmlFor="menu-item-name">Item Name *</label>
                    <input
                      id="menu-item-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Vanilla Bean Oat Latte"
                      required
                    />
                  </div>

                  <div className="menu-field">
                    <label htmlFor="menu-item-category">Category *</label>
                    <select
                      id="menu-item-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      {availableCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="menu-field">
                    <label htmlFor="menu-item-price">Price (PHP) *</label>
                    <div className="menu-price-input">
                      <span>$</span>
                      <input
                        id="menu-item-price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="5.75"
                        required
                      />
                    </div>
                  </div>

                  <div className="menu-field menu-field-full">
                    <label htmlFor="menu-item-description">
                      Description & Tasting Notes
                    </label>
                    <textarea
                      id="menu-item-description"
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe the flavor, ingredients, origin, or preparation..."
                    />
                  </div>
                </div>
              </section>

              {/* Tags */}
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

              {/* Availability */}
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

                  <label className="menu-toggle-option">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                    />
                    <span className="menu-custom-checkbox">
                      <Check size={12} />
                    </span>
                    <span>
                      <strong>Featured Selection</strong>
                      <small>Highlight this as a café favorite.</small>
                    </span>
                  </label>
                </div>
              </section>

              {/* Recipe builder */}
              <section className="menu-recipe-builder">
                <div className="menu-form-section-heading">
                  <span className="menu-form-number">04</span>
                  <div>
                    <h3>Recipe Builder</h3>
                    <p>
                      Set the ingredient quantities used per serving sold.
                    </p>
                  </div>
                </div>

                <div className="menu-recipe-builder-note">
                  <FlaskConical size={19} />
                  <p>
                    Linked ingredients can be used by your order workflow for
                    inventory deduction.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddRecipeRow}
                  className="menu-add-ingredient"
                >
                  <Plus size={15} />
                  Add Ingredient
                </button>

                {recipeRows.length === 0 ? (
                  <div className="menu-recipe-empty">
                    <Package size={25} />
                    <strong>No ingredients added yet</strong>
                    <span>
                      Add ingredients from your inventory to build this recipe.
                    </span>
                  </div>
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
              </section>

              {/* Footer */}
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
        </div>
      )}
    </main>
  );
}
