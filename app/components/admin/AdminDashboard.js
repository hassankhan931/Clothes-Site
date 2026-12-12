"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  CircleDollarSign,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Mail,
  Package,
  PackageCheck,
  Plus,
  Search,
  ShoppingBag,
  ShieldCheck,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import {
  countUnrecognizedOrderStatuses,
  getOrderStatusLabel,
  ORDER_STATUSES,
  UNRECOGNIZED_ORDER_STATUS_FILTER,
} from "../../lib/order-update.mjs";
import { formatPrice } from "../../lib/utils";
import { getColorLabel, isHexColor } from "../../lib/color-label.mjs";
import AdminManagementPanel from "./AdminManagementPanel";

const PAYMENT_STATUS_TRANSITIONS = {
  pending: ["paid"],
  pending_verification: ["paid", "failed"],
  paid: ["refunded"],
  failed: [],
  refunded: [],
};
const ORDER_STATUS_ICONS = {
  pending: Boxes,
  confirmed: CheckCircle2,
  processing: LoaderCircle,
  shipped: Truck,
  out_for_delivery: Truck,
  delivered: PackageCheck,
  cancelled: X,
};
const SIZES = ["XS", "S", "M", "L", "XL"];
const TABS = [
  { id: "overview", label: "Dashboard", Icon: LayoutDashboard },
  { id: "products", label: "Products", Icon: Package },
  { id: "orders", label: "Orders", Icon: ShoppingBag },
  { id: "messages", label: "Messages", Icon: Mail },
  { id: "admins", label: "Manage Admins", Icon: ShieldCheck },
];

const EMPTY_PRODUCT = {
  name: "",
  slug: "",
  description: "",
  category: "",
  fabric: "",
  imageUrls: "",
  price: "",
  salePrice: "",
  sizes: ["S", "M", "L"],
  colors: [],
  stock: "",
  featured: false,
  status: "active",
  badge: "",
};

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    cache: "no-store",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "The request could not be completed.");
  }
  return data;
}

function labelForStatus(status) {
  if (ORDER_STATUSES.includes(status)) return getOrderStatusLabel(status);
  return String(status || "unknown").replaceAll("_", " ");
}

