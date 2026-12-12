import React, { useState } from "react";
import {
  ShoppingBag,
  Sparkles,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  Loader2,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useToast } from "../../context/ToastContext";

const PRODUCT_CATEGORIES = [
  "Whole-Bean Roast",
  "Brewing Gear",
  "Drinkware",
  "Subscriptions",
];

export default function ProductsServicesManager({
  products,
  services,
  onRefresh,
}) {
  const { showToast } = useToast();
  const [subTab, setSubTab] = useState("products"); // 'products' | 'services'
  const [busyId, setBusyId] = useState(null);

  // =========================================================================
  // RETAIL PRODUCT MODAL STATE
  // =========================================================================
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [productForm, setProductForm] = useState({
    name: "",
    category: "Whole-Bean Roast",
    origin: "",
    roast_level: "Medium",
    weight: "340g / 12 oz",
    price: "",
    description: "",
    in_stock: true,
  });

  const openCreateProduct = () => {
    setEditingProduct(null);
    setProductForm({
      name: "",
      category: "Whole-Bean Roast",
      origin: "",
      roast_level: "Medium",
      weight: "340g / 12 oz",
      price: "",
      description: "",
      in_stock: true,
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (prod) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name || "",
      category: prod.category || "Whole-Bean Roast",
      origin: prod.origin || "",
      roast_level: prod.roast_level || "",
      weight: prod.weight || "",
      price: String(prod.price ?? ""),
      description: prod.description || "",
      in_stock: Boolean(prod.in_stock),
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!supabase || savingProduct) return;

    const cleanName = productForm.name.trim();
    const numericPrice = Number(productForm.price);

    if (!cleanName || Number.isNaN(numericPrice) || numericPrice < 0) {
      showToast({
        title: "Invalid Product Details",
        message: "Enter a product name and a valid non-negative price.",
        type: "error",
      });
      return;
    }

    setSavingProduct(true);
    try {
      const payload = {
        name: cleanName,
        category: productForm.category.trim() || "Whole-Bean Roast",
        origin: productForm.origin.trim(),
        roast_level: productForm.roast_level.trim(),
        weight: productForm.weight.trim(),
        price: numericPrice,
        description: productForm.description.trim(),
        in_stock: productForm.in_stock,
      };

      if (editingProduct) {
        const { error } = await supabase
          .from("products")
          .update(payload)
          .eq("id", editingProduct.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("products").insert([payload]);
        if (error) throw error;
      }

      showToast({
        title: editingProduct ? "Product Updated" : "Product Added",
        message: `${cleanName} has been saved.`,
        type: "success",
      });

      setProductModalOpen(false);
      await onRefresh();
    } catch (err) {
      showToast({
        title: "Save Failed",
        message: err.message,
        type: "error",
      });
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleProductStock = async (prod) => {
    if (!supabase || busyId) return;
    setBusyId(prod.id);
    try {
      const { error } = await supabase
        .from("products")
        .update({ in_stock: !prod.in_stock })
        .eq("id", prod.id);
      if (error) throw error;
      await onRefresh();
    } catch (err) {
      showToast({ title: "Update Failed", message: err.message, type: "error" });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteProduct = async (prod) => {
    if (!supabase || busyId) return;
    setBusyId(prod.id);
    try {
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", prod.id);
      if (error) throw error;
      showToast({
        title: "Product Deleted",
        message: `${prod.name} was removed.`,
        type: "info",
      });
      await onRefresh();
    } catch (err) {
      showToast({ title: "Delete Failed", message: err.message, type: "error" });
    } finally {
      setBusyId(null);
    }
  };

  // =========================================================================
  // HOSPITALITY SERVICE MODAL STATE
  // =========================================================================
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [savingService, setSavingService] = useState(false);
  const [serviceForm, setServiceForm] = useState({
    title: "",
    subtitle: "",
    price_label: "",
    description: "",
    highlightsText: "",
    active: true,
  });

  const openCreateService = () => {
    setEditingService(null);
    setServiceForm({
      title: "",
      subtitle: "",
      price_label: "",
      description: "",
      highlightsText: "",
      active: true,
    });
    setServiceModalOpen(true);
  };

  const openEditService = (srv) => {
    setEditingService(srv);
    setServiceForm({
      title: srv.title || "",
      subtitle: srv.subtitle || "",
      price_label: srv.price_label || "",
      description: srv.description || "",
      highlightsText: Array.isArray(srv.highlights)
        ? srv.highlights.join("\n")
        : "",
      active: Boolean(srv.active),
    });
    setServiceModalOpen(true);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    if (!supabase || savingService) return;

    const cleanTitle = serviceForm.title.trim();
    if (!cleanTitle) {
      showToast({
        title: "Service Title Required",
        message: "Enter a name for the catering package or workshop.",
        type: "error",
      });
      return;
    }

    const highlights = serviceForm.highlightsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    setSavingService(true);
    try {
      const payload = {
        title: cleanTitle,
        subtitle: serviceForm.subtitle.trim(),
        price_label: serviceForm.price_label.trim(),
        description: serviceForm.description.trim(),
        highlights,
        active: serviceForm.active,
      };

      if (editingService) {
        const { error } = await supabase
          .from("services")
          .update(payload)
          .eq("id", editingService.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("services").insert([payload]);
        if (error) throw error;
      }

      showToast({
        title: editingService ? "Service Updated" : "Service Created",
        message: `${cleanTitle} has been saved.`,
        type: "success",
      });

      setServiceModalOpen(false);
      await onRefresh();
    } catch (err) {
      showToast({
        title: "Save Failed",
        message: err.message,
        type: "error",
      });
    } finally {
      setSavingService(false);
    }
  };

  const handleToggleServiceActive = async (srv) => {
    if (!supabase || busyId) return;
    setBusyId(srv.id);
    try {
      const { error } = await supabase
        .from("services")
        .update({ active: !srv.active })
        .eq("id", srv.id);
      if (error) throw error;
      await onRefresh();
    } catch (err) {
      showToast({ title: "Update Failed", message: err.message, type: "error" });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteService = async (srv) => {
    if (!supabase || busyId) return;
    setBusyId(srv.id);
    try {
      const { error } = await supabase
        .from("services")
        .delete()
        .eq("id", srv.id);
      if (error) throw error;
      showToast({
        title: "Service Deleted",
        message: `${srv.title} was removed.`,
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
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-5 shadow-2xs sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSubTab("products")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
              subTab === "products"
                ? "bg-[#0F5278] text-[#FFFFFF]"
                : "border border-[#D0D5DA] bg-[#F5F6F7] text-[#2B1608] hover:border-[#426680]"
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Retail Beans &amp; Gear ({products.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab("services")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
              subTab === "services"
                ? "bg-[#0F5278] text-[#FFFFFF]"
                : "border border-[#D0D5DA] bg-[#F5F6F7] text-[#2B1608] hover:border-[#426680]"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>Catering &amp; Workshops ({services.length})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={
            subTab === "products" ? openCreateProduct : openCreateService
          }
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0F5278] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#426680] sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          {subTab === "products" ? "Add Retail Product" : "Add Café Service"}
        </button>
      </div>

      {/* =====================================================================
          SUB-TAB A: RETAIL PRODUCTS
      ====================================================================== */}
      {subTab === "products" && (
        <>
          {products.length === 0 ? (
            <div className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-12 text-center">
              <p className="font-editorial text-2xl font-semibold text-[#2B1608]">
                No retail products added yet
              </p>
              <p className="mt-1.5 text-sm text-[#7A5036]">
                Click “Add Retail Product” or run the Sample Data Seeder in Overview.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {products.map((prod) => (
                <article
                  key={prod.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-2xs"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="rounded-full bg-[#A8CBE0]/65 px-2.5 py-0.5 text-[11px] font-semibold text-[#2B1608]">
                          {prod.category}
                        </span>
                        <h3 className="font-editorial mt-2 text-2xl font-semibold text-[#2B1608]">
                          {prod.name}
                        </h3>
                      </div>

                      <span className="tabular-prices rounded-lg border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-1 text-base font-bold text-[#2B1608]">
                        ₱{Number(prod.price).toFixed(2)}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs font-medium text-[#7A5036]">
                      {[prod.origin, prod.roast_level, prod.weight]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-[#7A5036]">
                      {prod.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#D0D5DA] pt-4">
                    <button
                      type="button"
                      disabled={busyId === prod.id}
                      onClick={() => handleToggleProductStock(prod)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        prod.in_stock
                          ? "bg-[#A8CBE0]/75 text-[#2B1608] hover:bg-[#A8CBE0]"
                          : "border border-[#7A5036]/45 bg-[#E2E4E6] text-[#7A5036]"
                      }`}
                    >
                      {prod.in_stock ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#0F5278]" />
                          In Stock
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Out of Stock
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditProduct(prod)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#426680] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold text-[#0F5278] hover:bg-[#0F5278] hover:text-[#FFFFFF]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>

                      <button
                        type="button"
                        disabled={busyId === prod.id}
                        onClick={() => handleDeleteProduct(prod)}
                        aria-label={`Delete ${prod.name}`}
                        className="rounded-lg border border-[#D0D5DA] bg-[#FFFFFF] p-2 text-[#7A5036] hover:border-[#7A5036] hover:text-[#2B1608]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {/* =====================================================================
          SUB-TAB B: HOSPITALITY SERVICES
      ====================================================================== */}
      {subTab === "services" && (
        <>
          {services.length === 0 ? (
            <div className="rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-12 text-center">
              <p className="font-editorial text-2xl font-semibold text-[#2B1608]">
                No hospitality services configured yet
              </p>
              <p className="mt-1.5 text-sm text-[#7A5036]">
                Click “Add Café Service” or seed sample data from the Overview tab.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {services.map((srv) => (
                <article
                  key={srv.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-2xs"
                >
                  <div>
                    <span className="text-[11px] font-semibold tracking-wider text-[#7A5036] uppercase">
                      {srv.subtitle}
                    </span>
                    <h3 className="font-editorial mt-1 text-2xl font-semibold text-[#2B1608]">
                      {srv.title}
                    </h3>
                    {srv.price_label && (
                      <p className="tabular-prices mt-2 inline-block rounded-lg border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-1 text-xs font-bold text-[#0F5278]">
                        {srv.price_label}
                      </p>
                    )}
                    <p className="mt-3 text-sm leading-relaxed text-[#7A5036]">
                      {srv.description}
                    </p>

                    {Array.isArray(srv.highlights) &&
                      srv.highlights.length > 0 && (
                        <ul className="mt-4 space-y-1.5 border-t border-[#D0D5DA] pt-3 text-xs text-[#2B1608]">
                          {srv.highlights.map((line, idx) => (
                            <li key={idx}>• {line}</li>
                          ))}
                        </ul>
                      )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#D0D5DA] pt-4">
                    <button
                      type="button"
                      disabled={busyId === srv.id}
                      onClick={() => handleToggleServiceActive(srv)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                        srv.active
                          ? "bg-[#A8CBE0]/75 text-[#2B1608]"
                          : "border border-[#D0D5DA] bg-[#E2E4E6] text-[#7A5036]"
                      }`}
                    >
                      {srv.active ? "Active on Site" : "Hidden"}
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditService(srv)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#426680] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold text-[#0F5278] hover:bg-[#0F5278] hover:text-[#FFFFFF]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>

                      <button
                        type="button"
                        disabled={busyId === srv.id}
                        onClick={() => handleDeleteService(srv)}
                        aria-label={`Delete ${srv.title}`}
                        className="rounded-lg border border-[#D0D5DA] bg-[#FFFFFF] p-2 text-[#7A5036] hover:border-[#7A5036] hover:text-[#2B1608]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {/* =====================================================================
          ADD / EDIT PRODUCT MODAL
      ====================================================================== */}
      {productModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#2B1608]/50 p-4 backdrop-blur-xs"
        >
          <div className="my-8 w-full max-w-lg rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-xl sm:p-8">
            <div className="flex items-center justify-between border-b border-[#D0D5DA] pb-3">
              <h3 className="font-editorial text-2xl font-semibold text-[#2B1608]">
                {editingProduct ? "Edit Retail Product" : "New Retail Product"}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="rounded-full border border-[#D0D5DA] p-1.5 text-[#2B1608]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#2B1608]">
                  Product Name *
                </label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm({ ...productForm, name: e.target.value })
                  }
                  placeholder="e.g., Ethiopia Worka Sakaro"
                  className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-sm text-[#2B1608]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#2B1608]">
                    Category
                  </label>
                  <select
                    value={productForm.category}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        category: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-2 text-sm text-[#2B1608]"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2B1608]">
                    Price (PHP ₱) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm({ ...productForm, price: e.target.value })
                    }
                    placeholder="850.00"
                    className="tabular-prices mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-sm text-[#2B1608]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#2B1608]">
                    Origin / Spec
                  </label>
                  <input
                    type="text"
                    value={productForm.origin}
                    onChange={(e) =>
                      setProductForm({ ...productForm, origin: e.target.value })
                    }
                    placeholder="Gedeb, Ethiopia"
                    className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-2 text-xs text-[#2B1608]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2B1608]">
                    Roast / Type
                  </label>
                  <input
                    type="text"
                    value={productForm.roast_level}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        roast_level: e.target.value,
                      })
                    }
                    placeholder="Light"
                    className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-2 text-xs text-[#2B1608]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2B1608]">
                    Weight / Size
                  </label>
                  <input
                    type="text"
                    value={productForm.weight}
                    onChange={(e) =>
                      setProductForm({ ...productForm, weight: e.target.value })
                    }
                    placeholder="340g / 12 oz"
                    className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3 py-2 text-xs text-[#2B1608]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2B1608]">
                  Tasting Notes / Description
                </label>
                <textarea
                  rows={2}
                  value={productForm.description}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      description: e.target.value,
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-sm text-[#2B1608]"
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#2B1608]">
                <input
                  type="checkbox"
                  checked={productForm.in_stock}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      in_stock: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-[#0F5278]"
                />
                <span>Available in Stock on Public Storefront</span>
              </label>

              <div className="flex justify-end gap-3 border-t border-[#D0D5DA] pt-4">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="rounded-full border border-[#D0D5DA] px-5 py-2 text-xs font-semibold text-[#2B1608]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0F5278] px-6 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#426680] disabled:opacity-65"
                >
                  {savingProduct ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Save Product
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          ADD / EDIT SERVICE MODAL
      ====================================================================== */}
      {serviceModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#2B1608]/50 p-4 backdrop-blur-xs"
        >
          <div className="my-8 w-full max-w-lg rounded-2xl border border-[#D0D5DA] bg-[#FFFFFF] p-6 shadow-xl sm:p-8">
            <div className="flex items-center justify-between border-b border-[#D0D5DA] pb-3">
              <h3 className="font-editorial text-2xl font-semibold text-[#2B1608]">
                {editingService ? "Edit Café Service" : "New Café Service"}
              </h3>
              <button
                type="button"
                onClick={() => setServiceModalOpen(false)}
                className="rounded-full border border-[#D0D5DA] p-1.5 text-[#2B1608]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#2B1608]">
                  Service Title *
                </label>
                <input
                  type="text"
                  value={serviceForm.title}
                  onChange={(e) =>
                    setServiceForm({ ...serviceForm, title: e.target.value })
                  }
                  placeholder="e.g., Private Event Coffee Cart Catering"
                  className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-sm text-[#2B1608]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#2B1608]">
                    Subtitle / Category
                  </label>
                  <input
                    type="text"
                    value={serviceForm.subtitle}
                    onChange={(e) =>
                      setServiceForm({
                        ...serviceForm,
                        subtitle: e.target.value,
                      })
                    }
                    placeholder="Mobile Espresso Bar"
                    className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-xs text-[#2B1608]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2B1608]">
                    Pricing Label
                  </label>
                  <input
                    type="text"
                    value={serviceForm.price_label}
                    onChange={(e) =>
                      setServiceForm({
                        ...serviceForm,
                        price_label: e.target.value,
                      })
                    }
                    placeholder="Starting at ₱18,500"
                    className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-xs text-[#2B1608]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2B1608]">
                  Overview Description
                </label>
                <textarea
                  rows={2}
                  value={serviceForm.description}
                  onChange={(e) =>
                    setServiceForm({
                      ...serviceForm,
                      description: e.target.value,
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-sm text-[#2B1608]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2B1608]">
                  Included Highlights (One per line)
                </label>
                <textarea
                  rows={3}
                  value={serviceForm.highlightsText}
                  onChange={(e) =>
                    setServiceForm({
                      ...serviceForm,
                      highlightsText: e.target.value,
                    })
                  }
                  placeholder={
                    "Custom dual-boiler espresso cart\nTwo senior Doc’s baristas\nBespoke printed menus"
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D0D5DA] bg-[#F5F6F7] px-3.5 py-2 text-xs text-[#2B1608]"
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#2B1608]">
                <input
                  type="checkbox"
                  checked={serviceForm.active}
                  onChange={(e) =>
                    setServiceForm({ ...serviceForm, active: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#0F5278]"
                />
                <span>Display Service on Public Website</span>
              </label>

              <div className="flex justify-end gap-3 border-t border-[#D0D5DA] pt-4">
                <button
                  type="button"
                  onClick={() => setServiceModalOpen(false)}
                  className="rounded-full border border-[#D0D5DA] px-5 py-2 text-xs font-semibold text-[#2B1608]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingService}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0F5278] px-6 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#426680] disabled:opacity-65"
                >
                  {savingService ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Save Service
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