function dateLabel(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function StatusBadge({ status }) {
  return (
    <span className="inline-flex rounded-full bg-[#E8D5D0] px-3 py-1 text-[10px] font-semibold capitalize text-[#49372D]">
      {labelForStatus(status || "unknown")}
    </span>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const { signOut } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [overview, setOverview] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingOrderId, setDeletingOrderId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState("");
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderNote, setOrderNote] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("");
  const [orderFrom, setOrderFrom] = useState("");
  const [orderTo, setOrderTo] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [productStatusFilter, setProductStatusFilter] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("");
  const [ordersPage, setOrdersPage] = useState({ hasMore: false });
  const [productsPage, setProductsPage] = useState({ hasMore: false });

  const loadOverview = useCallback(async () => {
    const data = await requestJson("/api/admin/overview");
    setOverview(data);
  }, []);

  const loadProducts = useCallback(async (filters = {}) => {
    const params = new URLSearchParams({
      includeInactive: "1",
      limit: "100",
      ...(filters.query ? { q: filters.query } : {}),
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.category ? { category: filters.category } : {}),
    });
    const data = await requestJson(`/api/products?${params}`);
    setProducts(data.products || []);
    setProductsPage(data.page || { hasMore: false });
  }, []);

  const loadOrders = useCallback(async (filters = {}) => {
    const params = new URLSearchParams({
      limit: "50",
      ...(filters.query ? { q: filters.query } : {}),
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.from ? { from: filters.from } : {}),
      ...(filters.to ? { to: filters.to } : {}),
    });
    const data = await requestJson(`/api/admin/orders?${params}`);
    setOrders(data.orders || []);
    setOrdersPage(data.page || { hasMore: false });
  }, []);

  const loadMessages = useCallback(async (options = {}) => {
    const data = await requestJson("/api/admin/messages?limit=100", options);
    return data.messages || [];
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [, , , latestMessages] = await Promise.all([
        loadOverview(),
        loadProducts({
          query: productSearch,
          status: productStatusFilter,
          category: productCategoryFilter,
        }),
        loadOrders({
          query: orderSearch,
          status: orderStatusFilter,
          from: orderFrom,
          to: orderTo,
        }),
        loadMessages(),
      ]);
      setMessages(latestMessages);
    } catch (loadError) {
      setError(loadError.message || "Unable to load the admin dashboard.");
    } finally {
      setLoading(false);
    }
  }, [
    loadOrders,
    loadMessages,
    loadOverview,
    loadProducts,
    orderFrom,
    orderSearch,
    orderStatusFilter,
    orderTo,
    productCategoryFilter,
    productSearch,
    productStatusFilter,
  ]);

  useEffect(() => {
    let active = true;
    Promise.all([
      requestJson("/api/admin/overview"),
      requestJson("/api/products?includeInactive=1&limit=100"),
      requestJson("/api/admin/orders?limit=50"),
      loadMessages(),
    ])
      .then(([overviewData, productsData, ordersData, messagesData]) => {
        if (!active) return;
        setOverview(overviewData);
        setProducts(productsData.products || []);
        setProductsPage(productsData.page || { hasMore: false });
        setOrders(ordersData.orders || []);
        setOrdersPage(ordersData.page || { hasMore: false });
        setMessages(messagesData);
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message || "Unable to load the admin dashboard.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadMessages]);

  useEffect(() => {
    if (activeTab !== "messages") return;

    let active = true;
    let inFlight = false;
    const controller = new AbortController();

    async function refreshMessages() {
      if (
        !active ||
        inFlight ||
        document.visibilityState !== "visible"
      ) {
        return;
      }

      inFlight = true;
      try {
        const latestMessages = await loadMessages({
          signal: controller.signal,
        });
        if (active) setMessages(latestMessages);
      } catch (loadError) {
        if (active && !controller.signal.aborted) {
          setError(loadError.message || "Unable to load customer messages.");
        }
      } finally {
        inFlight = false;
      }
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        void refreshMessages();
      }
    }

    void refreshMessages();
    const intervalId = window.setInterval(refreshMessages, 15_000);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      active = false;
      controller.abort();
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [activeTab, loadMessages]);

  const productCategories = useMemo(
    () => [...new Set(products.map((product) => product.category))].sort(),
    [products],
  );

  async function handleSignOut() {
    setError("");
    try {
      await signOut();
      router.replace("/");
      router.refresh();
    } catch (signOutError) {
      setError(signOutError.message || "Unable to sign out.");
    }
  }

  function openNewProduct() {
    setEditingProductId("");
    setProductForm(EMPTY_PRODUCT);
    setProductDialogOpen(true);
  }

  function openEditProduct(product) {
    setEditingProductId(product.id);
    setProductForm({
      name: product.name,
      slug: product.slug,
      description: product.description || "",
      category: product.category || "",
      fabric: product.fabric || "",
      imageUrls: (product.images || [product.image]).filter(Boolean).join("\n"),
      price: String(product.regularPrice ?? product.price ?? ""),
      salePrice: product.salePrice == null ? "" : String(product.salePrice),
      sizes: product.sizes || [],
      colors: (product.colors || []).map((color) => ({
        hex: color.hex || "#FCFAF6",
        pickerHex: isHexColor(color.hex) ? color.hex : "#FCFAF6",
        imageUrls: (color.images || []).join("\n"),
      })),
      stock: product.stock == null ? "" : String(product.stock),
      featured: Boolean(product.featured),
      status: product.status || "active",
      badge: product.badge || "",
    });
    setProductDialogOpen(true);
  }

  async function submitProduct(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    const payload = {
      name: productForm.name,
      slug: productForm.slug,
      description: productForm.description,
      category: productForm.category,
      fabric: productForm.fabric,
      images: productForm.imageUrls
        .split(/\r?\n/)
        .map((url) => url.trim())
        .filter(Boolean),
      price: Number(productForm.price),
      salePrice: productForm.salePrice ? Number(productForm.salePrice) : null,
      sizes: productForm.sizes,
      colors: productForm.colors.map((color) => ({
        name: getColorLabel(color.hex),
        hex: color.hex,
        images: color.imageUrls
          .split(/\r?\n/)
          .map((url) => url.trim())
          .filter(Boolean),
      })),
      stock: Number(productForm.stock),
      featured: productForm.featured,
      status: productForm.status,
      badge: productForm.badge,
    };

    try {
      await requestJson(
        editingProductId
          ? `/api/products/${encodeURIComponent(editingProductId)}`
          : "/api/products",
        {
          method: editingProductId ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        },
      );
      setProductDialogOpen(false);
      setNotice(editingProductId ? "Product updated." : "Product created.");
      await refresh();
    } catch (saveError) {
      setError(saveError.message || "Unable to save this product.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(product) {
    if (!window.confirm(`Delete "${product.name}"? This will not alter past orders.`)) {
      return;
    }
    setError("");
    setNotice("");
    try {
      await requestJson(`/api/products/${encodeURIComponent(product.id)}`, {
        method: "DELETE",
      });
      setNotice("Product deleted. Historical order snapshots are unchanged.");
      await refresh();
    } catch (deleteError) {
      setError(deleteError.message || "Unable to delete this product.");
    }
  }

  async function deleteOrder(order) {
    const confirmed = window.confirm(
      `Permanently delete order ${order.trackingId}? This cannot be undone. Any attached payment-proof asset will be left in Cloudinary and may become orphaned. Stock will be restored unless this order is already cancelled.`,
    );
    if (!confirmed) return;

    setDeletingOrderId(order.id);
    setError("");
    setNotice("");
    try {
      await requestJson(`/api/admin/orders/${encodeURIComponent(order.id)}`, {
        method: "DELETE",
      });
      await refresh();
      setNotice("Order deleted. Any external payment-proof asset was retained.");
    } catch (deleteError) {
      setError(deleteError.message || "Unable to delete this order.");
    } finally {
      setDeletingOrderId("");
    }
  }

  async function loadMoreProducts() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        includeInactive: "1",
        limit: "100",
        skip: String(products.length),
        ...(productSearch ? { q: productSearch } : {}),
        ...(productStatusFilter ? { status: productStatusFilter } : {}),
        ...(productCategoryFilter ? { category: productCategoryFilter } : {}),
      });
      const data = await requestJson(`/api/products?${params}`);
      setProducts((current) => [...current, ...(data.products || [])]);
      setProductsPage(data.page || { hasMore: false });
    } catch (loadError) {
      setError(loadError.message || "Unable to load more products.");
    } finally {
      setLoading(false);
    }
  }

  async function loadMoreOrders() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: "50",
        skip: String(orders.length),
        ...(orderSearch ? { q: orderSearch } : {}),
        ...(orderStatusFilter ? { status: orderStatusFilter } : {}),
        ...(orderFrom ? { from: orderFrom } : {}),
        ...(orderTo ? { to: orderTo } : {}),
      });
      const data = await requestJson(`/api/admin/orders?${params}`);
      setOrders((current) => [...current, ...(data.orders || [])]);
      setOrdersPage(data.page || { hasMore: false });
    } catch (loadError) {
      setError(loadError.message || "Unable to load more orders.");
    } finally {
      setLoading(false);
    }
  }

  async function openOrder(order) {
    setError("");
    try {
      const data = await requestJson(`/api/admin/orders/${order.id}`);
      setSelectedOrder(data.order);
      setOrderNote("");
    } catch (loadError) {
      setError(loadError.message || "Unable to load order details.");
    }
  }

  async function updateOrder(event) {
    event.preventDefault();
    if (!selectedOrder) return;

    const formData = new FormData(event.currentTarget);
    const nextStatus = String(formData.get("status") || "");
    const currentStatus = selectedOrder.status || "";
    if (
      nextStatus === "cancelled" &&
      selectedOrder.status !== "cancelled" &&
      !window.confirm("Cancel this order? Tracked stock will be restored.")
    ) {
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");
    const trackingInfo = {};
    const trackingFields = [
      ["carrier", selectedOrder.trackingInfo?.carrier || ""],
      ["trackingNumber", selectedOrder.trackingInfo?.trackingNumber || ""],
      ["trackingUrl", selectedOrder.trackingInfo?.trackingUrl || ""],
      [
        "estimatedDelivery",
        selectedOrder.trackingInfo?.estimatedDelivery
          ? new Date(selectedOrder.trackingInfo.estimatedDelivery)
              .toISOString()
              .slice(0, 10)
          : "",
      ],
    ];
    for (const [field, currentValue] of trackingFields) {
      const submittedValue = String(formData.get(field) || "");
      if (submittedValue !== currentValue) {
        trackingInfo[field] = submittedValue || null;
      }
    }

    const payload = {
      ...(nextStatus !== currentStatus ? { status: nextStatus } : {}),
      paymentStatus: String(formData.get("paymentStatus")),
      note: orderNote.trim(),
      ...(Object.keys(trackingInfo).length ? { trackingInfo } : {}),
    };

    try {
      const data = await requestJson(`/api/admin/orders/${selectedOrder.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setSelectedOrder(data.order);
      setNotice("Order changes saved.");
      await refresh();
    } catch (saveError) {
      setError(saveError.message || "Unable to update this order.");
    } finally {
      setSaving(false);
    }
  }

  const statusCounts = overview?.ordersByStatus || {};
  const unrecognizedOrderCount = countUnrecognizedOrderStatuses(statusCounts);
  const statCards = [
    {
      label: "Total products",
      value: overview?.totalProducts ?? "—",
      Icon: Package,
    },
    {
      label: "Total orders",
      value: overview?.totalOrders ?? "—",
      Icon: ShoppingBag,
    },
    ...ORDER_STATUSES.map((status) => ({
      label: `${getOrderStatusLabel(status)} orders`,
      value: statusCounts[status] || 0,
      Icon: ORDER_STATUS_ICONS[status],
    })),
    ...(unrecognizedOrderCount
      ? [
          {
            label: "Unrecognized status",
            value: unrecognizedOrderCount,
            Icon: X,
          },
        ]
      : []),
    {
      label: "Recorded sales",
      value: formatPrice(overview?.totalSales || 0),
      Icon: CircleDollarSign,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F0E8] text-[#49372D]">
      <header className="sticky top-0 z-30 border-b border-[#49372D]/10 bg-[#FCFAF6]/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-[1500px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
          <div>
            <p className="font-serif text-xl">K.Collection</p>
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#B98E86]">
              Administration
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 rounded-lg border border-[#49372D]/15 px-3 py-2 text-xs hover:bg-[#E8D5D0]"
          >
            <LogOut size={15} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-5 px-4 py-6 sm:px-7 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-8 lg:px-10 lg:py-8">
        <nav
          aria-label="Admin navigation"
          className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible"
        >
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm ${
                activeTab === id
                  ? "bg-[#49372D] font-semibold text-[#FCFAF6]"
                  : "text-[#49372D]/70 hover:bg-[#E8D5D0]"
              }`}
            >
              <Icon size={17} />
              {label}
            </button>
          ))}
        </nav>

        <main className="min-w-0">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#B98E86]">
                K.Collection / Admin
              </p>
              <h1 className="mt-1 font-serif text-2xl sm:text-3xl">
                {TABS.find((tab) => tab.id === activeTab)?.label}
              </h1>
            </div>
            {activeTab === "products" && (
              <button
                type="button"
                onClick={openNewProduct}
                className="inline-flex items-center gap-2 rounded-lg bg-[#49372D] px-4 py-3 text-xs font-semibold text-[#FCFAF6] hover:bg-[#705448]"
              >
                <Plus size={16} />
                Add product
              </button>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start justify-between gap-4 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              <span>{error}</span>
              <button type="button" onClick={() => setError("")} aria-label="Dismiss error">
                <X size={16} />
              </button>
            </div>
          )}
          {notice && (
            <p
              role="status"
              className="mb-5 border border-green-800/20 bg-green-50 px-4 py-3 text-sm text-green-900"
            >
              {notice}
            </p>
          )}

          {loading && !overview ? (
            <div className="flex min-h-48 items-center justify-center">
              <LoaderCircle className="animate-spin text-[#B98E86]" />
              <span className="ml-3 text-sm">Loading store data…</span>
            </div>
          ) : activeTab === "overview" ? (
            <Overview
              overview={overview}
              statCards={statCards}
              onViewOrders={() => setActiveTab("orders")}
              onOpenOrder={openOrder}
            />
          ) : activeTab === "products" ? (
            <ProductsPanel
              products={products}
              filters={{
                search: productSearch,
                status: productStatusFilter,
                category: productCategoryFilter,
              }}
              categories={productCategories}
              setSearch={setProductSearch}
              setStatus={setProductStatusFilter}
              setCategory={setProductCategoryFilter}
              onApply={() =>
                loadProducts({
                  query: productSearch,
                  status: productStatusFilter,
                  category: productCategoryFilter,
                }).catch((loadError) =>
                  setError(loadError.message || "Unable to filter products."),
                )
              }
              onEdit={openEditProduct}
              onDelete={deleteProduct}
              onLoadMore={loadMoreProducts}
              hasMore={productsPage.hasMore}
              loading={loading}
            />
          ) : activeTab === "messages" ? (
            <MessagesPanel messages={messages} />
          ) : activeTab === "admins" ? (
            <AdminManagementPanel />
          ) : (
            <OrdersPanel
              orders={orders}
              filters={{
                search: orderSearch,
                status: orderStatusFilter,
                from: orderFrom,
                to: orderTo,
              }}
              setSearch={setOrderSearch}
              setStatus={setOrderStatusFilter}
              setFrom={setOrderFrom}
              setTo={setOrderTo}
              onApply={() =>
                loadOrders({
                  query: orderSearch,
                  status: orderStatusFilter,
                  from: orderFrom,
                  to: orderTo,
                }).catch((loadError) =>
                  setError(loadError.message || "Unable to filter orders."),
                )
              }
              onOpenOrder={openOrder}
              onDeleteOrder={deleteOrder}
              deletingOrderId={deletingOrderId}
              onLoadMore={loadMoreOrders}
              hasMore={ordersPage.hasMore}
              loading={loading}
            />
          )}
        </main>
      </div>

      <AnimatePresence>
        {productDialogOpen && (
          <ProductDialog
            form={productForm}
            setForm={setProductForm}
            isEditing={Boolean(editingProductId)}
            saving={saving}
            onClose={() => setProductDialogOpen(false)}
            onSubmit={submitProduct}
          />
        )}
        {selectedOrder && (
          <OrderDialog
            order={selectedOrder}
            note={orderNote}
            setNote={setOrderNote}
            saving={saving}
            onClose={() => setSelectedOrder(null)}
            onSubmit={updateOrder}
          />
        )}
      </AnimatePresence>

      <footer className="pb-6 text-center text-[10px] text-[#49372D]/50">
        K.Collection Administration
      </footer>
    </div>
  );
}

function Overview({ overview, statCards, onViewOrders, onOpenOrder }) {
  if (!overview) {
    return (
      <EmptyPanel
        title="Dashboard data is unavailable"
        description="Refresh the page after checking the database connection."
      />
    );
  }

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ label, value, Icon }, index) => (
          <motion.article
            key={label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.035 }}
            className="rounded-2xl border border-[#49372D]/10 bg-[#FCFAF6] p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[#49372D]/65">{label}</span>
              <Icon size={17} className="text-[#B98E86]" />
            </div>
            <p className="mt-4 font-serif text-2xl">{value}</p>
          </motion.article>
        ))}
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <section className="overflow-hidden rounded-2xl border border-[#49372D]/10 bg-[#FCFAF6]">
          <div className="flex items-center justify-between border-b border-[#49372D]/10 p-4 sm:p-5">
            <div>
              <h2 className="font-serif text-xl">Recent orders</h2>
              <p className="mt-1 text-xs text-[#49372D]/55">Latest recorded customer purchases</p>
            </div>
            <button
              type="button"
              onClick={onViewOrders}
              className="text-xs font-semibold text-[#B98E86] hover:underline"
            >
              View all
            </button>
          </div>
          {(overview.recentOrders || []).length ? (
            <div className="divide-y divide-[#49372D]/10">
              {overview.recentOrders.map((order) => (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => onOpenOrder(order)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[#F5F0E8] sm:px-5"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold">
                      {order.trackingId}
                    </span>
                    <span className="mt-1 block truncate text-[11px] text-[#49372D]/60">
                      {order.customer?.fullName || "Guest"} · {dateLabel(order.createdAt)}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-xs font-semibold">{formatPrice(order.total)}</span>
                    <span className="mt-1 block"><StatusBadge status={order.status} /></span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-[#49372D]/55">
              No orders have been recorded.
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-[#49372D]/10 bg-[#FCFAF6] p-4 sm:p-5">
          <h2 className="font-serif text-xl">Recent products</h2>
          <p className="mt-1 text-xs text-[#49372D]/55">Latest catalog updates</p>
          {(overview.recentProducts || []).length ? (
            <div className="mt-4 divide-y divide-[#49372D]/10">
              {overview.recentProducts.map((product) => (
                <div key={product.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{product.name}</p>
                    <p className="mt-1 truncate text-[11px] text-[#49372D]/55">
                      {product.category} · ID {product.id}
                    </p>
                  </div>
                  <p className="shrink-0 text-xs font-semibold">
                    {formatPrice(product.price)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-[#49372D]/55">
              No products have been recorded.
            </p>
          )}
        </section>
      </div>
    </>
  );
}

function ProductsPanel({
  products,
  filters,
  categories,
  setSearch,
  setStatus,
  setCategory,
  onApply,
  onEdit,
  onDelete,
  onLoadMore,
  hasMore,
  loading,
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#49372D]/10 bg-[#FCFAF6]">
      <div className="grid gap-3 border-b border-[#49372D]/10 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(180px,1fr)_160px_180px_auto] sm:p-5">
        <label className="relative">
          <span className="sr-only">Search products</span>
          <Search size={16} className="absolute left-3 top-3.5 text-[#B98E86]" />
          <input
            value={filters.search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && onApply()}
            placeholder="Search products"
            className="min-h-11 w-full rounded-lg border border-[#49372D]/15 bg-[#F5F0E8] pl-9 pr-3 text-xs outline-none focus:border-[#49372D]"
          />
        </label>
        <select
          aria-label="Filter products by status"
          value={filters.status}
          onChange={(event) => setStatus(event.target.value)}
          className="min-h-11 rounded-lg border border-[#49372D]/15 bg-[#F5F0E8] px-3 text-xs"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <select
          aria-label="Filter products by category"
          value={filters.category}
          onChange={(event) => setCategory(event.target.value)}
          className="min-h-11 rounded-lg border border-[#49372D]/15 bg-[#F5F0E8] px-3 text-xs"
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={onApply}
          className="min-h-11 rounded-lg border border-[#49372D]/15 px-4 text-xs font-semibold hover:bg-[#E8D5D0]"
        >
          Apply filters
        </button>
      </div>
      {products.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-[#F5F0E8] text-[10px] uppercase tracking-wide text-[#49372D]/55">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Product ID</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Fabric</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#49372D]/10">
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="px-4 py-3">
                    <p className="text-xs font-semibold">{product.name}</p>
                    <p className="mt-1 text-[10px] text-[#49372D]/50">{product.slug}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-[10px]">{product.id}</td>
                  <td className="px-4 py-3 text-xs">{product.category}</td>
                  <td className="px-4 py-3 text-xs">{product.fabric || "—"}</td>
                  <td className="px-4 py-3 text-xs">{formatPrice(product.price)}</td>
                  <td className="px-4 py-3 text-xs">{product.stock ?? "Untracked"}</td>
                  <td className="px-4 py-3"><StatusBadge status={product.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button type="button" onClick={() => onEdit(product)} className="text-xs font-semibold text-[#49372D] underline">
                        Edit
                      </button>
                      <button type="button" onClick={() => onDelete(product)} className="text-xs font-semibold text-red-800 underline">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyPanel
          title="No products found"
          description="Try another search or add your first product."
        />
      )}
      {hasMore && (
        <div className="border-t border-[#49372D]/10 p-4 text-center">
          <button type="button" onClick={onLoadMore} disabled={loading} className="text-xs font-semibold text-[#B98E86] underline disabled:opacity-50">
            {loading ? "Loading…" : "Load more products"}
          </button>
        </div>
      )}
    </section>
  );
}

function MessagesPanel({ messages }) {
  return (
    <section className="space-y-3">
      {messages.length ? (
        messages.map((message) => (
          <article
            key={message.id}
            className="min-w-0 rounded-xl border border-[#49372D]/10 bg-[#FCFAF6] p-4 sm:p-5"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h2 className="break-words text-sm font-semibold">
                  {message.subject}
                </h2>
                <p className="mt-1 break-words text-xs">{message.name}</p>
                <a
                  href={`mailto:${message.email}`}
                  className="mt-1 inline-block break-all text-xs text-[#B98E86] underline"
                >
                  {message.email}
                </a>
              </div>
              <time
                dateTime={new Date(message.createdAt).toISOString()}
                className="shrink-0 text-[11px] text-[#49372D]/55"
              >
                {dateLabel(message.createdAt)}
              </time>
            </div>
            <p className="mt-4 whitespace-pre-wrap break-words border-t border-[#49372D]/10 pt-3 text-sm leading-6">
              {message.message}
            </p>
          </article>
        ))
      ) : (
        <EmptyPanel
          title="No customer messages"
          description="Messages submitted through the contact form will appear here."
        />
      )}
    </section>
  );
}

function OrdersPanel({
  orders,
  filters,
  setSearch,
  setStatus,
  setFrom,
  setTo,
  onApply,
  onOpenOrder,
  onDeleteOrder,
  deletingOrderId,
  onLoadMore,
  hasMore,
  loading,
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#49372D]/10 bg-[#FCFAF6]">
      <div className="grid gap-3 border-b border-[#49372D]/10 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(180px,1fr)_160px_150px_150px_auto] sm:p-5">
        <label className="relative">
          <span className="sr-only">Search orders</span>
          <Search size={16} className="absolute left-3 top-3.5 text-[#B98E86]" />
          <input
            value={filters.search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && onApply()}
            placeholder="Tracking ID, name, or email"
            className="min-h-11 w-full rounded-lg border border-[#49372D]/15 bg-[#F5F0E8] pl-9 pr-3 text-xs"
          />
        </label>
        <select
          aria-label="Filter orders by status"
          value={filters.status}
          onChange={(event) => setStatus(event.target.value)}
          className="min-h-11 rounded-lg border border-[#49372D]/15 bg-[#F5F0E8] px-3 text-xs"
        >
          <option value="">All statuses</option>
          <option value={UNRECOGNIZED_ORDER_STATUS_FILTER}>
            Unrecognized legacy statuses
          </option>
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>{labelForStatus(status)}</option>
          ))}
        </select>
        <label className="grid gap-1 text-[10px] text-[#49372D]/65">
          From
          <input type="date" value={filters.from} onChange={(event) => setFrom(event.target.value)} className="min-h-9 rounded-lg border border-[#49372D]/15 bg-[#F5F0E8] px-2 text-xs" />
        </label>
        <label className="grid gap-1 text-[10px] text-[#49372D]/65">
          To
          <input type="date" value={filters.to} onChange={(event) => setTo(event.target.value)} className="min-h-9 rounded-lg border border-[#49372D]/15 bg-[#F5F0E8] px-2 text-xs" />
        </label>
        <button type="button" onClick={onApply} className="min-h-11 rounded-lg border border-[#49372D]/15 px-4 text-xs font-semibold hover:bg-[#E8D5D0]">
          Apply filters
        </button>
      </div>
      {orders.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#F5F0E8] text-[10px] uppercase tracking-wide text-[#49372D]/55">
              <tr>
                <th className="px-4 py-3 font-medium">Tracking ID</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#49372D]/10">
              {orders.map((order) => (
                <tr key={order.id} className="cursor-pointer hover:bg-[#F5F0E8]" onClick={() => onOpenOrder(order)}>
                  <td className="px-4 py-4 text-xs font-semibold">{order.trackingId}</td>
                  <td className="px-4 py-4">
                    <p className="text-xs font-medium">{order.customer?.fullName}</p>
                    <p className="mt-1 text-[10px] text-[#49372D]/55">{order.customer?.email}</p>
                  </td>
                  <td className="px-4 py-4 text-xs">{dateLabel(order.createdAt)}</td>
                  <td className="px-4 py-4 text-xs font-semibold">{formatPrice(order.total)}</td>
                  <td className="px-4 py-4 text-xs">
                    {labelForStatus(order.payment?.status || "pending")}
                  </td>
                  <td className="px-4 py-4"><StatusBadge status={order.status} /></td>
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      aria-label={`Delete order ${order.trackingId}`}
                      disabled={deletingOrderId === order.id}
                      onClick={(event) => {
                        event.stopPropagation();
                        onDeleteOrder(order);
                      }}
                      className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-300 px-3 text-xs font-semibold text-red-800 hover:bg-red-50 disabled:cursor-wait disabled:opacity-50"
                    >
                      {deletingOrderId === order.id ? (
                        <LoaderCircle size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyPanel
          title="No orders found"
          description="Orders will appear here after customers submit checkout."
        />
      )}
      {hasMore && (
        <div className="border-t border-[#49372D]/10 p-4 text-center">
          <button type="button" onClick={onLoadMore} disabled={loading} className="text-xs font-semibold text-[#B98E86] underline disabled:opacity-50">
            {loading ? "Loading…" : "Load more orders"}
          </button>
        </div>
      )}
    </section>
  );
}

function ProductDialog({
  form,
  setForm,
  isEditing,
  saving,
  onClose,
  onSubmit,
}) {
  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function updateColor(index, field, value) {
    updateColorFields(index, { [field]: value });
  }

  function updateColorFields(index, fields) {
    update(
      "colors",
      form.colors.map((color, colorIndex) =>
        colorIndex === index ? { ...color, ...fields } : color,
      ),
    );
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-[#241913]/60 p-2 sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-dialog-title"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 12 }}
        className="max-h-[calc(100dvh-1rem)] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-2xl bg-[#FCFAF6] p-4 sm:max-h-[94vh] sm:p-7"
      >
        <div className="sticky top-0 z-10 mb-4 flex items-start justify-between gap-3 bg-[#FCFAF6] pb-2">
          <div>
            <h2 id="product-dialog-title" className="font-serif text-2xl">
              {isEditing ? "Edit product" : "Add product"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="grid min-h-11 min-w-11 shrink-0 place-items-center rounded-lg hover:bg-[#E8D5D0]"
          >
            <X size={19} />
          </button>
        </div>
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Product name" value={form.name} onChange={(value) => update("name", value)} required maxLength={160} />
          <TextInput label="URL slug" value={form.slug} onChange={(value) => update("slug", value)} placeholder="Generated from name if blank" />
          <TextInput label="Category" value={form.category} onChange={(value) => update("category", value)} placeholder="eastern-wear" required />
          <TextInput label="Fabric (optional)" value={form.fabric} onChange={(value) => update("fabric", value)} maxLength={100} placeholder="Cotton, chiffon blend" />
          <TextInput label="Badge (optional)" value={form.badge} onChange={(value) => update("badge", value)} />
          <TextInput label="Regular price (PKR)" type="number" min="1" step="1" value={form.price} onChange={(value) => update("price", value)} required />
          <TextInput label="Sale price (optional)" type="number" min="1" step="1" value={form.salePrice} onChange={(value) => update("salePrice", value)} />
          <TextInput label="Stock quantity" type="number" min="0" step="1" value={form.stock} onChange={(value) => update("stock", value)} required />
          <label className="grid gap-1.5 text-xs font-medium">
            Status
            <select value={form.status} onChange={(event) => update("status", event.target.value)} className="min-h-11 rounded-lg border border-[#49372D]/15 bg-white px-3 text-xs">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>
          <label className="grid gap-1.5 text-xs font-medium sm:col-span-2">
            Description
            <textarea value={form.description} onChange={(event) => update("description", event.target.value)} maxLength={5000} required rows={3} className="rounded-lg border border-[#49372D]/15 bg-white px-3 py-2 text-xs" />
          </label>
          <label className="grid gap-1.5 text-xs font-medium sm:col-span-2">
            Product image URLs
            <textarea
              value={form.imageUrls}
              onChange={(event) => update("imageUrls", event.target.value)}
              rows={3}
              maxLength={20480}
              placeholder="Paste one HTTPS image URL per line"
              className="w-full rounded-lg border border-[#49372D]/15 bg-white px-3 py-2 text-sm outline-none focus:border-[#49372D]"
            />
            <span className="text-[11px] font-normal text-[#49372D]/60">
              Up to 10 HTTPS or site-relative URLs. Leave blank to remove all images.
            </span>
          </label>
          <fieldset className="grid gap-3 sm:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <legend className="text-xs font-medium">Color variants and images</legend>
              <button
                type="button"
                disabled={form.colors.length >= 20}
                onClick={() =>
                  update("colors", [
                    ...form.colors,
                    {
                      hex: "",
                      pickerHex: "#FCFAF6",
                      imageUrls: "",
                    },
                  ])
                }
                className="min-h-9 rounded-lg border border-[#49372D]/20 px-3 text-xs font-semibold disabled:opacity-50"
              >
                Add color
              </button>
            </div>
            {form.colors.length === 0 ? (
              <p className="rounded-lg bg-[#F5F0E8] px-3 py-3 text-xs text-[#49372D]/60">
                No color variants. Add colors to assign a separate image gallery
                to each option.
              </p>
            ) : (
              <div className="grid gap-3">
                {form.colors.map((color, index) => (
                  <div
                    key={`color-${index}`}
                    className="grid gap-3 rounded-xl border border-[#49372D]/10 bg-white p-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]"
                  >
                    <label className="grid gap-1 text-[11px] font-medium">
                      Color HEX
                      <input
                        type="text"
                        value={color.hex}
                        onChange={(event) => {
                          const hex = event.target.value;
                          if (isHexColor(hex)) {
                            updateColorFields(index, {
                              hex,
                              pickerHex: hex,
                            });
                          } else {
                            updateColor(index, "hex", hex);
                          }
                        }}
                        maxLength={7}
                        pattern="#[0-9A-Fa-f]{6}"
                        placeholder="#FF0000"
                        required
                        className="min-h-10 rounded-lg border border-[#49372D]/15 px-3 text-xs"
                      />
                    </label>
                    <label className="grid gap-1 text-[11px] font-medium">
                      Swatch
                      <input
                        type="color"
                        value={color.pickerHex}
                        onChange={(event) => {
                          const hex = event.target.value.toUpperCase();
                          updateColorFields(index, {
                            hex,
                            pickerHex: hex,
                          });
                        }}
                        aria-label={`Choose color for ${getColorLabel(color.hex) || "new variant"}`}
                        className="h-10 w-full cursor-pointer rounded-lg border border-[#49372D]/15 bg-white p-1 sm:w-16"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        update(
                          "colors",
                          form.colors.filter((_, colorIndex) => colorIndex !== index),
                        )
                      }
                      className="min-h-10 self-end rounded-lg border border-red-300 px-3 text-xs font-semibold text-red-800"
                    >
                      Remove
                    </button>
                    <label className="grid gap-1.5 text-[11px] font-medium sm:col-span-3">
                      {getColorLabel(color.hex) || "Variant"} image URLs (one HTTPS URL per line)
                      <textarea
                        value={color.imageUrls}
                        onChange={(event) =>
                          updateColor(index, "imageUrls", event.target.value)
                        }
                        rows={3}
                        maxLength={20480}
                        placeholder="https://images.example.com/red-front.jpg&#10;https://images.example.com/red-back.jpg"
                        className="w-full rounded-lg border border-[#49372D]/15 px-3 py-2 text-xs outline-none focus:border-[#49372D]"
                      />
                    </label>
                  </div>
                ))}
              </div>
            )}
            <p className="text-[11px] font-normal text-[#49372D]/60">
              Up to 20 colors and 10 images per color. If a variant has no
              images, the product gallery is used. Images use the existing
              external URL storage approach.
            </p>
          </fieldset>
          <fieldset className="sm:col-span-2">
            <legend className="mb-2 text-xs font-medium">Available sizes</legend>
            <div className="flex flex-wrap gap-2">
              {SIZES.map((size) => (
                <label key={size} className="flex items-center gap-2 rounded-lg border border-[#49372D]/15 px-3 py-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.sizes.includes(size)}
                    onChange={(event) =>
                      update(
                        "sizes",
                        event.target.checked
                          ? [...form.sizes, size]
                          : form.sizes.filter((item) => item !== size),
                      )
                    }
                  />
                  {size}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="flex items-center gap-2 text-xs sm:col-span-2">
            <input type="checkbox" checked={form.featured} onChange={(event) => update("featured", event.target.checked)} />
            Feature this product
          </label>
          <div className="sticky bottom-0 flex justify-end gap-2 border-t border-[#49372D]/10 bg-[#FCFAF6] py-3 sm:col-span-2">
            <button type="button" onClick={onClose} className="min-h-11 rounded-lg border border-[#49372D]/20 px-4 text-xs">Cancel</button>
            <button type="submit" disabled={saving} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#49372D] px-4 text-xs font-semibold text-[#FCFAF6] disabled:opacity-50">
              {saving && <LoaderCircle size={14} className="animate-spin" />}
              {isEditing ? "Save changes" : "Create product"}
            </button>
          </div>
        </form>
      </motion.section>
    </motion.div>
  );
}

function OrderDialog({ order, note, setNote, saving, onClose, onSubmit }) {
  const possibleStatuses = ORDER_STATUSES;
  const possiblePaymentStatuses = [
    order.payment.status,
    ...(PAYMENT_STATUS_TRANSITIONS[order.payment.status] || []),
  ];
  const estimatedDelivery = order.trackingInfo?.estimatedDelivery
    ? new Date(order.trackingInfo.estimatedDelivery).toISOString().slice(0, 10)
    : "";

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-[#241913]/60 p-2 sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-dialog-title"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 12 }}
        className="max-h-[calc(100dvh-1rem)] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-2xl bg-[#FCFAF6] p-4 sm:max-h-[94vh] sm:p-7"
      >
        <div className="sticky top-0 z-10 mb-4 flex items-start justify-between gap-3 bg-[#FCFAF6] pb-2">
          <div>
            <h2 id="order-dialog-title" className="font-serif text-2xl">
              Order {order.trackingId}
            </h2>
            <p className="mt-1 text-xs text-[#49372D]/60">{dateLabel(order.createdAt)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order details"
            className="grid min-h-11 min-w-11 shrink-0 place-items-center rounded-lg hover:bg-[#E8D5D0]"
          >
            <X size={19} />
          </button>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
          <div className="space-y-4">
            <section className="rounded-xl border border-[#49372D]/10 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide">Customer & delivery</h3>
              <p className="mt-3 text-sm font-medium">{order.customer?.fullName}</p>
              <p className="mt-1 break-all text-xs">{order.customer?.email} · {order.customer?.phone}</p>
              <p className="mt-2 text-xs leading-5">{order.customer?.address}, {order.customer?.city} {order.customer?.postalCode}</p>
              {order.customer?.notes && <p className="mt-2 text-xs text-[#49372D]/65">Delivery note: {order.customer.notes}</p>}
            </section>

            <section className="rounded-xl border border-[#49372D]/10 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide">Purchased items</h3>
              <div className="mt-3 divide-y divide-[#49372D]/10">
                {order.items.map((item, index) => (
                  <div key={`${item.productId}-${index}`} className="flex justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="mt-1 text-xs text-[#49372D]/60">
                        {item.size ? `Size ${item.size} · ` : ""}
                        {item.color ? `${item.color} · ` : ""}
                        Qty {item.quantity} · {formatPrice(item.unitPrice)} each
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold">{formatPrice(item.lineTotal)}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-2 border-t border-[#49372D]/10 pt-3 text-xs">
                <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(order.pricing?.subtotal || 0)}</span></div>
                <div className="flex justify-between"><span>Shipping</span><span>{formatPrice(order.pricing?.shipping || 0)}</span></div>
                <div className="flex justify-between border-t border-[#49372D]/10 pt-2 font-semibold"><span>Total</span><span>{formatPrice(order.total)}</span></div>
              </div>
            </section>

            <section className="rounded-xl border border-[#49372D]/10 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide">Payment</h3>
              <p className="mt-3 text-sm">{labelForStatus(order.payment?.method)} · {labelForStatus(order.payment?.status)}</p>
              {order.payment?.senderName && <p className="mt-1 text-xs">Sender: {order.payment.senderName}</p>}
              {order.payment?.transactionId && <p className="mt-1 break-all text-xs">Transaction: {order.payment.transactionId}</p>}
              {order.payment?.screenshotInfo && <p className="mt-1 text-xs text-[#49372D]/60">Screenshot submitted: {order.payment.screenshotInfo.name}</p>}
              {order.payment?.screenshotInfo && (
                <a
                  href={`/api/admin/orders/${order.id}/payment-proof`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex text-xs font-semibold text-[#B98E86] underline"
                >
                  View payment screenshot
                  <ArrowUpRight size={13} className="ml-1" />
                </a>
              )}
            </section>
          </div>

          <div className="space-y-4">
            <form onSubmit={onSubmit} className="space-y-3 rounded-xl border border-[#49372D]/10 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide">Update order</h3>
              <label className="grid gap-1 text-xs">
                Order status
                <select name="status" defaultValue={order.status || ""} className="min-h-10 rounded-lg border border-[#49372D]/15 px-3 capitalize">
                  {!ORDER_STATUSES.includes(order.status) && (
                    <option value={order.status || ""}>
                      Keep legacy status: {labelForStatus(order.status)}
                    </option>
                  )}
                  {possibleStatuses.map((status) => <option key={status} value={status}>{labelForStatus(status)}</option>)}
                </select>
              </label>
              <label className="grid gap-1 text-xs">
                Payment status
                <select name="paymentStatus" defaultValue={order.payment?.status} className="min-h-10 rounded-lg border border-[#49372D]/15 px-3">
                  {possiblePaymentStatuses.map((status) => <option key={status} value={status}>{labelForStatus(status)}</option>)}
                </select>
              </label>
              <label className="grid gap-1 text-xs">
                Carrier
                <input name="carrier" defaultValue={order.trackingInfo?.carrier || ""} maxLength={80} className="min-h-10 rounded-lg border border-[#49372D]/15 px-3" />
              </label>
              <label className="grid gap-1 text-xs">
                Carrier tracking number
                <input name="trackingNumber" defaultValue={order.trackingInfo?.trackingNumber || ""} maxLength={120} className="min-h-10 rounded-lg border border-[#49372D]/15 px-3" />
              </label>
              <label className="grid gap-1 text-xs">
                Carrier tracking URL
                <input name="trackingUrl" type="url" defaultValue={order.trackingInfo?.trackingUrl || ""} placeholder="https://" className="min-h-10 rounded-lg border border-[#49372D]/15 px-3" />
              </label>
              <label className="grid gap-1 text-xs">
                Estimated delivery (only if confirmed)
                <input name="estimatedDelivery" type="date" defaultValue={estimatedDelivery} className="min-h-10 rounded-lg border border-[#49372D]/15 px-3" />
              </label>
              <label className="grid gap-1 text-xs">
                Internal status note
                <textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} rows={2} className="rounded-lg border border-[#49372D]/15 px-3 py-2" />
              </label>
              <button type="submit" disabled={saving} className="sticky bottom-0 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#49372D] px-4 text-xs font-semibold text-[#FCFAF6] disabled:opacity-50">
                {saving && <LoaderCircle size={14} className="animate-spin" />}
                Save order changes
              </button>
            </form>

            <section className="rounded-xl border border-[#49372D]/10 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide">Status timeline</h3>
              <ol className="mt-3 space-y-3">
                {(order.statusHistory || []).map((entry, index) => (
                  <li key={`${entry.status}-${entry.timestamp}-${index}`} className="border-l-2 border-[#B98E86] pl-3">
                    <p className="text-xs font-semibold capitalize">{labelForStatus(entry.status)}</p>
                    <p className="mt-1 text-[10px] text-[#49372D]/55">{dateLabel(entry.timestamp)} · {entry.updatedBy}</p>
                    {entry.note && <p className="mt-1 text-xs">{entry.note}</p>}
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      </motion.section>
    </motion.div>
  );
}

function TextInput({ label, type = "text", value, onChange, ...props }) {
  return (
    <label className="grid gap-1.5 text-xs font-medium">
      {label}
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 rounded-lg border border-[#49372D]/15 bg-white px-3 text-xs outline-none focus:border-[#49372D]"
        {...props}
      />
    </label>
  );
}

function EmptyPanel({ title, description }) {
  return (
    <div className="rounded-xl border border-dashed border-[#49372D]/20 px-5 py-12 text-center">
      <Package size={22} className="mx-auto text-[#B98E86]" />
      <h3 className="mt-3 font-serif text-xl">{title}</h3>
      <p className="mt-2 text-xs text-[#49372D]/60">{description}</p>
    </div>
  );
}
