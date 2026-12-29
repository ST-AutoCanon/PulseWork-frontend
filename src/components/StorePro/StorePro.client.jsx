// // "use client";

// // import React, { useCallback, useEffect, useMemo, useState } from "react";
// // import {
// //   FiChevronLeft,
// //   FiEdit2,
// //   FiFilter,
// //   FiPlus,
// //   FiMapPin,
// //   FiSearch,
// //   FiTrash2,
// //   FiX,
// // } from "react-icons/fi";
// // import { useAuth } from "../../context/AuthProvider.client";
// // import "./StorePro.css";

// // const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "";
// // const API_KEY = process.env.NEXT_PUBLIC_API_KEY || "";

// // const EMPTY_PRODUCT = {
// //   name: "",
// //   categoryId: "",
// //   subcategoryId: "",
// //   description: "",
// //   price: "",
// //   offerPrice: "",
// //   stock: "",
// //   sku: "",
// //   status: "Active",
// //   image: "",
// // };

// // const EMPTY_CATEGORY = {
// //   name: "",
// //   icon: "",
// //   description: "",
// //   status: "Active",
// //   subcategories: [],
// // };

// // export default function StorePro({ userRole }) {
// //   const { user, hydrated } = useAuth();
// //   const resolvedRole = String(userRole || user?.role || "").toLowerCase();
// //   const isAdmin = ["admin", "superadmin", "ceo", "hr"].includes(resolvedRole);
// //   const employeeId =
// //     user?.employeeId ??
// //     user?.employee_id ??
// //     user?.id ??
// //     user?.raw?.employee_id ??
// //     null;

// //   const [activeView, setActiveView] = useState("store");
// //   const [categories, setCategories] = useState([]);
// //   const [products, setProducts] = useState([]);
// //   const [requests, setRequests] = useState([]);
// //   const [cart, setCart] = useState([]);
// //   const [searchTerm, setSearchTerm] = useState("");
// //   const [selectedCategory, setSelectedCategory] = useState("All");
// //   const [requestFilter, setRequestFilter] = useState("All");
// //   const [loading, setLoading] = useState(true);
// //   const [saving, setSaving] = useState(false);
// //   const [errorMessage, setErrorMessage] = useState("");
// //   const [successMessage, setSuccessMessage] = useState("");

// //   const [showProductForm, setShowProductForm] = useState(false);
// //   const [editingProduct, setEditingProduct] = useState(null);
// //   const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
// //   const [showCategoryForm, setShowCategoryForm] = useState(false);
// //   const [editingCategory, setEditingCategory] = useState(null);
// //   const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY);
// //   const [selectedRequest, setSelectedRequest] = useState(null);
// //   const [requestRemarks, setRequestRemarks] = useState("");
// //   const [checkoutStep, setCheckoutStep] = useState(1);
// //   const [deliveryOption, setDeliveryOption] = useState("Office Address");
// //   const [deliveryAddress, setDeliveryAddress] = useState("");
// //   const [paymentMode, setPaymentMode] = useState("Salary Deduction");

// //   const headers = useMemo(() => {
// //     const result = { "x-api-key": API_KEY };
// //     if (employeeId) result["x-employee-id"] = String(employeeId);
// //     if (user?.orgId ?? user?.org_id) {
// //       result["x-org-id"] = String(user.orgId ?? user.org_id);
// //     }
// //     return result;
// //   }, [employeeId, user?.orgId, user?.org_id]);

// //   const api = useCallback(
// //     async (path, options = {}) => {
// //       if (!BACKEND_URL) throw new Error("NEXT_PUBLIC_BACKEND_URL is not configured");
// //       const response = await fetch(`${BACKEND_URL.replace(/\/$/, "")}/api/store${path}`, {
// //         ...options,
// //         credentials: "include",
// //         headers: {
// //           ...headers,
// //           ...(options.body ? { "Content-Type": "application/json" } : {}),
// //           ...options.headers,
// //         },
// //       });
// //       const result = await response.json().catch(() => ({}));
// //       if (!response.ok) {
// //         throw new Error(result.message || `Store request failed (${response.status})`);
// //       }
// //       return result.data;
// //     },
// //     [headers],
// //   );

// //   const loadData = useCallback(async () => {
// //     if (!hydrated) return;
// //     if (!user) {
// //       setLoading(false);
// //       return;
// //     }
// //     if (!employeeId) {
// //       setLoading(false);
// //       setErrorMessage("Your employee ID is not available. Please sign in again.");
// //       return;
// //     }
// //     setLoading(true);
// //     setErrorMessage("");
// //     try {
// //       const [categoryData, productData, requestData] = await Promise.all([
// //         api("/categories"),
// //         api(`/products${isAdmin ? "?includeInactive=true" : ""}`),
// //         api(`/requests${isAdmin ? "?admin=true" : ""}`),
// //       ]);
// //       setCategories(categoryData || []);
// //       setProducts(productData || []);
// //       setRequests(requestData || []);
// //       setActiveView((current) => {
// //         if (current !== "store" && current !== "categories") return current;
// //         return isAdmin ? "categories" : "store";
// //       });
// //     } catch (error) {
// //       console.error("Failed to load StorePro data:", error);
// //       setErrorMessage(error.message || "Failed to load the store");
// //     } finally {
// //       setLoading(false);
// //     }
// //   }, [api, employeeId, hydrated, isAdmin, user]);

// //   useEffect(() => {
// //     loadData();
// //   }, [loadData]);

// //   const formatCurrency = (value) =>
// //     new Intl.NumberFormat("en-IN", {
// //       style: "currency",
// //       currency: "INR",
// //       maximumFractionDigits: 2,
// //     }).format(Number(value) || 0);

// //   const filteredProducts = useMemo(
// //     () =>
// //       products.filter((product) => {
// //         const query = searchTerm.trim().toLowerCase();
// //         const matchesSearch =
// //           !query ||
// //           product.name?.toLowerCase().includes(query) ||
// //           product.sku?.toLowerCase().includes(query);
// //         const matchesCategory =
// //           selectedCategory === "All" ||
// //           String(product.categoryId) === String(selectedCategory);
// //         return matchesSearch && matchesCategory;
// //       }),
// //     [products, searchTerm, selectedCategory],
// //   );

// //   const cartTotal = cart.reduce(
// //     (sum, item) => sum + Number(item.offerPrice ?? item.price) * item.qty,
// //     0,
// //   );

// //   const notifyError = (error) => {
// //     console.error("StorePro operation failed:", error);
// //     setSuccessMessage("");
// //     setErrorMessage(error.message || "The operation could not be completed");
// //   };

// //   const notifySuccess = (message) => {
// //     setErrorMessage("");
// //     setSuccessMessage(message);
// //   };

// //   const addToCart = (product) => {
// //     setErrorMessage("");
// //     const existing = cart.find((item) => item.id === product.id);
// //     const nextQuantity = (existing?.qty || 0) + 1;
// //     if (nextQuantity > Number(product.stock)) {
// //       setErrorMessage(`Only ${product.stock} ${product.name} available in stock`);
// //       return;
// //     }
// //     setCart(
// //       existing
// //         ? cart.map((item) =>
// //             item.id === product.id ? { ...item, qty: nextQuantity } : item,
// //           )
// //         : [...cart, { ...product, qty: 1 }],
// //     );
// //   };

// //   const updateQty = (productId, delta) => {
// //     const currentItem = cart.find((item) => item.id === productId);
// //     if (!currentItem) return;
// //     const nextQuantity = Math.max(0, currentItem.qty + delta);
// //     if (nextQuantity > Number(currentItem.stock)) {
// //       setErrorMessage(`Only ${currentItem.stock} ${currentItem.name} available in stock`);
// //       return;
// //     }
// //     setCart(
// //       cart
// //         .map((item) =>
// //           item.id === productId ? { ...item, qty: nextQuantity } : item,
// //         )
// //         .filter((item) => item.qty > 0),
// //     );
// //   };

// //   const saveCategory = async (event) => {
// //     event.preventDefault();
// //     setSaving(true);
// //     try {
// //       await api(
// //         editingCategory ? `/categories/${editingCategory.id}` : "/categories",
// //         {
// //           method: editingCategory ? "PUT" : "POST",
// //           body: JSON.stringify({
// //             ...categoryForm,
// //             subcategories: categoryForm.subcategories
// //               .filter((subcategory) => subcategory.name.trim())
// //               .map((subcategory) => ({
// //                 ...subcategory,
// //                 name: subcategory.name.trim(),
// //               })),
// //           }),
// //         },
// //       );
// //       setShowCategoryForm(false);
// //       setEditingCategory(null);
// //       await loadData();
// //       notifySuccess("Category saved");
// //     } catch (error) {
// //       notifyError(error);
// //     } finally {
// //       setSaving(false);
// //     }
// //   };

// //   const deleteCategory = async (category) => {
// //     if (!window.confirm(`Delete category "${category.name}"?`)) return;
// //     try {
// //       await api(`/categories/${category.id}`, { method: "DELETE" });
// //       await loadData();
// //       notifySuccess("Category deleted");
// //     } catch (error) {
// //       notifyError(error);
// //     }
// //   };

// //   const saveProduct = async (event) => {
// //     event.preventDefault();
// //     const price = Number(productForm.price);
// //     const stock = Number(productForm.stock);
// //     if (!productForm.name.trim() || !productForm.categoryId || price <= 0 || stock < 0) {
// //       setErrorMessage("Enter a product name, category, valid price, and stock quantity");
// //       return;
// //     }
// //     setSaving(true);
// //     try {
// //       const body = {
// //         ...productForm,
// //         name: productForm.name.trim(),
// //         categoryId: Number(productForm.categoryId),
// //         subcategoryId: productForm.subcategoryId || null,
// //         price,
// //         offerPrice: productForm.offerPrice === "" ? null : Number(productForm.offerPrice),
// //         stock,
// //       };
// //       await api(
// //         editingProduct ? `/products/${editingProduct.id}` : "/products",
// //         {
// //           method: editingProduct ? "PUT" : "POST",
// //           body: JSON.stringify(body),
// //         },
// //       );
// //       setShowProductForm(false);
// //       setEditingProduct(null);
// //       await loadData();
// //       notifySuccess("Product saved");
// //     } catch (error) {
// //       notifyError(error);
// //     } finally {
// //       setSaving(false);
// //     }
// //   };

// //   const deleteProduct = async (product) => {
// //     if (!window.confirm(`Delete product "${product.name}"?`)) return;
// //     try {
// //       await api(`/products/${product.id}`, { method: "DELETE" });
// //       await loadData();
// //       notifySuccess("Product deleted");
// //     } catch (error) {
// //       notifyError(error);
// //     }
// //   };

// //   const submitRequest = async () => {
// //     setSaving(true);
// //     try {
// //       await api("/requests", {
// //         method: "POST",
// //         body: JSON.stringify({
// //           items: cart.map((item) => ({
// //             productId: item.id,
// //             quantity: item.qty,
// //           })),
// //           delivery: deliveryOption,
// //           address: deliveryAddress.trim() || null,
// //           payment: paymentMode,
// //         }),
// //       });
// //       setCart([]);
// //       setCheckoutStep(1);
// //       setActiveView("my-requests");
// //       await loadData();
// //       notifySuccess("Purchase request submitted");
// //     } catch (error) {
// //       notifyError(error);
// //     } finally {
// //       setSaving(false);
// //     }
// //   };

// //   const openRequest = async (request) => {
// //     try {
// //       const detail = await api(
// //         `/requests/${request.id}${isAdmin ? "?admin=true" : ""}`,
// //       );
// //       setSelectedRequest(detail);
// //       setRequestRemarks(detail.remarks || "");
// //     } catch (error) {
// //       notifyError(error);
// //     }
// //   };

// //   const updateRequestStatus = async (status) => {
// //     if (!selectedRequest) return;
// //     try {
// //       await api(`/requests/${selectedRequest.id}/status`, {
// //         method: "PATCH",
// //         body: JSON.stringify({ status, remarks: requestRemarks.trim() || null }),
// //       });
// //       setSelectedRequest(null);
// //       await loadData();
// //       notifySuccess(`Request ${status.toLowerCase()}`);
// //     } catch (error) {
// //       notifyError(error);
// //     }
// //   };

// //   const StatusBadge = ({ status }) => {
// //     const map = {
// //       Active: "sp-badge-success",
// //       Pending: "sp-badge-warning",
// //       Approved: "sp-badge-success",
// //       Processed: "sp-badge-success",
// //       Rejected: "sp-badge-danger",
// //       Inactive: "sp-badge-neutral",
// //     };
// //     return <span className={`sp-badge ${map[status] || "sp-badge-neutral"}`}>{status}</span>;
// //   };

// //   const openNewCategory = () => {
// //     setEditingCategory(null);
// //     setCategoryForm(EMPTY_CATEGORY);
// //     setShowCategoryForm(true);
// //   };

// //   const openEditCategory = (category) => {
// //     setEditingCategory(category);
// //     setCategoryForm({
// //       name: category.name,
// //       icon: category.icon || "",
// //       description: category.description || "",
// //       status: category.status || "Active",
// //       subcategories: (category.subcategories || []).map(({ id, name }) => ({ id, name })),
// //     });
// //     setShowCategoryForm(true);
// //   };

// //   const openNewProduct = () => {
// //     setEditingProduct(null);
// //     setProductForm({
// //       ...EMPTY_PRODUCT,
// //       categoryId: categories.find((category) => category.status === "Active")?.id || "",
// //       subcategoryId: "",
// //     });
// //     setShowProductForm(true);
// //   };

// //   const openEditProduct = (product) => {
// //     setEditingProduct(product);
// //     setProductForm({
// //       name: product.name,
// //       categoryId: product.categoryId,
// //       subcategoryId: product.subcategoryId || "",
// //       description: product.description || "",
// //       price: product.price,
// //       offerPrice: product.offerPrice ?? "",
// //       stock: product.stock,
// //       sku: product.sku || "",
// //       status: product.status,
// //       image: product.image || "",
// //     });
// //     setShowProductForm(true);
// //   };

// //   const renderCategories = () => (
// //     <div className="sp-page">
// //       <div className="sp-page-header">
// //         <div>
// //           <h1 className="sp-title">Product Categories</h1>
// //           <p className="sp-subtitle">Manage the categories used by your store</p>
// //         </div>
// //         <button className="sp-btn sp-btn-primary" onClick={openNewCategory}>
// //           <FiPlus /> Add Category
// //         </button>
// //       </div>
// //       <div className="sp-search-bar">
// //         <FiSearch className="sp-search-icon" />
// //         <input
// //           placeholder="Search categories..."
// //           value={searchTerm}
// //           onChange={(event) => setSearchTerm(event.target.value)}
// //         />
// //       </div>
// //       <div className="sp-table-wrap">
// //         <table className="sp-table">
// //           <thead>
// //             <tr>
// //               <th>#</th><th>Category Name</th><th>Subcategories</th><th>Icon</th><th>Products</th><th>Status</th><th>Actions</th>
// //             </tr>
// //           </thead>
// //           <tbody>
// //             {categories
// //               .filter((category) => category.name.toLowerCase().includes(searchTerm.toLowerCase()))
// //               .map((category, index) => (
// //                 <tr key={category.id}>
// //                   <td>{index + 1}</td>
// //                   <td>{category.name}</td>
// //                   <td>{(category.subcategories || []).map((subcategory) => subcategory.name).join(", ") || "—"}</td>
// //                   <td><span className="sp-icon-cell">{category.icon || "—"}</span></td>
// //                   <td>{category.products}</td>
// //                   <td><StatusBadge status={category.status} /></td>
// //                   <td>
// //                     <div className="sp-actions">
// //                       <button className="sp-icon-btn" title="Edit category" onClick={() => openEditCategory(category)}><FiEdit2 /></button>
// //                       <button className="sp-icon-btn danger" title="Delete category" onClick={() => deleteCategory(category)}><FiTrash2 /></button>
// //                     </div>
// //                   </td>
// //                 </tr>
// //               ))}
// //           </tbody>
// //         </table>
// //       </div>
// //       <div className="sp-table-footer">Showing {categories.length} categories</div>
// //     </div>
// //   );

// //   const renderProductForm = () => (
// //     <div className="sp-page">
// //       <div className="sp-page-header">
// //         <button className="sp-btn sp-btn-ghost" onClick={() => setShowProductForm(false)}><FiChevronLeft /> Back</button>
// //         <button className="sp-btn sp-btn-primary" disabled={saving} onClick={() => document.getElementById("sp-product-form")?.requestSubmit()}>
// //           {saving ? "Saving..." : "Save Product"}
// //         </button>
// //       </div>
// //       <form id="sp-product-form" className="sp-form-grid" onSubmit={saveProduct}>
// //         <div className="sp-form-card">
// //           <h3 className="sp-form-section-title">Basic Details</h3>
// //           <div className="sp-field">
// //             <label>Product Name <span className="req">*</span></label>
// //             <input required value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} />
// //           </div>
// //           <div className="sp-field">
// //             <label>Category <span className="req">*</span></label>
// //             <select required value={productForm.categoryId} onChange={(event) => setProductForm({ ...productForm, categoryId: event.target.value, subcategoryId: "" })}>
// //               <option value="">Select category</option>
// //               {categories.filter((category) => category.status === "Active").map((category) => (
// //                 <option key={category.id} value={category.id}>{category.name}</option>
// //               ))}
// //             </select>
// //           </div>
// //           <div className="sp-field">
// //             <label>Subcategory</label>
// //             <select
// //               value={productForm.subcategoryId}
// //               onChange={(event) => setProductForm({ ...productForm, subcategoryId: event.target.value })}
// //               disabled={!productForm.categoryId}
// //             >
// //               <option value="">No subcategory</option>
// //               {(categories.find((category) => String(category.id) === String(productForm.categoryId))?.subcategories || [])
// //                 .filter((subcategory) => subcategory.status === "Active")
// //                 .map((subcategory) => <option key={subcategory.id} value={subcategory.id}>{subcategory.name}</option>)}
// //             </select>
// //           </div>
// //           <div className="sp-field">
// //             <label>Description</label>
// //             <textarea rows={4} value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} />
// //           </div>
// //           <div className="sp-field">
// //             <label>Product Image URL / Path</label>
// //             <input value={productForm.image} onChange={(event) => setProductForm({ ...productForm, image: event.target.value })} placeholder="https://... or /store-images/..." />
// //           </div>
// //           <div className="sp-field checkbox-field">
// //             <label>
// //               <input type="checkbox" checked={productForm.status === "Active"} onChange={(event) => setProductForm({ ...productForm, status: event.target.checked ? "Active" : "Inactive" })} />
// //               Active
// //             </label>
// //           </div>
// //         </div>
// //         <div className="sp-form-card">
// //           <h3 className="sp-form-section-title">Pricing & Inventory</h3>
// //           <div className="sp-field">
// //             <label>Regular Price (₹) <span className="req">*</span></label>
// //             <input required type="number" min="0.01" step="0.01" value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} />
// //           </div>
// //           <div className="sp-field">
// //             <label>Offer Price (₹)</label>
// //             <input type="number" min="0" step="0.01" value={productForm.offerPrice} onChange={(event) => setProductForm({ ...productForm, offerPrice: event.target.value })} />
// //           </div>
// //           <div className="sp-field">
// //             <label>Stock Quantity <span className="req">*</span></label>
// //             <input required type="number" min="0" step="1" value={productForm.stock} onChange={(event) => setProductForm({ ...productForm, stock: event.target.value })} />
// //           </div>
// //           <div className="sp-field">
// //             <label>SKU</label>
// //             <input value={productForm.sku} onChange={(event) => setProductForm({ ...productForm, sku: event.target.value })} />
// //           </div>
// //         </div>
// //       </form>
// //     </div>
// //   );

// //   const renderProducts = () => (
// //     <div className="sp-page">
// //       <div className="sp-page-header">
// //         <h1 className="sp-title">Products</h1>
// //         <button className="sp-btn sp-btn-primary" onClick={openNewProduct}><FiPlus /> Add Product</button>
// //       </div>
// //       <div className="sp-search-bar">
// //         <FiSearch className="sp-search-icon" />
// //         <input placeholder="Search products..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
// //       </div>
// //       <div className="sp-table-wrap">
// //         <table className="sp-table">
// //           <thead><tr><th>Product</th><th>Category</th><th>Subcategory</th><th>Price</th><th>Offer Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
// //           <tbody>
// //             {filteredProducts.map((product) => (
// //               <tr key={product.id}>
// //                 <td data-label="Product">{product.name}<small className="sp-product-sku">{product.sku}</small></td>
// //                 <td data-label="Category">{product.category}</td>
// //                 <td data-label="Subcategory">{product.subcategory || "—"}</td>
// //                 <td data-label="Price">{formatCurrency(product.price)}</td>
// //                 <td data-label="Offer Price">{product.offerPrice ? formatCurrency(product.offerPrice) : "—"}</td>
// //                 <td data-label="Stock">{product.stock}</td>
// //                 <td data-label="Status"><StatusBadge status={product.status} /></td>
// //                 <td data-label="Actions"><div className="sp-actions">
// //                   <button className="sp-icon-btn" title="Edit product" onClick={() => openEditProduct(product)}><FiEdit2 /></button>
// //                   <button className="sp-icon-btn danger" title="Delete product" onClick={() => deleteProduct(product)}><FiTrash2 /></button>
// //                 </div></td>
// //               </tr>
// //             ))}
// //           </tbody>
// //         </table>
// //       </div>
// //     </div>
// //   );

// //   const renderStore = () => (
// //     <div className="sp-page employee-store">
// //       <div className="sp-hero">
// //         <div className="sp-hero-content"><h2>Everything you need for a better workday</h2><p>Quality products for our team</p></div>
// //       </div>
// //       <div className="sp-search-bar">
// //         <FiSearch className="sp-search-icon" />
// //         <input placeholder="Search products..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
// //       </div>
// //       <div className="sp-category-chips">
// //         {[{ id: "All", name: "All Products" }, ...categories.filter((category) => category.status === "Active").map((category) => ({ id: category.id, name: category.name }))].map((category) => (
// //           <button key={category.id} className={`sp-chip ${String(selectedCategory) === String(category.id) ? "active" : ""}`} onClick={() => setSelectedCategory(String(category.id))}>
// //             {category.name}
// //           </button>
// //         ))}
// //       </div>
// //       <div className="sp-section-header"><h3>Products</h3><button className="sp-link" onClick={() => setSelectedCategory("All")}>View All</button></div>
// //       {filteredProducts.length === 0 ? <div className="sp-empty">No products match your search.</div> : (
// //         <div className="sp-product-grid">
// //           {filteredProducts.map((product) => (
// //             <div key={product.id} className="sp-product-card">
// //               <div className="sp-product-img">
// //                 {product.image ? <img src={product.image} alt={product.name} /> : <span>{product.name.charAt(0)}</span>}
// //               </div>
// //               <div className="sp-product-info">
// //                 <h4>{product.name}</h4>
// //                 {product.subcategory && <p className="sp-product-subcategory">{product.subcategory}</p>}
// //                 <p className="sp-product-stock">{product.stock} in stock</p>
// //                 <div className="sp-price-row">
// //                   <span className="sp-offer">{formatCurrency(product.offerPrice ?? product.price)}</span>
// //                   {product.offerPrice !== null && product.offerPrice !== undefined && <span className="sp-original">{formatCurrency(product.price)}</span>}
// //                 </div>
// //                 <div className="sp-qty-add">
// //                   <div className="sp-qty-control">
// //                     <button aria-label={`Decrease ${product.name} quantity`} onClick={() => updateQty(product.id, -1)}>-</button>
// //                     <span>{cart.find((item) => item.id === product.id)?.qty || 0}</span>
// //                     <button aria-label={`Increase ${product.name} quantity`} disabled={Number(product.stock) <= 0} onClick={() => addToCart(product)}>+</button>
// //                   </div>
// //                   <button className="sp-btn sp-btn-primary sp-btn-sm" disabled={Number(product.stock) <= 0} onClick={() => addToCart(product)}>
// //                     {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
// //                   </button>
// //                 </div>
// //               </div>
// //             </div>
// //           ))}
// //         </div>
// //       )}
// //     </div>
// //   );

// //   const renderCart = () => (
// //     <div className="sp-page">
// //       <div className="sp-checkout-steps">
// //         <div className={`step ${checkoutStep >= 1 ? "active" : ""}`}><span>1</span> Cart</div>
// //         <div className={`step ${checkoutStep >= 2 ? "active" : ""}`}><span>2</span> Delivery & Payment</div>
// //         <div className={`step ${checkoutStep >= 3 ? "active" : ""}`}><span>3</span> Review & Submit</div>
// //       </div>
// //       {checkoutStep === 1 && <>
// //         <div className="sp-page-header">
// //           <h1 className="sp-title">Your Cart ({cart.length} products)</h1>
// //           {cart.length > 0 && <button className="sp-btn sp-btn-ghost danger" onClick={() => setCart([])}>Clear Cart</button>}
// //         </div>
// //         {cart.length === 0 ? <div className="sp-empty">Your cart is empty</div> : (
// //           <div className="sp-table-wrap"><table className="sp-table">
// //             <thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Total</th><th /></tr></thead>
// //             <tbody>{cart.map((item) => (
// //               <tr key={item.id}>
// //                 <td data-label="Product">{item.name}</td>
// //                 <td data-label="Price">{formatCurrency(item.offerPrice ?? item.price)}</td>
// //                 <td data-label="Quantity"><div className="sp-qty-control"><button onClick={() => updateQty(item.id, -1)}>-</button><span>{item.qty}</span><button onClick={() => updateQty(item.id, 1)}>+</button></div></td>
// //                 <td data-label="Total">{formatCurrency((item.offerPrice ?? item.price) * item.qty)}</td>
// //                 <td><button className="sp-icon-btn danger" aria-label={`Remove ${item.name}`} onClick={() => setCart((current) => current.filter((entry) => entry.id !== item.id))}><FiTrash2 /></button></td>
// //               </tr>
// //             ))}</tbody>
// //           </table></div>
// //         )}
// //         <div className="sp-cart-footer">
// //           <div className="sp-total">Total Amount: <strong>{formatCurrency(cartTotal)}</strong></div>
// //           <div className="sp-cart-actions">
// //             <button className="sp-btn sp-btn-outline" onClick={() => setActiveView("store")}>← Back to Store</button>
// //             <button className="sp-btn sp-btn-primary" disabled={!cart.length} onClick={() => setCheckoutStep(2)}>Continue</button>
// //           </div>
// //         </div>
// //       </>}
// //       {checkoutStep === 2 && <div className="sp-checkout-grid">
// //         <div className="sp-form-card">
// //           <h3>Delivery Option</h3>
// //           {["Office Address", "New Address", "Collect at Store"].map((option) => (
// //             <label className="sp-radio-card" key={option}>
// //               <input type="radio" name="delivery" checked={deliveryOption === option} onChange={() => setDeliveryOption(option)} />
// //               <div><strong>{option}</strong><p>{option === "Collect at Store" ? "Pick up from the office store" : "Deliver your purchase request"}</p></div>
// //             </label>
// //           ))}
// //           {deliveryOption === "New Address" && <div className="sp-field"><label>Delivery Address *</label><textarea rows={3} value={deliveryAddress} onChange={(event) => setDeliveryAddress(event.target.value)} required /></div>}
// //         </div>
// //         <div className="sp-form-card">
// //           <h3>Payment Mode</h3>
// //           {["Salary Deduction", "Pay at Store", "Online Payment"].map((mode) => (
// //             <label className="sp-radio-card" key={mode}>
// //               <input type="radio" name="payment" checked={paymentMode === mode} onChange={() => setPaymentMode(mode)} />
// //               <div><strong>{mode}</strong><p>{mode === "Salary Deduction" ? "Deduct the approved amount from salary" : mode === "Pay at Store" ? "Pay at the store on collection" : "Online payment"}</p></div>
// //             </label>
// //           ))}
// //         </div>
// //         <div className="sp-cart-footer full">
// //           <div className="sp-total">Total Amount: <strong>{formatCurrency(cartTotal)}</strong></div>
// //           <div className="sp-cart-actions"><button className="sp-btn sp-btn-outline" onClick={() => setCheckoutStep(1)}>← Back</button><button className="sp-btn sp-btn-primary" disabled={!cart.length || (deliveryOption === "New Address" && !deliveryAddress.trim())} onClick={() => setCheckoutStep(3)}>Review Request</button></div>
// //         </div>
// //       </div>}
// //       {checkoutStep === 3 && <div className="sp-form-card">
// //         <h3>Review & Submit</h3>
// //         <p>Submit a request for <strong>{formatCurrency(cartTotal)}</strong> using {paymentMode}, delivery: {deliveryOption}.</p>
// //         <div className="sp-cart-actions" style={{ marginTop: 24 }}>
// //           <button className="sp-btn sp-btn-outline" onClick={() => setCheckoutStep(2)}>← Back</button>
// //           <button className="sp-btn sp-btn-primary" disabled={saving} onClick={submitRequest}>{saving ? "Submitting..." : "Submit Purchase Request"}</button>
// //         </div>
// //       </div>}
// //     </div>
// //   );

// //   const renderRequests = () => {
// //     const visibleRequests = requests.filter((request) => requestFilter === "All" || request.status === requestFilter);
// //     const statuses = ["All", "Pending", "Approved", "Rejected", "Processed"];
// //     return (
// //       <div className="sp-page">
// //         <div className="sp-page-header">
// //           <div><h1 className="sp-title">{isAdmin ? "Purchase Requests" : "My Purchase Requests"}</h1><p className="sp-subtitle">Review request status and details</p></div>
// //           <button className="sp-btn sp-btn-outline" onClick={loadData}><FiFilter /> Refresh</button>
// //         </div>
// //         <div className="sp-tabs">
// //           {statuses.map((status) => <button key={status} className={`sp-tab ${requestFilter === status ? "active" : ""}`} onClick={() => setRequestFilter(status)}>
// //             {status}{status === "All" ? ` (${requests.length})` : ` (${requests.filter((request) => request.status === status).length})`}
// //           </button>)}
// //         </div>
// //         {visibleRequests.length === 0 ? <div className="sp-empty">No purchase requests found.</div> : (
// //           <div className="sp-table-wrap"><table className="sp-table">
// //             <thead><tr><th>Request ID</th>{isAdmin && <th>Employee</th>}<th>Items</th><th>Total</th><th>Delivery</th><th>Payment</th><th>Status</th><th>Action</th></tr></thead>
// //             <tbody>{visibleRequests.map((request) => (
// //               <tr key={request.id}>
// //                 <td data-label="Request ID">{request.code}</td>
// //                 {isAdmin && <td data-label="Employee">{request.employeeId}</td>}
// //                 <td data-label="Items">{request.items}</td>
// //                 <td data-label="Total">{formatCurrency(request.total)}</td>
// //                 <td data-label="Delivery">{request.delivery}</td>
// //                 <td data-label="Payment">{request.payment}</td>
// //                 <td data-label="Status"><StatusBadge status={request.status} /></td>
// //                 <td><button className="sp-btn sp-btn-sm sp-btn-outline" onClick={() => openRequest(request)}>View</button></td>
// //               </tr>
// //             ))}</tbody>
// //           </table></div>
// //         )}
// //         {selectedRequest && <div className="sp-drawer-backdrop" onClick={() => setSelectedRequest(null)}>
// //           <div className="sp-drawer" onClick={(event) => event.stopPropagation()}>
// //             <div className="sp-drawer-header"><h3>Request {selectedRequest.code}</h3><button onClick={() => setSelectedRequest(null)}><FiX /></button></div>
// //             <div className="sp-drawer-body">
// //               <div className="sp-detail-grid">
// //                 <div><label>Employee</label><p>{selectedRequest.employeeId}</p></div>
// //                 <div><label>Status</label><p><StatusBadge status={selectedRequest.status} /></p></div>
// //                 <div><label>Delivery</label><p>{selectedRequest.delivery}</p></div>
// //                 {selectedRequest.address && <div><label>Address</label><p>{selectedRequest.address}</p></div>}
// //                 <div><label>Payment Mode</label><p>{selectedRequest.payment}</p></div>
// //                 <div><label>Payment Status</label><p><StatusBadge status={selectedRequest.paymentStatus} /></p></div>
// //                 <div><label>Total Amount</label><p className="sp-amount">{formatCurrency(selectedRequest.total)}</p></div>
// //                 {selectedRequest.remarks && <div><label>Admin Remarks</label><p>{selectedRequest.remarks}</p></div>}
// //               </div>
// //               {isAdmin && selectedRequest.status === "Pending" && <div className="sp-field" style={{ marginTop: 16 }}>
// //                 <label>Admin Remarks</label>
// //                 <textarea rows={3} value={requestRemarks} onChange={(event) => setRequestRemarks(event.target.value)} />
// //               </div>}
// //               <h4 style={{ marginTop: 24 }}>Requested Items</h4>
// //               <div className="sp-table-wrap" style={{ marginTop: 12 }}><table className="sp-table">
// //                 <thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
// //                 <tbody>{(selectedRequest.items || []).map((item) => <tr key={item.id}><td>{item.name}</td><td>{item.quantity}</td><td>{formatCurrency(item.price)}</td><td>{formatCurrency(item.total)}</td></tr>)}</tbody>
// //               </table></div>
// //               {isAdmin && <div className="sp-drawer-actions">
// //                 {selectedRequest.status === "Pending" && <>
// //                   <button className="sp-btn sp-btn-danger" onClick={() => updateRequestStatus("Rejected")}>Reject</button>
// //                   <button className="sp-btn sp-btn-success" onClick={() => updateRequestStatus("Approved")}>Approve</button>
// //                 </>}
// //                 {selectedRequest.status === "Approved" && <button className="sp-btn sp-btn-primary" onClick={() => updateRequestStatus("Processed")}>Mark as Processed</button>}
// //               </div>}
// //             </div>
// //           </div>
// //         </div>}
// //       </div>
// //     );
// //   };

// //   const adminTabs = [
// //     { id: "categories", label: "Categories" },
// //     { id: "products", label: "Products" },
// //     { id: "orders", label: "Orders / Requests" },
// //   ];
// //   const employeeTabs = [
// //     { id: "store", label: "Store" },
// //     { id: "cart", label: "Cart" },
// //     { id: "my-requests", label: "My Requests" },
// //   ];
// //   const tabs = isAdmin ? adminTabs : employeeTabs;

// //   if (!hydrated || loading) return <div className="sp-root"><div className="sp-page"><div className="sp-empty">Loading StorePro...</div></div></div>;
// //   if (!user) return <div className="sp-root"><div className="sp-page"><div className="sp-empty">Sign in to use StorePro.</div></div></div>;

// //   return (
// //     <div className="sp-root">
// //       <div className="sp-top-tabs">
// //         {tabs.map((tab) => <button key={tab.id} className={`sp-top-tab ${activeView === tab.id ? "active" : ""}`} onClick={() => {
// //           setActiveView(tab.id);
// //           setShowProductForm(false);
// //           setCheckoutStep(1);
// //         }}>
// //           {tab.label}{tab.id === "cart" && cart.length > 0 && <span className="sp-cart-badge">{cart.reduce((sum, item) => sum + item.qty, 0)}</span>}
// //         </button>)}
// //       </div>
// //       {errorMessage && <div className="sp-alert error" role="alert">{errorMessage}<button onClick={() => setErrorMessage("")}><FiX /></button></div>}
// //       {successMessage && <div className="sp-alert success" role="status">{successMessage}<button onClick={() => setSuccessMessage("")}><FiX /></button></div>}
// //       {showProductForm ? renderProductForm() : activeView === "categories" ? renderCategories() : activeView === "products" ? renderProducts() : activeView === "orders" || activeView === "my-requests" ? renderRequests() : activeView === "cart" ? renderCart() : renderStore()}
// //       {showCategoryForm && <div className="sp-drawer-backdrop" onClick={() => setShowCategoryForm(false)}>
// //         <form className="sp-drawer sp-category-form" onClick={(event) => event.stopPropagation()} onSubmit={saveCategory}>
// //           <div className="sp-drawer-header"><h3>{editingCategory ? "Edit Category" : "Add Category"}</h3><button type="button" onClick={() => setShowCategoryForm(false)}><FiX /></button></div>
// //           <div className="sp-drawer-body">
// //             <div className="sp-field"><label>Category Name *</label><input required value={categoryForm.name} onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })} /></div>
// //             <div className="sp-field"><label>Icon</label><input maxLength={50} value={categoryForm.icon} onChange={(event) => setCategoryForm({ ...categoryForm, icon: event.target.value })} /></div>
// //             <div className="sp-field"><label>Description</label><textarea rows={3} value={categoryForm.description} onChange={(event) => setCategoryForm({ ...categoryForm, description: event.target.value })} /></div>
// //             <div className="sp-field"><label>Status</label><select value={categoryForm.status} onChange={(event) => setCategoryForm({ ...categoryForm, status: event.target.value })}><option>Active</option><option>Inactive</option></select></div>
// //             <div className="sp-field sp-subcategory-editor">
// //               <label>Subcategories</label>
// //               {categoryForm.subcategories.map((subcategory, index) => (
// //                 <div className="sp-subcategory-row" key={subcategory.id || `new-${index}`}>
// //                   <input
// //                     value={subcategory.name}
// //                     maxLength={150}
// //                     placeholder={`Subcategory ${index + 1}`}
// //                     onChange={(event) => setCategoryForm({
// //                       ...categoryForm,
// //                       subcategories: categoryForm.subcategories.map((entry, entryIndex) =>
// //                         entryIndex === index ? { ...entry, name: event.target.value } : entry,
// //                       ),
// //                     })}
// //                   />
// //                   <button
// //                     type="button"
// //                     className="sp-icon-btn danger"
// //                     aria-label={`Remove subcategory ${index + 1}`}
// //                     onClick={() => setCategoryForm({
// //                       ...categoryForm,
// //                       subcategories: categoryForm.subcategories.filter((_, entryIndex) => entryIndex !== index),
// //                     })}
// //                   ><FiTrash2 /></button>
// //                 </div>
// //               ))}
// //               <button
// //                 type="button"
// //                 className="sp-btn sp-btn-outline sp-add-subcategory"
// //                 onClick={() => setCategoryForm({
// //                   ...categoryForm,
// //                   subcategories: [...categoryForm.subcategories, { name: "" }],
// //                 })}
// //               ><FiPlus /> Add Subcategory</button>
// //             </div>
// //             <div className="sp-drawer-actions"><button type="button" className="sp-btn sp-btn-outline" onClick={() => setShowCategoryForm(false)}>Cancel</button><button className="sp-btn sp-btn-primary" disabled={saving}>{saving ? "Saving..." : "Save Category"}</button></div>
// //           </div>
// //         </form>
// //       </div>}
// //     </div>
// //   );
// // }


// "use client";

// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import {
//   FiChevronLeft,
//   FiEdit2,
//   FiFilter,
//   FiPlus,
//   FiSearch,
//   FiTrash2,
//   FiX,
// } from "react-icons/fi";
// import { useAuth } from "../../context/AuthProvider.client";
// import "./StorePro.css";

// const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "";
// const API_KEY = process.env.NEXT_PUBLIC_API_KEY || "";
// const MAX_PRODUCT_IMAGES = 5;

// const productImageUrl = (imagePath) => {
//   if (!imagePath) return "";
//   if (/^https?:\/\//i.test(imagePath)) return imagePath;
//   return `${BACKEND_URL.replace(/\/$/, "")}/${String(imagePath).replace(/^\/+/, "")}`;
// };

// const EMPTY_PRODUCT = {
//   name: "",
//   categoryId: "",
//   subcategoryId: "",
//   description: "",
//   price: "",
//   offerPrice: "",
//   stock: "",
//   sku: "",
//   status: "Active",
//   images: [],
// };

// const EMPTY_CATEGORY = {
//   name: "",
//   icon: "",
//   description: "",
//   status: "Active",
//   subcategories: [],
// };

// // Predefined icon options for categories
// const ICON_OPTIONS = [
//   "📦", "🛒", "📱", "💻", "🎧", "⌚", "📷", "🎮",
//   "👕", "👟", "👜", "💍", "🏠", "🛋️", "💡", "🧰",
//   "🍎", "☕", "🍫", "🧴", "💊", "📚", "✏️", "🎨",
//   "⚽", "🏋️", "🎁", "🧩", "🔧", "🚗", "✈️", "🌱",
//   "⭐", "❤️", "🔥", "💎", "🎯", "🏆", "🔔", "📌",
// ];

// export default function StorePro({ userRole }) {
//   const { user, hydrated } = useAuth();
//   const resolvedRole = String(userRole || user?.role || "").toLowerCase();
//   const isAdmin = ["admin", "superadmin", "ceo", "hr"].includes(resolvedRole);
//   const employeeId =
//     user?.employeeId ??
//     user?.employee_id ??
//     user?.id ??
//     user?.raw?.employee_id ??
//     null;

//   const [activeView, setActiveView] = useState("store");
//   const [categories, setCategories] = useState([]);
//   const [products, setProducts] = useState([]);
//   const [requests, setRequests] = useState([]);
//   const [cart, setCart] = useState([]);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [selectedCategory, setSelectedCategory] = useState("All");
//   const [requestFilter, setRequestFilter] = useState("All");
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [errorMessage, setErrorMessage] = useState("");
//   const [successMessage, setSuccessMessage] = useState("");

//   const [showProductForm, setShowProductForm] = useState(false);
//   const [editingProduct, setEditingProduct] = useState(null);
//   const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
//   const [previewImageIndex, setPreviewImageIndex] = useState(0);
//   const [imageUploading, setImageUploading] = useState(false);
//   const [showCategoryForm, setShowCategoryForm] = useState(false);
//   const [editingCategory, setEditingCategory] = useState(null);
//   const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY);
//   const [selectedRequest, setSelectedRequest] = useState(null);
//   const [requestRemarks, setRequestRemarks] = useState("");
//   const [checkoutStep, setCheckoutStep] = useState(1);
//   const [deliveryOption, setDeliveryOption] = useState("Office Address");
//   const [deliveryAddress, setDeliveryAddress] = useState("");
//   const [paymentMode, setPaymentMode] = useState("Salary Deduction");

//   const headers = useMemo(() => {
//     const result = { "x-api-key": API_KEY };
//     if (employeeId) result["x-employee-id"] = String(employeeId);
//     if (user?.orgId ?? user?.org_id) {
//       result["x-org-id"] = String(user.orgId ?? user.org_id);
//     }
//     return result;
//   }, [employeeId, user?.orgId, user?.org_id]);

//   const api = useCallback(
//     async (path, options = {}) => {
//       if (!BACKEND_URL) throw new Error("NEXT_PUBLIC_BACKEND_URL is not configured");
//       const response = await fetch(`${BACKEND_URL.replace(/\/$/, "")}/api/store${path}`, {
//         ...options,
//         credentials: "include",
//         headers: {
//           ...headers,
//           ...(options.body && !(options.body instanceof FormData)
//             ? { "Content-Type": "application/json" }
//             : {}),
//           ...options.headers,
//         },
//       });
//       const result = await response.json().catch(() => ({}));
//       if (!response.ok) {
//         throw new Error(result.message || `Store request failed (${response.status})`);
//       }
//       return result.data;
//     },
//     [headers],
//   );

//   const loadData = useCallback(async () => {
//     if (!hydrated) return;
//     if (!user) {
//       setLoading(false);
//       return;
//     }
//     if (!employeeId) {
//       setLoading(false);
//       setErrorMessage("Your employee ID is not available. Please sign in again.");
//       return;
//     }
//     setLoading(true);
//     setErrorMessage("");
//     try {
//       const [categoryData, productData, requestData] = await Promise.all([
//         api("/categories"),
//         api(`/products${isAdmin ? "?includeInactive=true" : ""}`),
//         api(`/requests${isAdmin ? "?admin=true" : ""}`),
//       ]);
//       setCategories(categoryData || []);
//       setProducts(productData || []);
//       setRequests(requestData || []);
//       setActiveView((current) => {
//         if (current !== "store" && current !== "categories") return current;
//         return isAdmin ? "categories" : "store";
//       });
//     } catch (error) {
//       console.error("Failed to load StorePro data:", error);
//       setErrorMessage(error.message || "Failed to load the store");
//     } finally {
//       setLoading(false);
//     }
//   }, [api, employeeId, hydrated, isAdmin, user]);

//   useEffect(() => {
//     loadData();
//   }, [loadData]);

//   const formatCurrency = (value) =>
//     new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       maximumFractionDigits: 2,
//     }).format(Number(value) || 0);

//   const filteredProducts = useMemo(
//     () =>
//       products.filter((product) => {
//         const query = searchTerm.trim().toLowerCase();
//         const matchesSearch =
//           !query ||
//           product.name?.toLowerCase().includes(query) ||
//           product.sku?.toLowerCase().includes(query);
//         const matchesCategory =
//           selectedCategory === "All" ||
//           String(product.categoryId) === String(selectedCategory);
//         return matchesSearch && matchesCategory;
//       }),
//     [products, searchTerm, selectedCategory],
//   );

//   const cartTotal = cart.reduce(
//     (sum, item) => sum + Number(item.offerPrice ?? item.price) * item.qty,
//     0,
//   );

//   const notifyError = (error) => {
//     console.error("StorePro operation failed:", error);
//     setSuccessMessage("");
//     setErrorMessage(error.message || "The operation could not be completed");
//   };

//   const notifySuccess = (message) => {
//     setErrorMessage("");
//     setSuccessMessage(message);
//   };

//   const addToCart = (product) => {
//     setErrorMessage("");
//     const existing = cart.find((item) => item.id === product.id);
//     const nextQuantity = (existing?.qty || 0) + 1;
//     if (nextQuantity > Number(product.stock)) {
//       setErrorMessage(`Only ${product.stock} ${product.name} available in stock`);
//       return;
//     }
//     setCart(
//       existing
//         ? cart.map((item) =>
//             item.id === product.id ? { ...item, qty: nextQuantity } : item,
//           )
//         : [...cart, { ...product, qty: 1 }],
//     );
//   };

//   const updateQty = (productId, delta) => {
//     const currentItem = cart.find((item) => item.id === productId);
//     if (!currentItem) return;
//     const nextQuantity = Math.max(0, currentItem.qty + delta);
//     if (nextQuantity > Number(currentItem.stock)) {
//       setErrorMessage(`Only ${currentItem.stock} ${currentItem.name} available in stock`);
//       return;
//     }
//     setCart(
//       cart
//         .map((item) =>
//           item.id === productId ? { ...item, qty: nextQuantity } : item,
//         )
//         .filter((item) => item.qty > 0),
//     );
//   };

//   const saveCategory = async (event) => {
//     event.preventDefault();
//     setSaving(true);
//     try {
//       await api(
//         editingCategory ? `/categories/${editingCategory.id}` : "/categories",
//         {
//           method: editingCategory ? "PUT" : "POST",
//           body: JSON.stringify({
//             ...categoryForm,
//             subcategories: categoryForm.subcategories
//               .filter((subcategory) => subcategory.name.trim())
//               .map((subcategory) => ({
//                 ...subcategory,
//                 name: subcategory.name.trim(),
//               })),
//           }),
//         },
//       );
//       setShowCategoryForm(false);
//       setEditingCategory(null);
//       await loadData();
//       notifySuccess("Category saved");
//     } catch (error) {
//       notifyError(error);
//     } finally {
//       setSaving(false);
//     }
//   };

//   const uploadProductImages = async (event) => {
//     const files = Array.from(event.target.files || []);
//     event.target.value = "";
//     if (!files.length) return;

//     const availableSlots = MAX_PRODUCT_IMAGES - productForm.images.length;
//     if (files.length > availableSlots) {
//       setErrorMessage(`You can add up to ${MAX_PRODUCT_IMAGES} product images`);
//       return;
//     }
//     const supportedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
//     if (files.some((file) => !supportedTypes.includes(file.type))) {
//       setErrorMessage("Upload JPG, PNG, WEBP, or GIF product images");
//       return;
//     }
//     if (files.some((file) => file.size > 5 * 1024 * 1024)) {
//       setErrorMessage("Each product image must be 5 MB or smaller");
//       return;
//     }

//     setImageUploading(true);
//     setErrorMessage("");
//     try {
//       const formData = new FormData();
//       files.forEach((file) => formData.append("images", file));
//       const uploadedImages = await api("/products/upload-images", {
//         method: "POST",
//         body: formData,
//       });
//       setProductForm((current) => ({
//         ...current,
//         images: [...current.images, ...(uploadedImages.images || [])],
//       }));
//     } catch (error) {
//       notifyError(error);
//     } finally {
//       setImageUploading(false);
//     }
//   };

//   const removeProductImage = (imageIndex) => {
//     setProductForm((current) => ({
//       ...current,
//       images: current.images.filter((_, index) => index !== imageIndex),
//     }));
//     setPreviewImageIndex((current) => {
//       if (current > imageIndex) return current - 1;
//       if (current === imageIndex) {
//         return Math.max(0, Math.min(imageIndex, productForm.images.length - 2));
//       }
//       return current;
//     });
//   };

//   const deleteCategory = async (category) => {
//     if (!window.confirm(`Delete category "${category.name}"?`)) return;
//     try {
//       await api(`/categories/${category.id}`, { method: "DELETE" });
//       await loadData();
//       notifySuccess("Category deleted");
//     } catch (error) {
//       notifyError(error);
//     }
//   };

//   const saveProduct = async (event) => {
//     event.preventDefault();
//     const price = Number(productForm.price);
//     const stock = Number(productForm.stock);
//     if (!productForm.name.trim() || !productForm.categoryId || price <= 0 || stock < 0) {
//       setErrorMessage("Enter a product name, category, valid price, and stock quantity");
//       return;
//     }
//     setSaving(true);
//     try {
//       const body = {
//         ...productForm,
//         images: productForm.images,
//         name: productForm.name.trim(),
//         categoryId: Number(productForm.categoryId),
//         subcategoryId: productForm.subcategoryId || null,
//         price,
//         offerPrice: productForm.offerPrice === "" ? null : Number(productForm.offerPrice),
//         stock,
//       };
//       await api(
//         editingProduct ? `/products/${editingProduct.id}` : "/products",
//         {
//           method: editingProduct ? "PUT" : "POST",
//           body: JSON.stringify(body),
//         },
//       );
//       setShowProductForm(false);
//       setEditingProduct(null);
//       await loadData();
//       notifySuccess("Product saved");
//     } catch (error) {
//       notifyError(error);
//     } finally {
//       setSaving(false);
//     }
//   };

//   const deleteProduct = async (product) => {
//     if (!window.confirm(`Delete product "${product.name}"?`)) return;
//     try {
//       await api(`/products/${product.id}`, { method: "DELETE" });
//       await loadData();
//       notifySuccess("Product deleted");
//     } catch (error) {
//       notifyError(error);
//     }
//   };

//   const submitRequest = async () => {
//     setSaving(true);
//     try {
//       await api("/requests", {
//         method: "POST",
//         body: JSON.stringify({
//           items: cart.map((item) => ({
//             productId: item.id,
//             quantity: item.qty,
//           })),
//           delivery: deliveryOption,
//           address: deliveryAddress.trim() || null,
//           payment: paymentMode,
//         }),
//       });
//       setCart([]);
//       setCheckoutStep(1);
//       setActiveView("my-requests");
//       await loadData();
//       notifySuccess("Purchase request submitted");
//     } catch (error) {
//       notifyError(error);
//     } finally {
//       setSaving(false);
//     }
//   };

//   const openRequest = async (request) => {
//     try {
//       const detail = await api(
//         `/requests/${request.id}${isAdmin ? "?admin=true" : ""}`,
//       );
//       setSelectedRequest(detail);
//       setRequestRemarks(detail.remarks || "");
//     } catch (error) {
//       notifyError(error);
//     }
//   };

//   const updateRequestStatus = async (status) => {
//     if (!selectedRequest) return;
//     try {
//       await api(`/requests/${selectedRequest.id}/status`, {
//         method: "PATCH",
//         body: JSON.stringify({ status, remarks: requestRemarks.trim() || null }),
//       });
//       setSelectedRequest(null);
//       await loadData();
//       notifySuccess(`Request ${status.toLowerCase()}`);
//     } catch (error) {
//       notifyError(error);
//     }
//   };

//   const StatusBadge = ({ status }) => {
//     const map = {
//       Active: "sp-badge-success",
//       Pending: "sp-badge-warning",
//       Approved: "sp-badge-success",
//       Processed: "sp-badge-success",
//       Rejected: "sp-badge-danger",
//       Inactive: "sp-badge-neutral",
//     };
//     return (
//       <span className={`sp-badge ${map[status] || "sp-badge-neutral"}`}>
//         {status}
//       </span>
//     );
//   };

//   const openNewCategory = () => {
//     setEditingCategory(null);
//     setCategoryForm(EMPTY_CATEGORY);
//     setShowCategoryForm(true);
//   };

//   const openEditCategory = (category) => {
//     setEditingCategory(category);
//     setCategoryForm({
//       name: category.name,
//       icon: category.icon || "",
//       description: category.description || "",
//       status: category.status || "Active",
//       subcategories: (category.subcategories || []).map(({ id, name }) => ({
//         id,
//         name,
//       })),
//     });
//     setShowCategoryForm(true);
//   };

//   const openNewProduct = () => {
//     setEditingProduct(null);
//     setPreviewImageIndex(0);
//     setProductForm({
//       ...EMPTY_PRODUCT,
//       categoryId:
//         categories.find((category) => category.status === "Active")?.id || "",
//       subcategoryId: "",
//     });
//     setShowProductForm(true);
//   };

//   const openEditProduct = (product) => {
//     setEditingProduct(product);
//     setPreviewImageIndex(0);
//     setProductForm({
//       name: product.name,
//       categoryId: product.categoryId,
//       subcategoryId: product.subcategoryId || "",
//       description: product.description || "",
//       price: product.price,
//       offerPrice: product.offerPrice ?? "",
//       stock: product.stock,
//       sku: product.sku || "",
//       status: product.status,
//       images: product.images?.length
//         ? product.images
//         : product.image
//           ? [product.image]
//           : [],
//     });
//     setShowProductForm(true);
//   };

//   const renderCategories = () => (
//     <div className="sp-page">
//       <div className="sp-page-header">
//         <div>
//           <h1 className="sp-title">Product Categories</h1>
//           <p className="sp-subtitle">Manage the categories used by your store</p>
//         </div>
//         <button className="sp-btn sp-btn-primary" onClick={openNewCategory}>
//           <FiPlus /> Add Category
//         </button>
//       </div>
//       <div className="sp-search-bar">
//         <FiSearch className="sp-search-icon" />
//         <input
//           placeholder="Search categories..."
//           value={searchTerm}
//           onChange={(event) => setSearchTerm(event.target.value)}
//         />
//       </div>
//       <div className="sp-table-wrap">
//         <table className="sp-table">
//           <thead>
//             <tr>
//               <th>#</th>
//               <th>Category Name</th>
//               <th>Subcategories</th>
//               <th>Icon</th>
//               <th>Products</th>
//               <th>Status</th>
//               <th>Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {categories
//               .filter((category) =>
//                 category.name.toLowerCase().includes(searchTerm.toLowerCase()),
//               )
//               .map((category, index) => (
//                 <tr key={category.id}>
//                   <td>{index + 1}</td>
//                   <td>{category.name}</td>
//                   <td>
//                     {(category.subcategories || [])
//                       .map((subcategory) => subcategory.name)
//                       .join(", ") || "—"}
//                   </td>
//                   <td>
//                     <span className="sp-icon-cell">{category.icon || "—"}</span>
//                   </td>
//                   <td>{category.products}</td>
//                   <td>
//                     <StatusBadge status={category.status} />
//                   </td>
//                   <td>
//                     <div className="sp-actions">
//                       <button
//                         className="sp-icon-btn"
//                         title="Edit category"
//                         onClick={() => openEditCategory(category)}
//                       >
//                         <FiEdit2 />
//                       </button>
//                       <button
//                         className="sp-icon-btn danger"
//                         title="Delete category"
//                         onClick={() => deleteCategory(category)}
//                       >
//                         <FiTrash2 />
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               ))}
//           </tbody>
//         </table>
//       </div>
//       <div className="sp-table-footer">
//         Showing {categories.length} categories
//       </div>
//     </div>
//   );

//   const renderProductForm = () => (
//     <div className="sp-page">
//       <div className="sp-page-header">
//         <button
//           className="sp-btn sp-btn-ghost"
//           onClick={() => setShowProductForm(false)}
//         >
//           <FiChevronLeft /> Back
//         </button>
//         <button
//           className="sp-btn sp-btn-primary"
//           disabled={saving}
//           onClick={() =>
//             document.getElementById("sp-product-form")?.requestSubmit()
//           }
//         >
//           {saving ? "Saving..." : "Save Product"}
//         </button>
//       </div>
//       <form
//         id="sp-product-form"
//         className="sp-form-grid"
//         onSubmit={saveProduct}
//       >
//         <div className="sp-form-card">
//           <h3 className="sp-form-section-title">Basic Details</h3>
//           <div className="sp-field">
//             <label>
//               Product Name <span className="req">*</span>
//             </label>
//             <input
//               required
//               value={productForm.name}
//               onChange={(event) =>
//                 setProductForm({ ...productForm, name: event.target.value })
//               }
//             />
//           </div>
//           <div className="sp-field">
//             <label>
//               Category <span className="req">*</span>
//             </label>
//             <select
//               required
//               value={productForm.categoryId}
//               onChange={(event) =>
//                 setProductForm({
//                   ...productForm,
//                   categoryId: event.target.value,
//                   subcategoryId: "",
//                 })
//               }
//             >
//               <option value="">Select category</option>
//               {categories
//                 .filter((category) => category.status === "Active")
//                 .map((category) => (
//                   <option key={category.id} value={category.id}>
//                     {category.name}
//                   </option>
//                 ))}
//             </select>
//           </div>
//           <div className="sp-field">
//             <label>Subcategory</label>
//             <select
//               value={productForm.subcategoryId}
//               onChange={(event) =>
//                 setProductForm({
//                   ...productForm,
//                   subcategoryId: event.target.value,
//                 })
//               }
//               disabled={!productForm.categoryId}
//             >
//               <option value="">No subcategory</option>
//               {(
//                 categories.find(
//                   (category) =>
//                     String(category.id) === String(productForm.categoryId),
//                 )?.subcategories || []
//               )
//                 .filter((subcategory) => subcategory.status === "Active")
//                 .map((subcategory) => (
//                   <option key={subcategory.id} value={subcategory.id}>
//                     {subcategory.name}
//                   </option>
//                 ))}
//             </select>
//           </div>
//           <div className="sp-field">
//             <label>Description</label>
//             <textarea
//               rows={4}
//               value={productForm.description}
//               onChange={(event) =>
//                 setProductForm({
//                   ...productForm,
//                   description: event.target.value,
//                 })
//               }
//             />
//           </div>
//           <div className="sp-field">
//             <label htmlFor="sp-product-images">Product Images (up to 5)</label>
//             <input
//               id="sp-product-images"
//               type="file"
//               accept="image/jpeg,image/png,image/webp,image/gif"
//               multiple
//               disabled={imageUploading || productForm.images.length >= MAX_PRODUCT_IMAGES}
//               onChange={uploadProductImages}
//             />
//             <small className="sp-field-hint">
//               {imageUploading
//                 ? "Uploading images..."
//                 : `${productForm.images.length}/${MAX_PRODUCT_IMAGES} images added. Maximum 5 MB each.`}
//             </small>
//           </div>
//           {productForm.images.length > 0 && (
//             <div className="sp-image-thumbnails">
//               {productForm.images.map((image, index) => (
//                 <div className="sp-image-thumbnail" key={`${image}-${index}`}>
//                   <img src={productImageUrl(image)} alt={`${productForm.name || "Product"} ${index + 1}`} />
//                   <button
//                     type="button"
//                     aria-label={`Remove product image ${index + 1}`}
//                     onClick={() => removeProductImage(index)}
//                   >
//                     <FiX />
//                   </button>
//                 </div>
//               ))}
//             </div>
//           )}
//           <div className="sp-field checkbox-field">
//             <label>
//               <input
//                 type="checkbox"
//                 checked={productForm.status === "Active"}
//                 onChange={(event) =>
//                   setProductForm({
//                     ...productForm,
//                     status: event.target.checked ? "Active" : "Inactive",
//                   })
//                 }
//               />
//               Active
//             </label>
//           </div>
//         </div>
//         <div className="sp-form-card">
//           <h3 className="sp-form-section-title">Pricing & Inventory</h3>
//           <div className="sp-field">
//             <label>
//               Regular Price (₹) <span className="req">*</span>
//             </label>
//             <input
//               required
//               type="number"
//               min="0.01"
//               step="0.01"
//               value={productForm.price}
//               onChange={(event) =>
//                 setProductForm({ ...productForm, price: event.target.value })
//               }
//             />
//           </div>
//           <div className="sp-field">
//             <label>Offer Price (₹)</label>
//             <input
//               type="number"
//               min="0"
//               step="0.01"
//               value={productForm.offerPrice}
//               onChange={(event) =>
//                 setProductForm({
//                   ...productForm,
//                   offerPrice: event.target.value,
//                 })
//               }
//             />
//           </div>
//           <div className="sp-field">
//             <label>
//               Stock Quantity <span className="req">*</span>
//             </label>
//             <input
//               required
//               type="number"
//               min="0"
//               step="1"
//               value={productForm.stock}
//               onChange={(event) =>
//                 setProductForm({ ...productForm, stock: event.target.value })
//               }
//             />
//           </div>
//           <div className="sp-field">
//             <label>SKU</label>
//             <input
//               value={productForm.sku}
//               onChange={(event) =>
//                 setProductForm({ ...productForm, sku: event.target.value })
//               }
//             />
//           </div>
//         </div>
//         <div className="sp-form-card sp-preview-form-card">
//           <h3 className="sp-form-section-title">Shopping Preview</h3>
//           <p className="sp-preview-caption">
//             Preview each uploaded image as it will appear on the product card.
//           </p>
//           <div className="sp-product-card sp-product-preview">
//             <div className="sp-product-img">
//               {productForm.images[previewImageIndex] ? (
//                 <img
//                   src={productImageUrl(productForm.images[previewImageIndex])}
//                   alt={productForm.name || "Product preview"}
//                 />
//               ) : (
//                 <span>{productForm.name.trim().charAt(0) || "P"}</span>
//               )}
//             </div>
//             <div className="sp-product-info">
//               <h4>{productForm.name.trim() || "Product name"}</h4>
//               {productForm.subcategoryId && (
//                 <p className="sp-product-subcategory">
//                   {categories
//                     .flatMap((category) => category.subcategories || [])
//                     .find(
//                       (subcategory) =>
//                         String(subcategory.id) ===
//                         String(productForm.subcategoryId),
//                     )?.name}
//                 </p>
//               )}
//               <p className="sp-product-stock">
//                 {productForm.stock || "0"} in stock
//               </p>
//               <div className="sp-price-row">
//                 <span className="sp-offer">
//                   {formatCurrency(
//                     productForm.offerPrice || productForm.price || 0,
//                   )}
//                 </span>
//                 {productForm.offerPrice && productForm.price && (
//                   <span className="sp-original">
//                     {formatCurrency(productForm.price)}
//                   </span>
//                 )}
//               </div>
//               <button
//                 type="button"
//                 className="sp-btn sp-btn-primary sp-btn-sm"
//                 disabled={!productForm.name.trim()}
//               >
//                 Add to Cart
//               </button>
//             </div>
//           </div>
//           {productForm.images.length > 0 && (
//             <div className="sp-preview-gallery" aria-label="Product image previews">
//               {productForm.images.map((image, index) => (
//                 <button
//                   type="button"
//                   className={`sp-preview-thumbnail ${previewImageIndex === index ? "active" : ""}`}
//                   key={`${image}-${index}`}
//                   aria-label={`Preview image ${index + 1} of ${productForm.images.length}`}
//                   aria-pressed={previewImageIndex === index}
//                   onClick={() => setPreviewImageIndex(index)}
//                 >
//                   <img
//                     src={productImageUrl(image)}
//                     alt=""
//                     aria-hidden="true"
//                   />
//                 </button>
//               ))}
//             </div>
//           )}
//         </div>
//       </form>
//     </div>
//   );

//   const renderProducts = () => (
//     <div className="sp-page">
//       <div className="sp-page-header">
//         <h1 className="sp-title">Products</h1>
//         <button className="sp-btn sp-btn-primary" onClick={openNewProduct}>
//           <FiPlus /> Add Product
//         </button>
//       </div>
//       <div className="sp-search-bar">
//         <FiSearch className="sp-search-icon" />
//         <input
//           placeholder="Search products..."
//           value={searchTerm}
//           onChange={(event) => setSearchTerm(event.target.value)}
//         />
//       </div>
//       <div className="sp-table-wrap">
//         <table className="sp-table">
//           <thead>
//             <tr>
//               <th>Product</th>
//               <th>Category</th>
//               <th>Subcategory</th>
//               <th>Price</th>
//               <th>Offer Price</th>
//               <th>Stock</th>
//               <th>Status</th>
//               <th>Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {filteredProducts.map((product) => (
//               <tr key={product.id}>
//                 <td data-label="Product">
//                   {product.name}
//                   <small className="sp-product-sku">{product.sku}</small>
//                 </td>
//                 <td data-label="Category">{product.category}</td>
//                 <td data-label="Subcategory">
//                   {product.subcategory || "—"}
//                 </td>
//                 <td data-label="Price">{formatCurrency(product.price)}</td>
//                 <td data-label="Offer Price">
//                   {product.offerPrice
//                     ? formatCurrency(product.offerPrice)
//                     : "—"}
//                 </td>
//                 <td data-label="Stock">{product.stock}</td>
//                 <td data-label="Status">
//                   <StatusBadge status={product.status} />
//                 </td>
//                 <td data-label="Actions">
//                   <div className="sp-actions">
//                     <button
//                       className="sp-icon-btn"
//                       title="Edit product"
//                       onClick={() => openEditProduct(product)}
//                     >
//                       <FiEdit2 />
//                     </button>
//                     <button
//                       className="sp-icon-btn danger"
//                       title="Delete product"
//                       onClick={() => deleteProduct(product)}
//                     >
//                       <FiTrash2 />
//                     </button>
//                   </div>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );

//   const renderStore = () => (
//     <div className="sp-page employee-store">
//       <div className="sp-hero">
//         <div className="sp-hero-content">
//           <h2>Everything you need for a better workday</h2>
//           <p>Quality products for our team</p>
//         </div>
//       </div>
//       <div className="sp-search-bar">
//         <FiSearch className="sp-search-icon" />
//         <input
//           placeholder="Search products..."
//           value={searchTerm}
//           onChange={(event) => setSearchTerm(event.target.value)}
//         />
//       </div>
//       <div className="sp-category-chips">
//         {[
//           { id: "All", name: "All Products" },
//           ...categories
//             .filter((category) => category.status === "Active")
//             .map((category) => ({ id: category.id, name: category.name })),
//         ].map((category) => (
//           <button
//             key={category.id}
//             className={`sp-chip ${
//               String(selectedCategory) === String(category.id) ? "active" : ""
//             }`}
//             onClick={() => setSelectedCategory(String(category.id))}
//           >
//             {category.name}
//           </button>
//         ))}
//       </div>
//       <div className="sp-section-header">
//         <h3>Products</h3>
//         <button className="sp-link" onClick={() => setSelectedCategory("All")}>
//           View All
//         </button>
//       </div>
//       {filteredProducts.length === 0 ? (
//         <div className="sp-empty">No products match your search.</div>
//       ) : (
//         <div className="sp-product-grid">
//           {filteredProducts.map((product) => (
//             <div key={product.id} className="sp-product-card">
//               <div className="sp-product-img">
//                 {product.image ? (
//                   <img src={productImageUrl(product.image)} alt={product.name} />
//                 ) : (
//                   <span>{product.name.charAt(0)}</span>
//                 )}
//               </div>
//               <div className="sp-product-info">
//                 <h4>{product.name}</h4>
//                 {product.subcategory && (
//                   <p className="sp-product-subcategory">
//                     {product.subcategory}
//                   </p>
//                 )}
//                 <p className="sp-product-stock">{product.stock} in stock</p>
//                 <div className="sp-price-row">
//                   <span className="sp-offer">
//                     {formatCurrency(product.offerPrice ?? product.price)}
//                   </span>
//                   {product.offerPrice !== null &&
//                     product.offerPrice !== undefined && (
//                       <span className="sp-original">
//                         {formatCurrency(product.price)}
//                       </span>
//                     )}
//                 </div>
//                 <div className="sp-qty-add">
//                   <div className="sp-qty-control">
//                     <button
//                       aria-label={`Decrease ${product.name} quantity`}
//                       onClick={() => updateQty(product.id, -1)}
//                     >
//                       -
//                     </button>
//                     <span>
//                       {cart.find((item) => item.id === product.id)?.qty || 0}
//                     </span>
//                     <button
//                       aria-label={`Increase ${product.name} quantity`}
//                       disabled={Number(product.stock) <= 0}
//                       onClick={() => addToCart(product)}
//                     >
//                       +
//                     </button>
//                   </div>
//                   <button
//                     className="sp-btn sp-btn-primary sp-btn-sm"
//                     disabled={Number(product.stock) <= 0}
//                     onClick={() => addToCart(product)}
//                   >
//                     {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
//                   </button>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );

//   const renderCart = () => (
//     <div className="sp-page">
//       <div className="sp-checkout-steps">
//         <div className={`step ${checkoutStep >= 1 ? "active" : ""}`}>
//           <span>1</span> Cart
//         </div>
//         <div className={`step ${checkoutStep >= 2 ? "active" : ""}`}>
//           <span>2</span> Delivery & Payment
//         </div>
//         <div className={`step ${checkoutStep >= 3 ? "active" : ""}`}>
//           <span>3</span> Review & Submit
//         </div>
//       </div>
//       {checkoutStep === 1 && (
//         <>
//           <div className="sp-page-header">
//             <h1 className="sp-title">Your Cart ({cart.length} products)</h1>
//             {cart.length > 0 && (
//               <button
//                 className="sp-btn sp-btn-ghost danger"
//                 onClick={() => setCart([])}
//               >
//                 Clear Cart
//               </button>
//             )}
//           </div>
//           {cart.length === 0 ? (
//             <div className="sp-empty">Your cart is empty</div>
//           ) : (
//             <div className="sp-table-wrap">
//               <table className="sp-table">
//                 <thead>
//                   <tr>
//                     <th>Product</th>
//                     <th>Price</th>
//                     <th>Quantity</th>
//                     <th>Total</th>
//                     <th />
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {cart.map((item) => (
//                     <tr key={item.id}>
//                       <td data-label="Product">{item.name}</td>
//                       <td data-label="Price">
//                         {formatCurrency(item.offerPrice ?? item.price)}
//                       </td>
//                       <td data-label="Quantity">
//                         <div className="sp-qty-control">
//                           <button onClick={() => updateQty(item.id, -1)}>
//                             -
//                           </button>
//                           <span>{item.qty}</span>
//                           <button onClick={() => updateQty(item.id, 1)}>
//                             +
//                           </button>
//                         </div>
//                       </td>
//                       <td data-label="Total">
//                         {formatCurrency(
//                           (item.offerPrice ?? item.price) * item.qty,
//                         )}
//                       </td>
//                       <td>
//                         <button
//                           className="sp-icon-btn danger"
//                           aria-label={`Remove ${item.name}`}
//                           onClick={() =>
//                             setCart((current) =>
//                               current.filter((entry) => entry.id !== item.id),
//                             )
//                           }
//                         >
//                           <FiTrash2 />
//                         </button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//           <div className="sp-cart-footer">
//             <div className="sp-total">
//               Total Amount: <strong>{formatCurrency(cartTotal)}</strong>
//             </div>
//             <div className="sp-cart-actions">
//               <button
//                 className="sp-btn sp-btn-outline"
//                 onClick={() => setActiveView("store")}
//               >
//                 ← Back to Store
//               </button>
//               <button
//                 className="sp-btn sp-btn-primary"
//                 disabled={!cart.length}
//                 onClick={() => setCheckoutStep(2)}
//               >
//                 Continue
//               </button>
//             </div>
//           </div>
//         </>
//       )}
//       {checkoutStep === 2 && (
//         <div className="sp-checkout-grid">
//           <div className="sp-form-card">
//             <h3>Delivery Option</h3>
//             {["Office Address", "New Address", "Collect at Store"].map(
//               (option) => (
//                 <label className="sp-radio-card" key={option}>
//                   <input
//                     type="radio"
//                     name="delivery"
//                     checked={deliveryOption === option}
//                     onChange={() => setDeliveryOption(option)}
//                   />
//                   <div>
//                     <strong>{option}</strong>
//                     <p>
//                       {option === "Collect at Store"
//                         ? "Pick up from the office store"
//                         : "Deliver your purchase request"}
//                     </p>
//                   </div>
//                 </label>
//               ),
//             )}
//             {deliveryOption === "New Address" && (
//               <div className="sp-field">
//                 <label>Delivery Address *</label>
//                 <textarea
//                   rows={3}
//                   value={deliveryAddress}
//                   onChange={(event) => setDeliveryAddress(event.target.value)}
//                   required
//                 />
//               </div>
//             )}
//           </div>
//           <div className="sp-form-card">
//             <h3>Payment Mode</h3>
//             {["Salary Deduction", "Pay at Store", "Online Payment"].map(
//               (mode) => (
//                 <label className="sp-radio-card" key={mode}>
//                   <input
//                     type="radio"
//                     name="payment"
//                     checked={paymentMode === mode}
//                     onChange={() => setPaymentMode(mode)}
//                   />
//                   <div>
//                     <strong>{mode}</strong>
//                     <p>
//                       {mode === "Salary Deduction"
//                         ? "Deduct the approved amount from salary"
//                         : mode === "Pay at Store"
//                           ? "Pay at the store on collection"
//                           : "Online payment"}
//                     </p>
//                   </div>
//                 </label>
//               ),
//             )}
//           </div>
//           <div className="sp-cart-footer full">
//             <div className="sp-total">
//               Total Amount: <strong>{formatCurrency(cartTotal)}</strong>
//             </div>
//             <div className="sp-cart-actions">
//               <button
//                 className="sp-btn sp-btn-outline"
//                 onClick={() => setCheckoutStep(1)}
//               >
//                 ← Back
//               </button>
//               <button
//                 className="sp-btn sp-btn-primary"
//                 disabled={
//                   !cart.length ||
//                   (deliveryOption === "New Address" && !deliveryAddress.trim())
//                 }
//                 onClick={() => setCheckoutStep(3)}
//               >
//                 Review Request
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//       {checkoutStep === 3 && (
//         <div className="sp-form-card">
//           <h3>Review & Submit</h3>
//           <p>
//             Submit a request for <strong>{formatCurrency(cartTotal)}</strong>{" "}
//             using {paymentMode}, delivery: {deliveryOption}.
//           </p>
//           <div className="sp-cart-actions" style={{ marginTop: 24 }}>
//             <button
//               className="sp-btn sp-btn-outline"
//               onClick={() => setCheckoutStep(2)}
//             >
//               ← Back
//             </button>
//             <button
//               className="sp-btn sp-btn-primary"
//               disabled={saving}
//               onClick={submitRequest}
//             >
//               {saving ? "Submitting..." : "Submit Purchase Request"}
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );

//   const renderRequests = () => {
//     const visibleRequests = requests.filter(
//       (request) =>
//         requestFilter === "All" || request.status === requestFilter,
//     );
//     const statuses = ["All", "Pending", "Approved", "Rejected", "Processed"];
//     return (
//       <div className="sp-page">
//         <div className="sp-page-header">
//           <div>
//             <h1 className="sp-title">
//               {isAdmin ? "Purchase Requests" : "My Purchase Requests"}
//             </h1>
//             <p className="sp-subtitle">Review request status and details</p>
//           </div>
//           <button className="sp-btn sp-btn-outline" onClick={loadData}>
//             <FiFilter /> Refresh
//           </button>
//         </div>
//         <div className="sp-tabs">
//           {statuses.map((status) => (
//             <button
//               key={status}
//               className={`sp-tab ${requestFilter === status ? "active" : ""}`}
//               onClick={() => setRequestFilter(status)}
//             >
//               {status}
//               {status === "All"
//                 ? ` (${requests.length})`
//                 : ` (${requests.filter((request) => request.status === status).length})`}
//             </button>
//           ))}
//         </div>
//         {visibleRequests.length === 0 ? (
//           <div className="sp-empty">No purchase requests found.</div>
//         ) : (
//           <div className="sp-table-wrap">
//             <table className="sp-table">
//               <thead>
//                 <tr>
//                   <th>Request ID</th>
//                   {isAdmin && <th>Employee</th>}
//                   <th>Items</th>
//                   <th>Total</th>
//                   <th>Delivery</th>
//                   <th>Payment</th>
//                   <th>Status</th>
//                   <th>Action</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {visibleRequests.map((request) => (
//                   <tr key={request.id}>
//                     <td data-label="Request ID">{request.code}</td>
//                     {isAdmin && (
//                       <td data-label="Employee">{request.employeeId}</td>
//                     )}
//                     <td data-label="Items">{request.items}</td>
//                     <td data-label="Total">
//                       {formatCurrency(request.total)}
//                     </td>
//                     <td data-label="Delivery">{request.delivery}</td>
//                     <td data-label="Payment">{request.payment}</td>
//                     <td data-label="Status">
//                       <StatusBadge status={request.status} />
//                     </td>
//                     <td>
//                       <button
//                         className="sp-btn sp-btn-sm sp-btn-outline"
//                         onClick={() => openRequest(request)}
//                       >
//                         View
//                       </button>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//         {selectedRequest && (
//           <div
//             className="sp-drawer-backdrop"
//             onClick={() => setSelectedRequest(null)}
//           >
//             <div
//               className="sp-drawer"
//               onClick={(event) => event.stopPropagation()}
//             >
//               <div className="sp-drawer-header">
//                 <h3>Request {selectedRequest.code}</h3>
//                 <button onClick={() => setSelectedRequest(null)}>
//                   <FiX />
//                 </button>
//               </div>
//               <div className="sp-drawer-body">
//                 <div className="sp-detail-grid">
//                   <div>
//                     <label>Employee</label>
//                     <p>{selectedRequest.employeeId}</p>
//                   </div>
//                   <div>
//                     <label>Status</label>
//                     <p>
//                       <StatusBadge status={selectedRequest.status} />
//                     </p>
//                   </div>
//                   <div>
//                     <label>Delivery</label>
//                     <p>{selectedRequest.delivery}</p>
//                   </div>
//                   {selectedRequest.address && (
//                     <div>
//                       <label>Address</label>
//                       <p>{selectedRequest.address}</p>
//                     </div>
//                   )}
//                   <div>
//                     <label>Payment Mode</label>
//                     <p>{selectedRequest.payment}</p>
//                   </div>
//                   <div>
//                     <label>Payment Status</label>
//                     <p>
//                       <StatusBadge status={selectedRequest.paymentStatus} />
//                     </p>
//                   </div>
//                   <div>
//                     <label>Total Amount</label>
//                     <p className="sp-amount">
//                       {formatCurrency(selectedRequest.total)}
//                     </p>
//                   </div>
//                   {selectedRequest.remarks && (
//                     <div>
//                       <label>Admin Remarks</label>
//                       <p>{selectedRequest.remarks}</p>
//                     </div>
//                   )}
//                 </div>
//                 {isAdmin && selectedRequest.status === "Pending" && (
//                   <div className="sp-field" style={{ marginTop: 16 }}>
//                     <label>Admin Remarks</label>
//                     <textarea
//                       rows={3}
//                       value={requestRemarks}
//                       onChange={(event) =>
//                         setRequestRemarks(event.target.value)
//                       }
//                     />
//                   </div>
//                 )}
//                 <h4 style={{ marginTop: 24 }}>Requested Items</h4>
//                 <div className="sp-table-wrap" style={{ marginTop: 12 }}>
//                   <table className="sp-table">
//                     <thead>
//                       <tr>
//                         <th>Product</th>
//                         <th>Qty</th>
//                         <th>Price</th>
//                         <th>Total</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {(selectedRequest.items || []).map((item) => (
//                         <tr key={item.id}>
//                           <td>{item.name}</td>
//                           <td>{item.quantity}</td>
//                           <td>{formatCurrency(item.price)}</td>
//                           <td>{formatCurrency(item.total)}</td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//                 {isAdmin && (
//                   <div className="sp-drawer-actions">
//                     {selectedRequest.status === "Pending" && (
//                       <>
//                         <button
//                           className="sp-btn sp-btn-danger"
//                           onClick={() => updateRequestStatus("Rejected")}
//                         >
//                           Reject
//                         </button>
//                         <button
//                           className="sp-btn sp-btn-success"
//                           onClick={() => updateRequestStatus("Approved")}
//                         >
//                           Approve
//                         </button>
//                       </>
//                     )}
//                     {selectedRequest.status === "Approved" && (
//                       <button
//                         className="sp-btn sp-btn-primary"
//                         onClick={() => updateRequestStatus("Processed")}
//                       >
//                         Mark as Processed
//                       </button>
//                     )}
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     );
//   };

//   const adminTabs = [
//     { id: "categories", label: "Categories" },
//     { id: "products", label: "Products" },
//     { id: "orders", label: "Orders / Requests" },
//   ];
//   const employeeTabs = [
//     { id: "store", label: "Store" },
//     { id: "cart", label: "Cart" },
//     { id: "my-requests", label: "My Requests" },
//   ];
//   const tabs = isAdmin ? adminTabs : employeeTabs;

//   if (!hydrated || loading)
//     return (
//       <div className="sp-root">
//         <div className="sp-page">
//           <div className="sp-empty">Loading StorePro...</div>
//         </div>
//       </div>
//     );
//   if (!user)
//     return (
//       <div className="sp-root">
//         <div className="sp-page">
//           <div className="sp-empty">Sign in to use StorePro.</div>
//         </div>
//       </div>
//     );

//   return (
//     <div className="sp-root">
//       <div className="sp-top-tabs">
//         {tabs.map((tab) => (
//           <button
//             key={tab.id}
//             className={`sp-top-tab ${activeView === tab.id ? "active" : ""}`}
//             onClick={() => {
//               setActiveView(tab.id);
//               setShowProductForm(false);
//               setCheckoutStep(1);
//             }}
//           >
//             {tab.label}
//             {tab.id === "cart" && cart.length > 0 && (
//               <span className="sp-cart-badge">
//                 {cart.reduce((sum, item) => sum + item.qty, 0)}
//               </span>
//             )}
//           </button>
//         ))}
//       </div>
//       {errorMessage && (
//         <div className="sp-alert error" role="alert">
//           {errorMessage}
//           <button onClick={() => setErrorMessage("")}>
//             <FiX />
//           </button>
//         </div>
//       )}
//       {successMessage && (
//         <div className="sp-alert success" role="status">
//           {successMessage}
//           <button onClick={() => setSuccessMessage("")}>
//             <FiX />
//           </button>
//         </div>
//       )}
//       {showProductForm
//         ? renderProductForm()
//         : activeView === "categories"
//           ? renderCategories()
//           : activeView === "products"
//             ? renderProducts()
//             : activeView === "orders" || activeView === "my-requests"
//               ? renderRequests()
//               : activeView === "cart"
//                 ? renderCart()
//                 : renderStore()}
//       {showCategoryForm && (
//         <div
//           className="sp-drawer-backdrop"
//           onClick={() => setShowCategoryForm(false)}
//         >
//           <form
//             className="sp-drawer sp-category-form"
//             onClick={(event) => event.stopPropagation()}
//             onSubmit={saveCategory}
//           >
//             <div className="sp-drawer-header">
//               <h3>{editingCategory ? "Edit Category" : "Add Category"}</h3>
//               <button
//                 type="button"
//                 onClick={() => setShowCategoryForm(false)}
//               >
//                 <FiX />
//               </button>
//             </div>
//             <div className="sp-drawer-body">
//               <div className="sp-field">
//                 <label>Category Name *</label>
//                 <input
//                   required
//                   value={categoryForm.name}
//                   onChange={(event) =>
//                     setCategoryForm({
//                       ...categoryForm,
//                       name: event.target.value,
//                     })
//                   }
//                 />
//               </div>

//               {/* ===== ICON FIELD (updated) ===== */}
//               <div className="sp-field">
//                 <label>Icon</label>

//                 {/* Predefined icon options */}
//                 <div className="sp-icon-options">
//                   {ICON_OPTIONS.map((icon) => (
//                     <button
//                       key={icon}
//                       type="button"
//                       className={`sp-icon-option ${
//                         categoryForm.icon === icon ? "selected" : ""
//                       }`}
//                       onClick={() =>
//                         setCategoryForm({ ...categoryForm, icon })
//                       }
//                       title={icon}
//                     >
//                       {icon}
//                     </button>
//                   ))}
//                 </div>

//                 {/* Keep free-text input for custom letters / emoji */}
//                 <input
//                   maxLength={50}
//                   value={categoryForm.icon}
//                   onChange={(event) =>
//                     setCategoryForm({
//                       ...categoryForm,
//                       icon: event.target.value,
//                     })
//                   }
//                   placeholder="Or type custom icon / letters..."
//                   style={{ marginTop: 10 }}
//                 />
//                 <small className="sp-hint">
//                   Click an icon above or type your own (emoji / letters)
//                 </small>
//               </div>
//               {/* ===== END ICON FIELD ===== */}

//               <div className="sp-field">
//                 <label>Description</label>
//                 <textarea
//                   rows={3}
//                   value={categoryForm.description}
//                   onChange={(event) =>
//                     setCategoryForm({
//                       ...categoryForm,
//                       description: event.target.value,
//                     })
//                   }
//                 />
//               </div>
//               <div className="sp-field">
//                 <label>Status</label>
//                 <select
//                   value={categoryForm.status}
//                   onChange={(event) =>
//                     setCategoryForm({
//                       ...categoryForm,
//                       status: event.target.value,
//                     })
//                   }
//                 >
//                   <option>Active</option>
//                   <option>Inactive</option>
//                 </select>
//               </div>
//               <div className="sp-field sp-subcategory-editor">
//                 <label>Subcategories</label>
//                 {categoryForm.subcategories.map((subcategory, index) => (
//                   <div
//                     className="sp-subcategory-row"
//                     key={subcategory.id || `new-${index}`}
//                   >
//                     <input
//                       value={subcategory.name}
//                       maxLength={150}
//                       placeholder={`Subcategory ${index + 1}`}
//                       onChange={(event) =>
//                         setCategoryForm({
//                           ...categoryForm,
//                           subcategories: categoryForm.subcategories.map(
//                             (entry, entryIndex) =>
//                               entryIndex === index
//                                 ? { ...entry, name: event.target.value }
//                                 : entry,
//                           ),
//                         })
//                       }
//                     />
//                     <button
//                       type="button"
//                       className="sp-icon-btn danger"
//                       aria-label={`Remove subcategory ${index + 1}`}
//                       onClick={() =>
//                         setCategoryForm({
//                           ...categoryForm,
//                           subcategories: categoryForm.subcategories.filter(
//                             (_, entryIndex) => entryIndex !== index,
//                           ),
//                         })
//                       }
//                     >
//                       <FiTrash2 />
//                     </button>
//                   </div>
//                 ))}
//                 <button
//                   type="button"
//                   className="sp-btn sp-btn-outline sp-add-subcategory"
//                   onClick={() =>
//                     setCategoryForm({
//                       ...categoryForm,
//                       subcategories: [
//                         ...categoryForm.subcategories,
//                         { name: "" },
//                       ],
//                     })
//                   }
//                 >
//                   <FiPlus /> Add Subcategory
//                 </button>
//               </div>
//               <div className="sp-drawer-actions">
//                 <button
//                   type="button"
//                   className="sp-btn sp-btn-outline"
//                   onClick={() => setShowCategoryForm(false)}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   className="sp-btn sp-btn-primary"
//                   disabled={saving}
//                 >
//                   {saving ? "Saving..." : "Save Category"}
//                 </button>
//               </div>
//             </div>
//           </form>
//         </div>
//       )}
//     </div>
//   );
// }


"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiChevronLeft,
  FiEdit2,
  FiFilter,
  FiPlus,
  FiPercent,
  FiSearch,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import {
  Apple,
  Bell,
  BookOpen,
  Camera,
  Candy,
  Car,
  Coffee,
  Diamond,
  Dumbbell,
  Flame,
  Gamepad2,
  Gem,
  Gift,
  Headphones,
  Heart,
  House,
  Laptop,
  Lightbulb,
  MapPin,
  Package,
  Palette,
  Pencil,
  Pill,
  Plane,
  Puzzle,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sofa,
  Sprout,
  Star,
  Target,
  Trophy,
  Wrench,
} from "lucide-react";
import { useAuth } from "../../context/AuthProvider.client";
import Modal from "../Modal/Modal.client";
import {
  calculateDeliveryCharge,
  normalizeDeliveryDestination,
} from "./storeDeliveryPricing";
import { getIndiaCitiesForState, INDIA_STATES } from "./storeDeliveryLocations";
import "./StorePro.css";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "";
const API_KEY = process.env.NEXT_PUBLIC_API_KEY || "";
const MAX_PRODUCT_IMAGES = 5;

const productImageUrl = (imagePath) => {
  if (!imagePath) return "";
  if (/^https?:\/\//i.test(imagePath)) return imagePath;
  return `${BACKEND_URL.replace(/\/$/, "")}/${String(imagePath).replace(/^\/+/, "")}`;
};

const EMPTY_PRODUCT = {
  name: "",
  categoryId: "",
  subcategoryId: "",
  nestedSubcategoryId: "",
  description: "",
  price: "",
  offerPrice: "",
  offerPercentage: "",
  stock: "",
  locationIds: [],
  onlineAvailable: true,
  deliveryPricingMode: "in_out_state_quantity",
  deliveryOriginState: "",
  deliveryBands: [
    {
      deliveryCity: "",
      deliveryState: "in_state",
      minItems: "1",
      maxItems: "",
      charge: "",
    },
    {
      deliveryCity: "",
      deliveryState: "out_of_state",
      minItems: "1",
      maxItems: "",
      charge: "",
    },
  ],
  deliveryOriginPincode: "",
  deliveryOverMaxCharge: "",
  gstApplicable: false,
  gstPercentage: "",
  status: "Active",
  images: [],
  paymentScannerImage: null,
};

const EMPTY_LOCATION = {
  name: "",
  address: "",
  status: "Active",
};

const EMPTY_DELIVERY_CONFIGURATION = {
  name: "",
  sizeLabel: "",
  pricingMode: "quantity",
  officeAddressCharge: "",
  bands: [{ minItems: "1", maxItems: "", maxDistanceKm: "", charge: "" }],
};

const EMPTY_CATEGORY = {
  name: "",
  icon: "",
  description: "",
  status: "Active",
  subcategories: [],
};

const ICON_OPTIONS = [
  { value: "package", label: "General", Icon: Package, color: "#7c3aed", backgroundColor: "#f3e8ff" },
  { value: "shopping-cart", label: "Shopping", Icon: ShoppingCart, color: "#2563eb", backgroundColor: "#dbeafe" },
  { value: "smartphone", label: "Phones", Icon: Smartphone, color: "#4f46e5", backgroundColor: "#e0e7ff" },
  { value: "laptop", label: "Computers", Icon: Laptop, color: "#475569", backgroundColor: "#e2e8f0" },
  { value: "headphones", label: "Audio", Icon: Headphones, color: "#0891b2", backgroundColor: "#cffafe" },
  { value: "camera", label: "Cameras", Icon: Camera, color: "#0f766e", backgroundColor: "#ccfbf1" },
  { value: "gamepad", label: "Gaming", Icon: Gamepad2, color: "#7c3aed", backgroundColor: "#ede9fe" },
  { value: "clothing", label: "Clothing", Icon: Shirt, color: "#db2777", backgroundColor: "#fce7f3" },
  { value: "bags", label: "Bags", Icon: ShoppingBag, color: "#c2410c", backgroundColor: "#ffedd5" },
  { value: "jewelry", label: "Jewelry", Icon: Gem, color: "#ca8a04", backgroundColor: "#fef9c3" },
  { value: "home", label: "Home", Icon: House, color: "#16a34a", backgroundColor: "#dcfce7" },
  { value: "furniture", label: "Furniture", Icon: Sofa, color: "#a16207", backgroundColor: "#fef3c7" },
  { value: "lighting", label: "Lighting", Icon: Lightbulb, color: "#d97706", backgroundColor: "#fef3c7" },
  { value: "tools", label: "Tools", Icon: Wrench, color: "#475569", backgroundColor: "#f1f5f9" },
  { value: "food", label: "Food", Icon: Apple, color: "#dc2626", backgroundColor: "#fee2e2" },
  { value: "coffee", label: "Coffee & Drinks", Icon: Coffee, color: "#92400e", backgroundColor: "#fef3c7" },
  { value: "snacks", label: "Snacks", Icon: Candy, color: "#db2777", backgroundColor: "#fce7f3" },
  { value: "health", label: "Health", Icon: Pill, color: "#e11d48", backgroundColor: "#ffe4e6" },
  { value: "books", label: "Books", Icon: BookOpen, color: "#2563eb", backgroundColor: "#dbeafe" },
  { value: "stationery", label: "Stationery", Icon: Pencil, color: "#7c3aed", backgroundColor: "#f3e8ff" },
  { value: "art", label: "Art & Crafts", Icon: Palette, color: "#db2777", backgroundColor: "#fce7f3" },
  { value: "fitness", label: "Fitness", Icon: Dumbbell, color: "#ea580c", backgroundColor: "#ffedd5" },
  { value: "gifts", label: "Gifts", Icon: Gift, color: "#e11d48", backgroundColor: "#ffe4e6" },
  { value: "toys", label: "Toys", Icon: Puzzle, color: "#0891b2", backgroundColor: "#cffafe" },
  { value: "vehicles", label: "Vehicles", Icon: Car, color: "#2563eb", backgroundColor: "#dbeafe" },
  { value: "travel", label: "Travel", Icon: Plane, color: "#0284c7", backgroundColor: "#e0f2fe" },
  { value: "garden", label: "Garden", Icon: Sprout, color: "#16a34a", backgroundColor: "#dcfce7" },
  { value: "featured", label: "Featured", Icon: Star, color: "#ca8a04", backgroundColor: "#fef9c3" },
  { value: "favorites", label: "Favorites", Icon: Heart, color: "#e11d48", backgroundColor: "#ffe4e6" },
  { value: "popular", label: "Popular", Icon: Flame, color: "#ea580c", backgroundColor: "#ffedd5" },
  { value: "diamonds", label: "Premium", Icon: Diamond, color: "#0891b2", backgroundColor: "#cffafe" },
  { value: "sports", label: "Sports", Icon: Target, color: "#16a34a", backgroundColor: "#dcfce7" },
  { value: "awards", label: "Awards", Icon: Trophy, color: "#ca8a04", backgroundColor: "#fef9c3" },
  { value: "services", label: "Services", Icon: Bell, color: "#4f46e5", backgroundColor: "#e0e7ff" },
  { value: "location", label: "Local", Icon: MapPin, color: "#dc2626", backgroundColor: "#fee2e2" },
];

function CategoryIcon({ value, size = 20 }) {
  const option = ICON_OPTIONS.find((entry) => entry.value === value);
  if (!option) return value || "—";

  const Icon = option.Icon;
  return (
    <span
      className="sp-category-icon"
      style={{ color: option.color, backgroundColor: option.backgroundColor }}
    >
      <Icon size={size} strokeWidth={2} />
    </span>
  );
}

export default function StorePro({ userRole }) {
  const { user, hydrated } = useAuth();
  const resolvedRole = String(userRole || user?.role || "").toLowerCase();
  const isAdmin = ["admin", "superadmin", "ceo", "hr"].includes(resolvedRole);
  const employeeId =
    user?.employeeId ??
    user?.employee_id ??
    user?.id ??
    user?.raw?.employee_id ??
    null;

  const [activeView, setActiveView] = useState("store");
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [officeLocations, setOfficeLocations] = useState([]);
  const [deliveryConfigurations, setDeliveryConfigurations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [requestFilter, setRequestFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [previewImageIndex, setPreviewImageIndex] = useState(0);
  const [imageUploading, setImageUploading] = useState(false);
  const [scannerImageUploading, setScannerImageUploading] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY);
  const [locationForm, setLocationForm] = useState(EMPTY_LOCATION);
  const [editingLocation, setEditingLocation] = useState(null);
  const [showLocationForm, setShowLocationForm] = useState(false);
  const [deliveryConfigurationForm, setDeliveryConfigurationForm] = useState(
    EMPTY_DELIVERY_CONFIGURATION,
  );
  const [editingDeliveryConfiguration, setEditingDeliveryConfiguration] = useState(null);
  const [showDeliveryConfigurationForm, setShowDeliveryConfigurationForm] = useState(false);
  const [categoryOfferCategory, setCategoryOfferCategory] = useState(null);
  const [categoryOfferForm, setCategoryOfferForm] = useState({
    percentage: "",
    policy: "only_without_offer",
  });
  const [showCategoryOfferForm, setShowCategoryOfferForm] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [requestRemarks, setRequestRemarks] = useState("");
  const [requestDeliveryEstimateDays, setRequestDeliveryEstimateDays] = useState("");
  const [requestDeliveryProvider, setRequestDeliveryProvider] = useState("");
  const [requestDeliveryTrackingReference, setRequestDeliveryTrackingReference] = useState("");
  const [requestDeliveryTrackingUrl, setRequestDeliveryTrackingUrl] = useState("");
  const [requestDeliveryNote, setRequestDeliveryNote] = useState("");
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [deliveryOption, setDeliveryOption] = useState("Office Address");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryCity, setDeliveryCity] = useState("");
  const [deliveryState, setDeliveryState] = useState("");
  const [deliveryPincode, setDeliveryPincode] = useState("");
  const [selectedLocationId, setSelectedLocationId] = useState("");
  const [paymentMode, setPaymentMode] = useState("Salary Deduction");
  const [paymentScreenshotFile, setPaymentScreenshotFile] = useState(null);
  const [paymentScreenshotPreviewUrl, setPaymentScreenshotPreviewUrl] = useState("");
  const [selectedPaymentScreenshotUrl, setSelectedPaymentScreenshotUrl] = useState("");

  const headers = useMemo(() => {
    const result = { "x-api-key": API_KEY };
    if (employeeId) result["x-employee-id"] = String(employeeId);
    if (user?.orgId ?? user?.org_id) {
      result["x-org-id"] = String(user.orgId ?? user.org_id);
    }
    return result;
  }, [employeeId, user?.orgId, user?.org_id]);

  const api = useCallback(
    async (path, options = {}) => {
      if (!BACKEND_URL) throw new Error("NEXT_PUBLIC_BACKEND_URL is not configured");
      const response = await fetch(`${BACKEND_URL.replace(/\/$/, "")}/api/store${path}`, {
        ...options,
        credentials: "include",
        headers: {
          ...headers,
          ...(options.body && !(options.body instanceof FormData)
            ? { "Content-Type": "application/json" }
            : {}),
          ...options.headers,
        },
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || `Store request failed (${response.status})`);
      }
      return result.data;
    },
    [headers],
  );

  const apiFile = useCallback(
    async (path) => {
      if (!BACKEND_URL) throw new Error("NEXT_PUBLIC_BACKEND_URL is not configured");
      const response = await fetch(
        `${BACKEND_URL.replace(/\/$/, "")}/api/store${path}`,
        { credentials: "include", headers },
      );
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.message || `Store request failed (${response.status})`);
      }
      return response.blob();
    },
    [headers],
  );

  useEffect(
    () => () => {
      if (paymentScreenshotPreviewUrl) {
        URL.revokeObjectURL(paymentScreenshotPreviewUrl);
      }
    },
    [paymentScreenshotPreviewUrl],
  );

  useEffect(
    () => () => {
      if (selectedPaymentScreenshotUrl) {
        URL.revokeObjectURL(selectedPaymentScreenshotUrl);
      }
    },
    [selectedPaymentScreenshotUrl],
  );

  const loadData = useCallback(async () => {
    if (!hydrated) return;
    if (!user) {
      setLoading(false);
      return;
    }
    if (!employeeId) {
      setLoading(false);
      setErrorMessage("Your employee ID is not available. Please sign in again.");
      return;
    }
    setLoading(true);
    setErrorMessage("");
    try {
      const [categoryData, productData, requestData, locationData] =
          await Promise.all([
        api("/categories"),
        api(`/products${isAdmin ? "?includeInactive=true" : ""}`),
        api(`/requests${isAdmin ? "?admin=true" : ""}`),
        api(`/locations${isAdmin ? "?includeInactive=true" : ""}`),
      ]);
      setCategories(categoryData || []);
      setProducts(productData || []);
      setRequests(requestData || []);
      setOfficeLocations(locationData || []);
      setActiveView((current) => {
        if (current !== "store" && current !== "categories") return current;
        return isAdmin ? "categories" : "store";
      });
    } catch (error) {
      console.error("Failed to load StorePro data:", error);
      setErrorMessage(error.message || "Failed to load the store");
    } finally {
      setLoading(false);
    }
  }, [api, employeeId, hydrated, isAdmin, user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(value) || 0);

  const getEffectivePrice = (product) => {
    const price = Number(product.price) || 0;
    if (product.offerPrice !== null && product.offerPrice !== undefined && product.offerPrice !== "") {
      return Number(product.offerPrice);
    }
    if (
      product.offerPercentage !== null &&
      product.offerPercentage !== undefined &&
      product.offerPercentage !== ""
    ) {
      return (
        Math.round(
          ((price * (100 - Number(product.offerPercentage))) / 100 +
            Number.EPSILON) *
            100,
        ) / 100
      );
    }
    return price;
  };

  const filteredProducts = useMemo(
    () =>
      products.filter((product) => {
        const query = searchTerm.trim().toLowerCase();
        const matchesSearch =
          !query ||
          product.name?.toLowerCase().includes(query);
        const matchesCategory =
          selectedCategory === "All" ||
          String(product.categoryId) === String(selectedCategory);
        return matchesSearch && matchesCategory;
      }),
    [products, searchTerm, selectedCategory],
  );

  const cartSubtotal = cart.reduce(
    (sum, item) => sum + getEffectivePrice(item) * item.qty,
    0,
  );
  const cartGst = cart.reduce((sum, item) => {
    if (!item.gstApplicable || !item.gstPercentage) return sum;
    const line = getEffectivePrice(item) * item.qty;
    return sum + Math.round((line * Number(item.gstPercentage) / 100 + Number.EPSILON) * 100) / 100;
  }, 0);
  const onlineCheckoutAvailable =
    cart.length > 0 && cart.every((item) => Boolean(item.onlineAvailable));
  const cartPaymentProducts = useMemo(
    () =>
      cart.map((item) => {
        const currentProduct = products.find(
          (product) => String(product.id) === String(item.id),
        );
        return currentProduct
          ? {
              ...item,
              paymentScannerImage: currentProduct.paymentScannerImage,
            }
          : item;
      }),
    [cart, products],
  );
  const paymentScanners = useMemo(() => {
    const scannersByImage = new Map();
    for (const item of cartPaymentProducts) {
      if (!item.paymentScannerImage) continue;
      const scanner = scannersByImage.get(item.paymentScannerImage) || {
        image: item.paymentScannerImage,
        products: [],
      };
      scanner.products.push(item.name);
      scannersByImage.set(item.paymentScannerImage, scanner);
    }
    return [...scannersByImage.values()];
  }, [cartPaymentProducts]);
  const productsMissingPaymentScanner = cartPaymentProducts.filter(
    (item) => !item.paymentScannerImage,
  );
  const commonLocationIds = useMemo(
    () =>
      cart.length
        ? cart
            .map((item) => (item.locationIds || []).map(String))
            .reduce((common, current) =>
              common.filter((id) => current.includes(id)),
            )
        : [],
    [cart],
  );
  const availableCheckoutLocations = useMemo(
    () =>
      officeLocations.filter(
        (location) =>
          location.status === "Active" &&
          commonLocationIds.includes(String(location.id)),
      ),
    [commonLocationIds, officeLocations],
  );
  const collectCheckoutAvailable = availableCheckoutLocations.length > 0;
  const productsMissingDestinationRate =
    deliveryOption === "New Address"
      ? cart.filter((item) => {
          const quantity = Number(item.qty);
          if (item.deliveryPricingMode === "in_out_state_quantity") {
            const originState = normalizeDeliveryDestination(item.deliveryOriginState);
            const zone =
              originState === normalizeDeliveryDestination(deliveryState)
                ? "in_state"
                : "out_of_state";
            return !item.deliveryBands?.some(
              (band) =>
                String(band.deliveryState || "").trim().toLowerCase().replace(/[\s-]+/g, "_") === zone &&
                Number(band.minItems) <= quantity &&
                (band.maxItems === null || Number(band.maxItems) >= quantity),
            );
          }
          return !item.deliveryBands?.some(
            (band) =>
              normalizeDeliveryDestination(band.deliveryCity) ===
                normalizeDeliveryDestination(deliveryCity) &&
              normalizeDeliveryDestination(band.deliveryState) ===
                normalizeDeliveryDestination(deliveryState) &&
              Number(band.minItems) <= quantity &&
              (band.maxItems === null || Number(band.maxItems) >= quantity),
          );
        })
      : [];
  const cartDeliveryCharge = calculateDeliveryCharge(
    cart,
    deliveryOption,
    deliveryCity,
    deliveryState,
  );
  const cartDeliveryChargeMessage =
    cartDeliveryCharge === null &&
    deliveryOption === "New Address" &&
    (!deliveryCity.trim() || !deliveryState.trim())
      ? "Enter the delivery city and state."
      : cartDeliveryCharge === null && productsMissingDestinationRate.length
        ? `No matching delivery quantity rate is configured for: ${productsMissingDestinationRate
          .map((item) => item.name)
          .join(", ")}. Ask the store administrator to configure it.`
        : "Delivery pricing is not configured.";
  const cartTotal = cartSubtotal + cartGst + (cartDeliveryCharge ?? 0);

  useEffect(() => {
    const options = [
      ...(onlineCheckoutAvailable ? ["Office Address", "New Address"] : []),
      ...(collectCheckoutAvailable ? ["Collect at Store"] : []),
    ];
    if (!options.includes(deliveryOption)) {
      setDeliveryOption(options[0] || "Collect at Store");
      setSelectedLocationId("");
    }
  }, [deliveryOption, onlineCheckoutAvailable, collectCheckoutAvailable]);

  useEffect(() => {
    if (
      deliveryOption === "Collect at Store" &&
      !availableCheckoutLocations.some(
        (location) => String(location.id) === String(selectedLocationId),
      )
    ) {
      setSelectedLocationId(availableCheckoutLocations[0]?.id || "");
    }
  }, [availableCheckoutLocations, deliveryOption, selectedLocationId]);

  const renderCheckoutTotals = () => (
    <div className="sp-cost-breakdown">
      <div>
        <span>Products</span>
        <strong>{formatCurrency(cartSubtotal)}</strong>
      </div>
      <div>
        <span>GST</span>
        <strong>{formatCurrency(cartGst)}</strong>
      </div>
      <div>
        <span>
          Delivery
          {deliveryOption !== "Collect at Store"
            ? deliveryOption === "Office Address"
              ? " (free Office Address delivery)"
              : " (state/quantity delivery rates)"
            : ""}
        </span>
        <strong>
          {cartDeliveryCharge === null
            ? cartDeliveryChargeMessage
            : formatCurrency(cartDeliveryCharge)}
        </strong>
      </div>
      <div className="sp-cost-total">
        <span>Total Amount</span>
        <strong>{formatCurrency(cartTotal)}</strong>
      </div>
    </div>
  );

  const notifyError = (error) => {
    console.error("StorePro operation failed:", error);
    setSuccessMessage("");
    setErrorMessage(error.message || "The operation could not be completed");
  };

  const selectPaymentScreenshot = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const supportedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!supportedTypes.includes(file.type)) {
      setErrorMessage("Upload a JPG, PNG, WEBP, or GIF payment screenshot");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("The payment screenshot must be 5 MB or smaller");
      return;
    }
    setErrorMessage("");
    setPaymentScreenshotFile(file);
    setPaymentScreenshotPreviewUrl(URL.createObjectURL(file));
  };

  const changePaymentMode = async (mode) => {
    setPaymentMode(mode);
    if (mode === "Online Payment") {
      try {
        const latestProducts = await api(
          `/products${isAdmin ? "?includeInactive=true" : ""}`,
        );
        setProducts(latestProducts || []);
      } catch (error) {
        notifyError(error);
      }
    }
    if (mode !== "Online Payment") {
      setPaymentScreenshotFile(null);
      setPaymentScreenshotPreviewUrl("");
    }
  };

  const notifySuccess = (message) => {
    setErrorMessage("");
    setSuccessMessage(message);
  };

  const closeErrorMessage = () => setErrorMessage("");
  const closeSuccessMessage = () => setSuccessMessage("");

  const openCategoryOfferForm = (category) => {
    const existingPercentages = new Set(
      products
        .filter((product) => String(product.categoryId) === String(category.id))
        .map((product) => product.offerPercentage)
        .filter(
          (percentage) =>
            percentage !== null &&
            percentage !== undefined &&
            percentage !== "" &&
            Number.isFinite(Number(percentage)),
        )
        .map(Number),
    );
    setCategoryOfferCategory(category);
    setCategoryOfferForm({
      percentage:
        existingPercentages.size === 1
          ? String(existingPercentages.values().next().value)
          : "",
      policy: "only_without_offer",
    });
    setShowCategoryOfferForm(true);
  };

  const applyCategoryPercentageOffer = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const result = await api(
        `/categories/${categoryOfferCategory.id}/percentage-offer`,
        {
          method: "PUT",
          body: JSON.stringify({
            percentage: Number(categoryOfferForm.percentage),
            policy: categoryOfferForm.policy,
          }),
        },
      );
      setShowCategoryOfferForm(false);
      setCategoryOfferCategory(null);
      await loadData();
      notifySuccess(
        `Percentage offer applied to ${result.updatedProducts} product${result.updatedProducts === 1 ? "" : "s"}`,
      );
    } catch (error) {
      notifyError(error);
    } finally {
      setSaving(false);
    }
  };

  const addToCart = (product) => {
    setErrorMessage("");
    const existing = cart.find((item) => item.id === product.id);
    const nextQuantity = (existing?.qty || 0) + 1;
    if (nextQuantity > Number(product.stock)) {
      setErrorMessage(`Only ${product.stock} ${product.name} available in stock`);
      return;
    }
    setCart(
      existing
        ? cart.map((item) =>
            item.id === product.id ? { ...item, qty: nextQuantity } : item,
          )
        : [...cart, { ...product, qty: 1 }],
    );
  };

  const updateQty = (productId, delta) => {
    const currentItem = cart.find((item) => item.id === productId);
    if (!currentItem) return;
    const nextQuantity = Math.max(0, currentItem.qty + delta);
    if (nextQuantity > Number(currentItem.stock)) {
      setErrorMessage(`Only ${currentItem.stock} ${currentItem.name} available in stock`);
      return;
    }
    setCart(
      cart
        .map((item) =>
          item.id === productId ? { ...item, qty: nextQuantity } : item,
        )
        .filter((item) => item.qty > 0),
    );
  };

  const saveCategory = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api(
        editingCategory ? `/categories/${editingCategory.id}` : "/categories",
        {
          method: editingCategory ? "PUT" : "POST",
          body: JSON.stringify({
            ...categoryForm,
            subcategories: categoryForm.subcategories
              .filter((subcategory) => subcategory.name.trim())
              .map((subcategory) => ({
                ...subcategory,
                name: subcategory.name.trim(),
                nestedSubcategories: (subcategory.nestedSubcategories || [])
                  .filter((nestedSubcategory) => nestedSubcategory.name.trim())
                  .map((nestedSubcategory) => ({
                    ...nestedSubcategory,
                    name: nestedSubcategory.name.trim(),
                  })),
              })),
          }),
        },
      );
      setShowCategoryForm(false);
      setEditingCategory(null);
      await loadData();
      notifySuccess("Category saved");
    } catch (error) {
      notifyError(error);
    } finally {
      setSaving(false);
    }
  };

  const uploadProductImages = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;

    const availableSlots = MAX_PRODUCT_IMAGES - productForm.images.length;
    if (files.length > availableSlots) {
      setErrorMessage(`You can add up to ${MAX_PRODUCT_IMAGES} product images`);
      return;
    }
    const supportedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (files.some((file) => !supportedTypes.includes(file.type))) {
      setErrorMessage("Upload JPG, PNG, WEBP, or GIF product images");
      return;
    }
    if (files.some((file) => file.size > 5 * 1024 * 1024)) {
      setErrorMessage("Each product image must be 5 MB or smaller");
      return;
    }

    setImageUploading(true);
    setErrorMessage("");
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("images", file));
      const uploadedImages = await api("/products/upload-images", {
        method: "POST",
        body: formData,
      });
      setProductForm((current) => ({
        ...current,
        images: [...current.images, ...(uploadedImages.images || [])],
      }));
    } catch (error) {
      notifyError(error);
    } finally {
      setImageUploading(false);
    }
  };

  const uploadPaymentScannerImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const supportedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!supportedTypes.includes(file.type)) {
      setErrorMessage("Upload a JPG, PNG, WEBP, or GIF payment scanner image");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("The payment scanner image must be 5 MB or smaller");
      return;
    }

    setScannerImageUploading(true);
    setErrorMessage("");
    try {
      const formData = new FormData();
      formData.append("paymentScannerImage", file);
      const uploadedImage = await api("/products/upload-images", {
        method: "POST",
        body: formData,
      });
      if (!uploadedImage.paymentScannerImage) {
        throw new Error("The payment scanner image was not uploaded");
      }
      setProductForm((current) => ({
        ...current,
        paymentScannerImage: uploadedImage.paymentScannerImage,
      }));
    } catch (error) {
      notifyError(error);
    } finally {
      setScannerImageUploading(false);
    }
  };

  const removePaymentScannerImage = () => {
    setProductForm((current) => ({ ...current, paymentScannerImage: null }));
  };

  const removeProductImage = (imageIndex) => {
    setProductForm((current) => ({
      ...current,
      images: current.images.filter((_, index) => index !== imageIndex),
    }));
    setPreviewImageIndex((current) => {
      if (current > imageIndex) return current - 1;
      if (current === imageIndex) {
        return Math.max(0, Math.min(imageIndex, productForm.images.length - 2));
      }
      return current;
    });
  };

  const deleteCategory = async (category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    try {
      await api(`/categories/${category.id}`, { method: "DELETE" });
      await loadData();
      notifySuccess("Category deleted");
    } catch (error) {
      notifyError(error);
    }
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    if (imageUploading || scannerImageUploading) {
      setErrorMessage("Wait for image uploads to finish before saving the product");
      return;
    }
    const price = Number(productForm.price);
    const stock = Number(productForm.stock);
    if (!productForm.name.trim() || !productForm.categoryId || price <= 0 || stock < 0) {
      setErrorMessage("Enter a product name, category, valid price, and stock quantity");
      return;
    }
    if (!productForm.onlineAvailable && productForm.locationIds.length === 0) {
      setErrorMessage("Select at least one branch or enable online delivery");
      return;
    }
    if (
      productForm.onlineAvailable &&
      productForm.deliveryPricingMode === "in_out_state_quantity"
    ) {
      const originState = normalizeDeliveryDestination(productForm.deliveryOriginState);
      if (!originState || productForm.deliveryOriginState.trim().length > 100) {
        setErrorMessage("Enter the product origin state");
        return;
      }
      const bandsByZone = new Map();
      for (const band of productForm.deliveryBands) {
        const minItems = Number(band.minItems);
        const maxItems =
          band.maxItems === null ||
          band.maxItems === undefined ||
          String(band.maxItems).trim() === ""
            ? null
            : Number(band.maxItems);
        const zone = String(band.deliveryState || "")
          .trim()
          .toLowerCase()
          .replace(/[\s-]+/g, "_");
        if (
          !["in_state", "out_of_state"].includes(zone) ||
          !Number.isSafeInteger(minItems) ||
          minItems < 1 ||
          (maxItems !== null &&
            (!Number.isSafeInteger(maxItems) || maxItems < minItems)) ||
          band.charge === "" ||
          !Number.isFinite(Number(band.charge)) ||
          Number(band.charge) < 0
        ) {
          setErrorMessage("Enter a valid delivery zone, quantity range, and delivery charge for every rate");
          return;
        }
        const zoneBands = bandsByZone.get(zone) || [];
        zoneBands.push({ minItems, maxItems });
        bandsByZone.set(zone, zoneBands);
      }
      for (const zone of ["in_state", "out_of_state"]) {
        const bands = bandsByZone.get(zone) || [];
        if (!bands.length) {
          setErrorMessage(`Add quantity rates for ${zone === "in_state" ? "in-state" : "out-of-state"} delivery`);
          return;
        }
        bands.sort((left, right) => left.minItems - right.minItems);
        const coverageInvalid =
          bands[0].minItems !== 1 ||
          bands[bands.length - 1].maxItems !== null ||
          bands.some(
            (band, index) =>
              index < bands.length - 1 &&
              (band.maxItems === null ||
                bands[index + 1].minItems !== band.maxItems + 1),
          );
        if (coverageInvalid) {
          setErrorMessage(
            `Quantity bands for ${zone === "in_state" ? "in-state" : "out-of-state"} delivery must start at 1, continue without gaps, and end unlimited`,
          );
          return;
        }
      }
    }
    if (
      productForm.onlineAvailable &&
      productForm.deliveryPricingMode === "city_state_quantity"
    ) {
      const bandsByDestination = new Map();
      for (const band of productForm.deliveryBands) {
        const minItems = Number(band.minItems);
        const maxItems = band.maxItems === "" ? null : Number(band.maxItems);
        const city = normalizeDeliveryDestination(band.deliveryCity);
        const state = normalizeDeliveryDestination(band.deliveryState);
        if (
          !city ||
          !state ||
          band.deliveryCity.trim().length > 100 ||
          band.deliveryState.trim().length > 100 ||
          !Number.isSafeInteger(minItems) ||
          minItems < 1 ||
          (maxItems !== null &&
            (!Number.isSafeInteger(maxItems) || maxItems < minItems)) ||
          band.charge === "" ||
          !Number.isFinite(Number(band.charge)) ||
          Number(band.charge) < 0
        ) {
          setErrorMessage("Enter a valid city, state, quantity range, and delivery charge for every rate");
          return;
        }
        const destinationKey = `${city}|${state}`;
        const destinationBands = bandsByDestination.get(destinationKey) || [];
        destinationBands.push({ minItems, maxItems });
        bandsByDestination.set(destinationKey, destinationBands);
      }
      for (const [destination, bands] of bandsByDestination) {
        bands.sort((left, right) => left.minItems - right.minItems);
        const coverageInvalid =
          bands[0].minItems !== 1 ||
          bands[bands.length - 1].maxItems !== null ||
          bands.some(
            (band, index) =>
              index < bands.length - 1 &&
              (band.maxItems === null ||
                bands[index + 1].minItems !== band.maxItems + 1),
          );
        if (coverageInvalid) {
          setErrorMessage(
            `Quantity bands for ${destination.replace("|", ", ")} must start at 1, continue without gaps, and end unlimited`,
          );
          return;
        }
      }
    }
    if (
      productForm.onlineAvailable &&
      productForm.deliveryPricingMode === "distance_quantity"
    ) {
      if (!/^\d{6}$/.test(productForm.deliveryOriginPincode.trim())) {
        setErrorMessage("Enter the product's 6-digit origin pincode");
        return;
      }
      const matrixBands = productForm.deliveryBands;
      const distanceRanges = new Map();
      for (const band of matrixBands) {
        const fromKm = Number(band.minDistanceKm);
        const toKm = Number(band.maxDistanceKm);
        const fromItems = Number(band.minItems);
        const toItems =
          band.maxItems === "" ? null : Number(band.maxItems);
        if (
          !Number.isFinite(fromKm) ||
          !Number.isFinite(toKm) ||
          fromKm < 0 ||
          toKm <= fromKm ||
          !Number.isInteger(fromItems) ||
          fromItems < 1 ||
          (toItems !== null &&
            (!Number.isInteger(toItems) || toItems < fromItems)) ||
          band.charge === "" ||
          !Number.isFinite(Number(band.charge)) ||
          Number(band.charge) < 0
        ) {
          setErrorMessage("Complete every distance and quantity price cell with valid ranges and a charge");
          return;
        }
        const rangeKey = `${fromKm}:${toKm}`;
        const rangeRows = distanceRanges.get(rangeKey) || {
          fromKm,
          toKm,
          quantityBands: [],
        };
        rangeRows.quantityBands.push({ fromItems, toItems });
        distanceRanges.set(rangeKey, rangeRows);
      }
      const orderedRanges = [...distanceRanges.values()].sort(
        (left, right) => left.fromKm - right.fromKm,
      );
      if (!orderedRanges.length || orderedRanges[0].fromKm !== 0) {
        setErrorMessage("The first distance range must start at 0 km");
        return;
      }
      if (
        orderedRanges.some(
          (range, index) =>
            index > 0 && orderedRanges[index - 1].toKm !== range.fromKm,
        )
      ) {
        setErrorMessage("Distance ranges must be continuous: each range must start where the previous range ends");
        return;
      }
      const rangesMissingUnlimitedTier = orderedRanges
        .map((range) => {
          const rangeBands = productForm.deliveryBands
            .filter(
              (band) =>
                Number(band.minDistanceKm) === range.fromKm &&
                Number(band.maxDistanceKm) === range.toKm,
            )
            .sort(
              (left, right) =>
                Number(left.minItems) - Number(right.minItems),
            );
          const lastBand = rangeBands[rangeBands.length - 1];
          return lastBand && lastBand.maxItems !== ""
            ? { range, lastBand }
            : null;
        })
        .filter(Boolean);
      if (rangesMissingUnlimitedTier.length) {
        const updatedBands = [...productForm.deliveryBands];
        const unlimitedTiers = rangesMissingUnlimitedTier
          .map(({ lastBand }) => ({
            index: updatedBands.lastIndexOf(lastBand),
            band: {
              ...lastBand,
              minItems: String(Number(lastBand.maxItems) + 1),
              maxItems: "",
              charge: "",
            },
          }))
          .sort((left, right) => right.index - left.index);
        for (const tier of unlimitedTiers) {
          updatedBands.splice(tier.index + 1, 0, tier.band);
        }
        setProductForm((current) => ({
          ...current,
          deliveryBands: updatedBands,
        }));
        const range = rangesMissingUnlimitedTier[0].range;
        setErrorMessage(
          `An Unlimited quantity tier was added for ${range.fromKm}-${range.toKm} km. Enter its charge, then save again.`,
        );
        return;
      }
      let invalidQuantityRange = null;
      let quantityRangeIssue = "";
      for (const range of orderedRanges) {
        const itemBands = range.quantityBands.sort(
          (left, right) => left.fromItems - right.fromItems,
        );
        if (itemBands[0]?.fromItems !== 1) {
          quantityRangeIssue = "the first From items value must be 1";
        } else if (itemBands[itemBands.length - 1]?.toItems !== null) {
          quantityRangeIssue =
            "leave the final To items blank for Unlimited or add another quantity tier";
        } else if (
          itemBands.some(
            (itemBand, itemIndex) =>
              itemIndex < itemBands.length - 1 &&
              (itemBand.toItems === null ||
                itemBands[itemIndex + 1].fromItems !== itemBand.toItems + 1),
          )
        ) {
          quantityRangeIssue =
            "each quantity tier must start one item after the previous tier ends";
        }
        if (quantityRangeIssue) {
          invalidQuantityRange = range;
          break;
        }
      }
      if (invalidQuantityRange) {
        setErrorMessage(
          `Quantity tiers for ${invalidQuantityRange.fromKm}-${invalidQuantityRange.toKm} km are invalid: ${quantityRangeIssue || "check the first From items value, tier gaps, and final Unlimited tier"}`,
        );
        return;
      }
      if (
        productForm.deliveryOverMaxCharge === "" ||
        !Number.isFinite(Number(productForm.deliveryOverMaxCharge)) ||
        Number(productForm.deliveryOverMaxCharge) < 0
      ) {
        setErrorMessage("Enter a valid charge above the last distance range (use 0 if no extra charge applies)");
        return;
      }
    }
    if (
      productForm.gstApplicable &&
      (!Number.isFinite(Number(productForm.gstPercentage)) ||
        Number(productForm.gstPercentage) < 0 ||
        Number(productForm.gstPercentage) > 100)
    ) {
      setErrorMessage("Enter a valid GST percentage from 0 to 100");
      return;
    }
    setSaving(true);
    try {
      const body = {
        ...productForm,
        images: productForm.images,
        name: productForm.name.trim(),
        categoryId: Number(productForm.categoryId),
        subcategoryId: productForm.subcategoryId || null,
        nestedSubcategoryId: productForm.nestedSubcategoryId || null,
        price,
        offerPrice: productForm.offerPrice === "" ? null : Number(productForm.offerPrice),
        offerPercentage:
          productForm.offerPercentage === ""
            ? null
            : Number(productForm.offerPercentage),
        locationIds: productForm.locationIds,
        onlineAvailable: productForm.onlineAvailable,
        deliveryPricingMode: productForm.onlineAvailable
          ? productForm.deliveryPricingMode
          : null,
        deliveryOriginState: productForm.onlineAvailable &&
          productForm.deliveryPricingMode === "in_out_state_quantity"
          ? productForm.deliveryOriginState.trim()
          : null,
        deliveryBands: productForm.onlineAvailable
          ? productForm.deliveryBands.map((band) => ({
              deliveryCity: band.deliveryCity.trim(),
              deliveryState: productForm.deliveryPricingMode === "in_out_state_quantity"
                ? band.deliveryState
                : band.deliveryState.trim(),
              minItems: Number(band.minItems),
              maxItems:
                band.maxItems === null ||
                band.maxItems === undefined ||
                String(band.maxItems).trim() === ""
                  ? null
                  : Number(band.maxItems),
              minDistanceKm: null,
              maxDistanceKm: null,
              charge: Number(band.charge),
            }))
          : [],
        deliveryOriginPincode: null,
        deliveryOverMaxCharge: null,
        gstApplicable: productForm.gstApplicable,
        gstPercentage: productForm.gstApplicable
          ? Number(productForm.gstPercentage)
          : null,
        stock,
      };
      await api(
        editingProduct ? `/products/${editingProduct.id}` : "/products",
        {
          method: editingProduct ? "PUT" : "POST",
          body: JSON.stringify(body),
        },
      );
      setShowProductForm(false);
      setEditingProduct(null);
      await loadData();
      notifySuccess("Product saved");
    } catch (error) {
      notifyError(error);
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (product) => {
    if (!window.confirm(`Delete product "${product.name}"?`)) return;
    try {
      await api(`/products/${product.id}`, { method: "DELETE" });
      await loadData();
      notifySuccess("Product deleted");
    } catch (error) {
      notifyError(error);
    }
  };

  const submitRequest = async () => {
    if (cartDeliveryCharge === null) {
      setErrorMessage(
        cartDeliveryChargeMessage,
      );
      return;
    }
    if (
      paymentMode === "Online Payment" &&
      (productsMissingPaymentScanner.length > 0 || !paymentScreenshotFile)
    ) {
      setErrorMessage(
        productsMissingPaymentScanner.length > 0
          ? "Online payment is unavailable because a product is missing its scanner image"
          : "Upload a screenshot of the completed payment before submitting",
      );
      return;
    }
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append(
        "items",
        JSON.stringify(
          cart.map((item) => ({
            productId: item.id,
            quantity: item.qty,
          })),
        ),
      );
      formData.append("delivery", deliveryOption);
      formData.append("address", deliveryAddress.trim());
      formData.append("city", deliveryCity.trim());
      formData.append("state", deliveryState.trim());
      formData.append("pincode", deliveryPincode.trim());
      formData.append("payment", paymentMode);
      formData.append("deliveryCharge", String(cartDeliveryCharge));
      formData.append(
        "locationId",
        deliveryOption === "Collect at Store" ? String(selectedLocationId) : "",
      );
      if (paymentMode === "Online Payment") {
        formData.append("paymentScreenshot", paymentScreenshotFile);
      }
      await api("/requests", {
        method: "POST",
        body: formData,
      });
      setCart([]);
      setCheckoutStep(1);
      setDeliveryAddress("");
      setDeliveryCity("");
      setDeliveryState("");
      setDeliveryPincode("");
      setSelectedLocationId("");
      setPaymentScreenshotFile(null);
      setPaymentScreenshotPreviewUrl("");
      setActiveView("my-requests");
      await loadData();
      notifySuccess("Purchase request submitted");
    } catch (error) {
      if (error.message?.includes("Delivery pricing changed")) {
        await loadData();
      }
      notifyError(error);
    } finally {
      setSaving(false);
    }
  };

  const saveStoreLocation = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api(
        editingLocation ? `/locations/${editingLocation.id}` : "/locations",
        {
          method: editingLocation ? "PUT" : "POST",
          body: JSON.stringify(locationForm),
        },
      );
      setLocationForm(EMPTY_LOCATION);
      setEditingLocation(null);
      setShowLocationForm(false);
      await loadData();
      notifySuccess("Branch saved");
    } catch (error) {
      notifyError(error);
    } finally {
      setSaving(false);
    }
  };

  const saveDeliveryConfiguration = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api(
        editingDeliveryConfiguration
          ? `/delivery-configurations/${editingDeliveryConfiguration.id}`
          : "/delivery-configurations",
        {
          method: editingDeliveryConfiguration ? "PUT" : "POST",
          body: JSON.stringify(deliveryConfigurationForm),
        },
      );
      setDeliveryConfigurationForm(EMPTY_DELIVERY_CONFIGURATION);
      setEditingDeliveryConfiguration(null);
      setShowDeliveryConfigurationForm(false);
      await loadData();
      notifySuccess("Delivery configuration saved");
    } catch (error) {
      notifyError(error);
    } finally {
      setSaving(false);
    }
  };

  const editDeliveryConfiguration = (configuration) => {
    setEditingDeliveryConfiguration(configuration);
    setDeliveryConfigurationForm({
      name: configuration.name,
      sizeLabel: configuration.sizeLabel,
      pricingMode: configuration.pricingMode,
      officeAddressCharge:
        configuration.officeAddressCharge === null
          ? ""
          : String(configuration.officeAddressCharge),
      bands: configuration.bands.map((band) =>
        configuration.pricingMode === "distance"
          ? {
              maxDistanceKm:
                band.maxDistanceKm === null
                  ? ""
                  : String(band.maxDistanceKm),
              charge: String(band.charge),
            }
          : {
              minItems: String(band.minItems),
              maxItems: band.maxItems === null ? "" : String(band.maxItems),
              charge: String(band.charge),
            },
      ),
    });
    setShowDeliveryConfigurationForm(true);
  };

  const deleteStoreLocation = async (location) => {
    if (!window.confirm(`Delete branch "${location.name}"?`)) return;
    try {
      await api(`/locations/${location.id}`, { method: "DELETE" });
      await loadData();
      notifySuccess("Branch deleted");
    } catch (error) {
      notifyError(error);
    }
  };

  const openRequest = async (request) => {
    try {
      const detail = await api(
        `/requests/${request.id}${isAdmin ? "?admin=true" : ""}`,
      );
      setSelectedRequest(detail);
      setRequestRemarks(detail.remarks || "");
      setRequestDeliveryEstimateDays(detail.deliveryEstimateDays ?? "");
      setRequestDeliveryProvider(detail.deliveryProvider || "");
      setRequestDeliveryTrackingReference(detail.deliveryTrackingReference || "");
      setRequestDeliveryTrackingUrl(detail.deliveryTrackingUrl || "");
      setRequestDeliveryNote(detail.deliveryNote || "");
      setSelectedPaymentScreenshotUrl("");
      if (detail.paymentScreenshot) {
        const screenshot = await apiFile(
          `/requests/${request.id}/payment-screenshot${isAdmin ? "?admin=true" : ""}`,
        );
        setSelectedPaymentScreenshotUrl(URL.createObjectURL(screenshot));
      }
    } catch (error) {
      notifyError(error);
    }
  };

  const closeRequest = () => {
    setSelectedRequest(null);
    setSelectedPaymentScreenshotUrl("");
  };

  const updateRequestStatus = async (status) => {
    if (!selectedRequest) return;
    const needsDeliveryDetails =
      status === "Processed" && selectedRequest.delivery !== "Collect at Store";
    if (
      needsDeliveryDetails &&
      !requestDeliveryProvider.trim()
    ) {
      setErrorMessage("Enter the delivery provider before processing this order");
      return;
    }
    if (
      needsDeliveryDetails &&
      (requestDeliveryEstimateDays === "" ||
        !Number.isInteger(Number(requestDeliveryEstimateDays)) ||
        Number(requestDeliveryEstimateDays) < 1 ||
        Number(requestDeliveryEstimateDays) > 365)
    ) {
      setErrorMessage("Enter an estimated delivery time from 1 to 365 days");
      return;
    }
    if (
      needsDeliveryDetails &&
      (requestDeliveryProvider.trim().length > 150 ||
        requestDeliveryTrackingReference.trim().length > 150 ||
        requestDeliveryTrackingUrl.trim().length > 500 ||
        requestDeliveryNote.trim().length > 2000)
    ) {
      setErrorMessage("Delivery details exceed the allowed length");
      return;
    }
    try {
      await api(`/requests/${selectedRequest.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          remarks: requestRemarks.trim() || null,
          deliveryEstimateDays: needsDeliveryDetails
            ? Number(requestDeliveryEstimateDays)
            : null,
          deliveryProvider: needsDeliveryDetails
            ? requestDeliveryProvider.trim()
            : null,
          deliveryTrackingReference: needsDeliveryDetails
            ? requestDeliveryTrackingReference.trim() || null
            : null,
          deliveryTrackingUrl: needsDeliveryDetails
            ? requestDeliveryTrackingUrl.trim() || null
            : null,
          deliveryNote: needsDeliveryDetails
            ? requestDeliveryNote.trim() || null
            : null,
        }),
      });
      closeRequest();
      await loadData();
      notifySuccess(`Request ${status.toLowerCase()}`);
    } catch (error) {
      notifyError(error);
    }
  };

  const StatusBadge = ({ status }) => {
    const map = {
      Active: "sp-badge-success",
      Pending: "sp-badge-warning",
      Approved: "sp-badge-success",
      Processed: "sp-badge-success",
      Delivered: "sp-badge-success",
      Rejected: "sp-badge-danger",
      Inactive: "sp-badge-neutral",
    };
    return (
      <span className={`sp-badge ${map[status] || "sp-badge-neutral"}`}>
        {status}
      </span>
    );
  };

  const openNewCategory = () => {
    setEditingCategory(null);
    setCategoryForm(EMPTY_CATEGORY);
    setShowCategoryForm(true);
  };

  const openEditCategory = (category) => {
    setEditingCategory(category);
    setCategoryForm({
      name: category.name,
      icon: category.icon || "",
      description: category.description || "",
      status: category.status || "Active",
      subcategories: (category.subcategories || []).map(
        ({ id, name, nestedSubcategories }) => ({
          id,
          name,
          nestedSubcategories: (nestedSubcategories || []).map(
            ({ id: nestedId, name: nestedName }) => ({
              id: nestedId,
              name: nestedName,
            }),
          ),
        }),
      ),
    });
    setShowCategoryForm(true);
  };

  const openNewProduct = () => {
    setEditingProduct(null);
    setPreviewImageIndex(0);
    setProductForm({
      ...EMPTY_PRODUCT,
      categoryId:
        categories.find((category) => category.status === "Active")?.id || "",
      subcategoryId: "",
      nestedSubcategoryId: "",
    });
    setShowProductForm(true);
  };

  const openEditProduct = (product) => {
    setEditingProduct(product);
    setPreviewImageIndex(0);
    const storedDeliveryBands = product.deliveryBands || [];
    const deliveryBands = storedDeliveryBands.length
        ? storedDeliveryBands.map((band) => ({
            deliveryCity: band.deliveryCity || "",
            deliveryState:
              product.deliveryPricingMode === "in_out_state_quantity"
                ? band.deliveryState || "in_state"
                : band.deliveryState || "",
            minItems: String(band.minItems),
            maxItems: band.maxItems === null ? "" : String(band.maxItems),
            charge: String(band.charge),
          }))
        : [
            {
              deliveryCity: "",
              deliveryState:
                product.deliveryPricingMode === "in_out_state_quantity"
                  ? "in_state"
                  : "",
              minItems: "1",
              maxItems: "",
              charge: "",
            },
            ...(product.deliveryPricingMode === "in_out_state_quantity"
              ? [{
                  deliveryCity: "",
                  deliveryState: "out_of_state",
                  minItems: "1",
                  maxItems: "",
                  charge: "",
                }]
              : []),
          ];
    setProductForm({
      name: product.name,
      categoryId: product.categoryId,
      subcategoryId: product.subcategoryId || "",
      nestedSubcategoryId: product.nestedSubcategoryId || "",
      description: product.description || "",
      price: product.price,
      offerPrice: product.offerPrice ?? "",
      offerPercentage: product.offerPercentage ?? "",
      stock: product.stock,
      locationIds: product.locationIds || [],
      onlineAvailable: Number(product.onlineAvailable) === 1,
      deliveryPricingMode:
        product.deliveryPricingMode === "in_out_state_quantity" ||
        product.deliveryPricingMode === "city_state_quantity"
          ? product.deliveryPricingMode
          : "in_out_state_quantity",
      deliveryOriginState: product.deliveryOriginState || "",
      deliveryBands,
      deliveryOriginPincode: "",
      deliveryOverMaxCharge: "",
      gstApplicable: Number(product.gstApplicable) === 1,
      gstPercentage: product.gstPercentage ?? "",
      status: product.status,
      images: product.images?.length
        ? product.images
        : product.image
          ? [product.image]
          : [],
      paymentScannerImage: product.paymentScannerImage || null,
    });
    setShowProductForm(true);
  };

  const renderCategories = () => (
    <div className="sp-page">
      <div className="sp-page-header">
        <div>
          <h1 className="sp-title">Product Categories</h1>
          <p className="sp-subtitle">Manage the categories used by your store</p>
          {storeTabs}
        </div>
        <button className="sp-btn sp-btn-primary" onClick={openNewCategory}>
          <FiPlus /> Add Category
        </button>
      </div>
      <div className="sp-search-bar">
        <FiSearch className="sp-search-icon" />
        <input
          placeholder="Search categories..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </div>
      <div className="sp-table-wrap">
        <table className="sp-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Category Name</th>
              <th>Subcategories</th>
              <th>Icon</th>
              <th>Products</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories
              .filter((category) =>
                category.name.toLowerCase().includes(searchTerm.toLowerCase()),
              )
              .map((category, index) => (
                <tr key={category.id}>
                  <td>{index + 1}</td>
                  <td>{category.name}</td>
                  <td>
                    {(category.subcategories || [])
                      .flatMap((subcategory) => [
                        subcategory.name,
                        ...(subcategory.nestedSubcategories || []).map(
                          (nestedSubcategory) =>
                            `${subcategory.name} / ${nestedSubcategory.name}`,
                        ),
                      ])
                      .join(", ") || "—"}
                  </td>
                  <td>
                    <span className="sp-icon-cell">
                      <CategoryIcon value={category.icon} />
                    </span>
                  </td>
                  <td>{category.products}</td>
                  <td>
                    <StatusBadge status={category.status} />
                  </td>
                  <td>
                    <div className="sp-actions">
                      <button
                        className="sp-btn sp-btn-outline sp-category-offer-btn"
                        title="Apply percentage offer to this category"
                        aria-label={`Apply percentage offer to ${category.name}`}
                        onClick={() => openCategoryOfferForm(category)}
                      >
                        <FiPercent />
                        Apply 
                      </button>
                      <button
                        className="sp-icon-btn"
                        title="Edit category"
                        onClick={() => openEditCategory(category)}
                      >
                        <FiEdit2 />
                      </button>
                      <button
                        className="sp-icon-btn danger"
                        title="Delete category"
                        onClick={() => deleteCategory(category)}
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <div className="sp-table-footer">
        Showing {categories.length} categories
      </div>
    </div>
  );

  const renderLocations = () => (
    <div className="sp-page">
      <div className="sp-page-header sp-location-header">
        <div>
          <h1 className="sp-title">Store Branches</h1>
          <p className="sp-subtitle">
            Manage the branches where products can be collected
          </p>
          {storeTabs}
        </div>
        <button
          type="button"
          className="sp-btn sp-btn-primary"
          onClick={() => {
            if (showLocationForm) {
              setShowLocationForm(false);
              setEditingLocation(null);
              setLocationForm(EMPTY_LOCATION);
              return;
            }
            setEditingLocation(null);
            setLocationForm(EMPTY_LOCATION);
            setShowLocationForm(true);
          }}
        >
          {showLocationForm ? "Close Form" : <><FiPlus /> Add Branch</>}
        </button>
      </div>
      {showLocationForm && (
        <div
          className="sp-drawer-backdrop sp-location-modal-backdrop"
          onClick={() => {
            setEditingLocation(null);
            setLocationForm(EMPTY_LOCATION);
            setShowLocationForm(false);
          }}
        >
          <form
            className="sp-drawer sp-location-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sp-location-modal-title"
            onClick={(event) => event.stopPropagation()}
            onSubmit={saveStoreLocation}
          >
            <div className="sp-drawer-header">
              <h3 id="sp-location-modal-title">
                {editingLocation ? "Edit Branch" : "Add Branch"}
              </h3>
              <button
                type="button"
                aria-label="Close branch form"
                onClick={() => {
                  setEditingLocation(null);
                  setLocationForm(EMPTY_LOCATION);
                  setShowLocationForm(false);
                }}
              >
                <FiX />
              </button>
            </div>
            <div className="sp-drawer-body">
              <div className="sp-form-grid sp-location-fields sp-location-modal-fields">
            <div className="sp-field">
              <label htmlFor="sp-location-name">Branch Name *</label>
              <input
                id="sp-location-name"
                required
                maxLength={150}
                value={locationForm.name}
                onChange={(event) =>
                  setLocationForm({ ...locationForm, name: event.target.value })
                }
              />
            </div>
            <div className="sp-field">
              <label htmlFor="sp-location-address">Address</label>
              <textarea
                id="sp-location-address"
                rows={2}
                value={locationForm.address}
                onChange={(event) =>
                  setLocationForm({ ...locationForm, address: event.target.value })
                }
              />
            </div>
            <div className="sp-field">
              <label htmlFor="sp-location-status">Status</label>
              <select
                id="sp-location-status"
                value={locationForm.status}
                onChange={(event) =>
                  setLocationForm({ ...locationForm, status: event.target.value })
                }
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
              </div>
            </div>
            <div className="sp-drawer-actions">
              <button
                type="button"
                className="sp-btn sp-btn-outline"
                onClick={() => {
                  setEditingLocation(null);
                  setLocationForm(EMPTY_LOCATION);
                  setShowLocationForm(false);
                }}
              >
                Cancel
              </button>
              <button className="sp-btn sp-btn-primary" disabled={saving}>
                {saving ? "Saving..." : editingLocation ? "Update Branch" : "Save Branch"}
              </button>
            </div>
          </form>
        </div>
      )}
      {officeLocations.length === 0 ? (
        <div className="sp-empty">No StorePro branches have been added.</div>
      ) : (
        <div className="sp-table-wrap">
          <table className="sp-table">
            <thead>
              <tr>
                <th>Branch</th>
                <th>Address</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {officeLocations.map((location) => (
                <tr key={location.id}>
                  <td>{location.name}</td>
                  <td>{location.address || "—"}</td>
                  <td><StatusBadge status={location.status} /></td>
                  <td>
                    <div className="sp-actions">
                      <button
                        className="sp-icon-btn"
                        aria-label={`Edit ${location.name}`}
                        onClick={() => {
                          setEditingLocation(location);
                          setLocationForm({
                            name: location.name,
                            address: location.address || "",
                            status: location.status,
                          });
                          setShowLocationForm(true);
                        }}
                      >
                        <FiEdit2 />
                      </button>
                      <button
                        className="sp-icon-btn danger"
                        aria-label={`Delete ${location.name}`}
                        onClick={() => deleteStoreLocation(location)}
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderDeliveryConfigurations = () => (
    <div className="sp-page">
      <div className="sp-page-header sp-location-header">
        <div>
          <h1 className="sp-title">Delivery Configurations</h1>
          <p className="sp-subtitle">
            Set fixed delivery charges by product size and combined item quantity
          </p>
          {storeTabs}
        </div>
        <button
          type="button"
          className="sp-btn sp-btn-primary"
          onClick={() => {
            if (showDeliveryConfigurationForm) {
              setShowDeliveryConfigurationForm(false);
              setEditingDeliveryConfiguration(null);
              setDeliveryConfigurationForm(EMPTY_DELIVERY_CONFIGURATION);
              return;
            }
            setEditingDeliveryConfiguration(null);
            setDeliveryConfigurationForm(EMPTY_DELIVERY_CONFIGURATION);
            setShowDeliveryConfigurationForm(true);
          }}
        >
          {showDeliveryConfigurationForm
            ? "Close Form"
            : <><FiPlus /> Add Configuration</>}
        </button>
      </div>
      {showDeliveryConfigurationForm && (
        <form
          className="sp-form-card sp-delivery-configuration-form"
          onSubmit={saveDeliveryConfiguration}
        >
          <h3 className="sp-form-section-title">
            {editingDeliveryConfiguration
              ? "Edit Delivery Configuration"
              : "Add Delivery Configuration"}
          </h3>
          <div className="sp-form-grid sp-delivery-configuration-fields">
            <div className="sp-field">
              <label htmlFor="sp-delivery-config-name">Configuration Name *</label>
              <input
                id="sp-delivery-config-name"
                required
                maxLength={150}
                value={deliveryConfigurationForm.name}
                onChange={(event) =>
                  setDeliveryConfigurationForm((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
              />
            </div>
            <div className="sp-field">
              <label htmlFor="sp-delivery-config-size">Size *</label>
              <input
                id="sp-delivery-config-size"
                required
                maxLength={100}
                placeholder="e.g. Small, Medium, Large"
                value={deliveryConfigurationForm.sizeLabel}
                onChange={(event) =>
                  setDeliveryConfigurationForm((current) => ({
                    ...current,
                    sizeLabel: event.target.value,
                  }))
                }
              />
            </div>
            <div className="sp-field">
              <label htmlFor="sp-delivery-config-mode">Pricing Mode *</label>
              <select
                id="sp-delivery-config-mode"
                value={deliveryConfigurationForm.pricingMode}
                onChange={(event) => {
                  const pricingMode = event.target.value;
                  setDeliveryConfigurationForm((current) => ({
                    ...current,
                    pricingMode,
                    officeAddressCharge:
                      pricingMode === "distance"
                        ? current.officeAddressCharge
                        : "",
                    bands:
                      pricingMode === "distance"
                        ? [{ maxDistanceKm: "100", charge: "" }]
                        : [{ minItems: "1", maxItems: "", charge: "" }],
                  }));
                }}
              >
                <option value="quantity">Quantity-based</option>
                <option value="distance">Distance-based</option>
              </select>
            </div>
          </div>
          {deliveryConfigurationForm.pricingMode === "distance" && (
            <div className="sp-field sp-office-address-charge">
              <label htmlFor="sp-office-address-charge">
                Office Address Fixed Charge (₹) *
              </label>
              <input
                id="sp-office-address-charge"
                required
                type="number"
                min="0"
                step="0.01"
                value={deliveryConfigurationForm.officeAddressCharge}
                onChange={(event) =>
                  setDeliveryConfigurationForm((current) => ({
                    ...current,
                    officeAddressCharge: event.target.value,
                  }))
                }
              />
              <small className="sp-field-hint">
                Distance pricing applies to New Address orders; Office Address uses this fixed charge.
              </small>
            </div>
          )}
          <div className="sp-delivery-bands-header">
            <div>
              <h4>
                {deliveryConfigurationForm.pricingMode === "distance"
                  ? "Distance Bands"
                  : "Quantity Bands"}
              </h4>
              <p>
                {deliveryConfigurationForm.pricingMode === "distance"
                  ? "Each band sets an upper distance in km; the first band starts at 0 km."
                  : "Ranges must start at 1 and continue without gaps. Leave the last maximum blank for no limit."}
              </p>
            </div>
            <button
              type="button"
              className="sp-btn sp-btn-outline"
              onClick={() =>
                setDeliveryConfigurationForm((current) => {
                  const bands = current.bands.map((band) => ({ ...band }));
                  const lastBand = bands[bands.length - 1];
                  if (current.pricingMode === "distance") {
                    if (!lastBand.maxDistanceKm) {
                      const previousLimit =
                        bands.length > 1
                          ? Number(bands[bands.length - 2].maxDistanceKm) || 0
                          : 0;
                      lastBand.maxDistanceKm = String(previousLimit + 100);
                    }
                    bands.push({ maxDistanceKm: "", charge: "" });
                  } else {
                    const lastMinimum = Math.max(
                      1,
                      Number(lastBand.minItems) || 1,
                    );
                    const nextMinimum = lastBand.maxItems
                      ? Number(lastBand.maxItems) + 1
                      : lastMinimum + 1;
                    lastBand.maxItems = String(nextMinimum - 1);
                    bands.push({
                      minItems: String(nextMinimum),
                      maxItems: "",
                      charge: "",
                    });
                  }
                  return { ...current, bands };
                })
              }
            >
              <FiPlus /> Add Band
            </button>
          </div>
          <div className="sp-delivery-bands-list">
            {deliveryConfigurationForm.bands.map((band, index) => (
              <div
                className={`sp-delivery-band-row ${
                  deliveryConfigurationForm.pricingMode === "distance"
                    ? "distance-band-row"
                    : ""
                }`}
                key={index}
              >
                {deliveryConfigurationForm.pricingMode === "distance" ? (
                  <div className="sp-field">
                    <label htmlFor={`sp-delivery-band-distance-${index}`}>
                      Up to Distance (km)
                    </label>
                    <input
                      id={`sp-delivery-band-distance-${index}`}
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="No limit"
                      value={band.maxDistanceKm}
                      onChange={(event) =>
                        setDeliveryConfigurationForm((current) => ({
                          ...current,
                          bands: current.bands.map((currentBand, bandIndex) =>
                            bandIndex === index
                              ? {
                                  ...currentBand,
                                  maxDistanceKm: event.target.value,
                                }
                              : currentBand,
                          ),
                        }))
                      }
                    />
                  </div>
                ) : (
                  <>
                    <div className="sp-field">
                      <label htmlFor={`sp-delivery-band-min-${index}`}>
                        Minimum Items *
                      </label>
                      <input
                        id={`sp-delivery-band-min-${index}`}
                        required
                        type="number"
                        min="1"
                        step="1"
                        value={band.minItems}
                        onChange={(event) =>
                          setDeliveryConfigurationForm((current) => ({
                            ...current,
                            bands: current.bands.map((currentBand, bandIndex) =>
                              bandIndex === index
                                ? { ...currentBand, minItems: event.target.value }
                                : currentBand,
                            ),
                          }))
                        }
                      />
                    </div>
                    <div className="sp-field">
                      <label htmlFor={`sp-delivery-band-max-${index}`}>
                        Maximum Items
                      </label>
                      <input
                        id={`sp-delivery-band-max-${index}`}
                        type="number"
                        min={band.minItems || 1}
                        step="1"
                        placeholder="No limit"
                        value={band.maxItems}
                        onChange={(event) =>
                          setDeliveryConfigurationForm((current) => ({
                            ...current,
                            bands: current.bands.map((currentBand, bandIndex) =>
                              bandIndex === index
                                ? { ...currentBand, maxItems: event.target.value }
                                : currentBand,
                            ),
                          }))
                        }
                      />
                    </div>
                  </>
                )}
                <div className="sp-field">
                  <label htmlFor={`sp-delivery-band-charge-${index}`}>
                    Fixed Charge (₹) *
                  </label>
                  <input
                    id={`sp-delivery-band-charge-${index}`}
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={band.charge}
                    onChange={(event) =>
                      setDeliveryConfigurationForm((current) => ({
                        ...current,
                        bands: current.bands.map((currentBand, bandIndex) =>
                          bandIndex === index
                            ? { ...currentBand, charge: event.target.value }
                            : currentBand,
                        ),
                      }))
                    }
                  />
                </div>
                <button
                  type="button"
                  className="sp-icon-btn danger"
                  aria-label={`Remove price band ${index + 1}`}
                  disabled={deliveryConfigurationForm.bands.length === 1}
                  onClick={() =>
                    setDeliveryConfigurationForm((current) => ({
                      ...current,
                      bands: current.bands.filter(
                        (_currentBand, bandIndex) => bandIndex !== index,
                      ),
                    }))
                  }
                >
                  <FiTrash2 />
                </button>
              </div>
            ))}
          </div>
          <div className="sp-location-form-actions">
            <button
              type="button"
              className="sp-btn sp-btn-outline"
              onClick={() => {
                setShowDeliveryConfigurationForm(false);
                setEditingDeliveryConfiguration(null);
                setDeliveryConfigurationForm(EMPTY_DELIVERY_CONFIGURATION);
              }}
            >
              Cancel
            </button>
            <button className="sp-btn sp-btn-primary" disabled={saving}>
              {saving
                ? "Saving..."
                : editingDeliveryConfiguration
                  ? "Update Configuration"
                  : "Save Configuration"}
            </button>
          </div>
        </form>
      )}
      {deliveryConfigurations.length === 0 ? (
        <div className="sp-empty">No delivery configurations have been added.</div>
      ) : (
        <div className="sp-table-wrap">
          <table className="sp-table">
            <thead>
              <tr>
                <th>Configuration</th>
                <th>Size</th>
                <th>Pricing Mode</th>
                <th>Price Bands</th>
                <th>Office Address Charge</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {deliveryConfigurations.map((configuration) => (
                <tr key={configuration.id}>
                  <td>{configuration.name}</td>
                  <td>{configuration.sizeLabel}</td>
                  <td>
                    {configuration.pricingMode === "distance"
                      ? "Distance"
                      : "Quantity"}
                  </td>
                  <td>
                    {configuration.bands
                      .map(
                        (band) => {
                          const range =
                            configuration.pricingMode === "distance"
                              ? `Up to ${band.maxDistanceKm ?? "any"} km`
                              : `${band.minItems}${band.maxItems === null ? "+" : `-${band.maxItems}`} items`;
                          return `${range}: ${formatCurrency(band.charge)}`;
                        },
                      )
                      .join(" · ")}
                  </td>
                  <td>
                    {configuration.pricingMode === "distance"
                      ? formatCurrency(configuration.officeAddressCharge)
                      : "—"}
                  </td>
                  <td>
                    <button
                      className="sp-icon-btn"
                      title={`Edit ${configuration.name}`}
                      onClick={() => editDeliveryConfiguration(configuration)}
                    >
                      <FiEdit2 />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderProductForm = () => (
    <div className="sp-page">
      <div className="sp-page-header">
        <div>
          <h1 className="sp-title" id="sp-product-modal-title">
            {editingProduct ? "Edit Product" : "Add Product"}
          </h1>
          <p className="sp-subtitle">
            Enter product details, inventory, and delivery pricing
          </p>
        </div>
        <div className="sp-page-header-actions">
          <button
            type="button"
            className="sp-icon-btn"
            aria-label="Close product form"
            onClick={() => {
              setShowProductForm(false);
              setEditingProduct(null);
            }}
          >
            <FiX />
          </button>
        </div>
      </div>
      <form
        id="sp-product-form"
        className="sp-form-grid sp-product-form-grid"
        onSubmit={saveProduct}
      >
        <div className="sp-form-card sp-product-details-card">
          <h3 className="sp-form-section-title">Category & Product Details</h3>
          <div className="sp-product-fields-grid">
            <div className="sp-field">
              <label>
                Category <span className="req">*</span>
              </label>
              <select
                required
                value={productForm.categoryId}
                onChange={(event) =>
                  setProductForm({
                    ...productForm,
                    categoryId: event.target.value,
                    subcategoryId: "",
                    nestedSubcategoryId: "",
                  })
                }
              >
                <option value="">Select category</option>
                {categories
                  .filter((category) => category.status === "Active")
                  .map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
              </select>
            </div>
            <div className="sp-field">
              <label>Subcategory</label>
              <select
                value={productForm.subcategoryId}
                onChange={(event) =>
                  setProductForm({
                    ...productForm,
                    subcategoryId: event.target.value,
                    nestedSubcategoryId: "",
                  })
                }
                disabled={!productForm.categoryId}
              >
                <option value="">No subcategory</option>
                {(
                  categories.find(
                    (category) =>
                      String(category.id) === String(productForm.categoryId),
                  )?.subcategories || []
                )
                  .filter(
                    (subcategory) =>
                      subcategory.status === "Active" &&
                      subcategory.parentSubcategoryId === null,
                  )
                  .map((subcategory) => (
                    <option key={subcategory.id} value={subcategory.id}>
                      {subcategory.name}
                    </option>
                  ))}
              </select>
            </div>
            <div className="sp-field">
              <label>Nested subcategory</label>
              <select
                value={productForm.nestedSubcategoryId}
                onChange={(event) =>
                  setProductForm({
                    ...productForm,
                    nestedSubcategoryId: event.target.value,
                  })
                }
                disabled={!productForm.subcategoryId}
              >
                <option value="">No nested subcategory</option>
                {(
                  categories
                    .find(
                      (category) =>
                        String(category.id) === String(productForm.categoryId),
                    )
                    ?.subcategories?.find(
                      (subcategory) =>
                        String(subcategory.id) === String(productForm.subcategoryId),
                    )?.nestedSubcategories || []
                )
                  .filter((subcategory) => subcategory.status === "Active")
                  .map((subcategory) => (
                    <option key={subcategory.id} value={subcategory.id}>
                      {subcategory.name}
                    </option>
                  ))}
              </select>
            </div>
            <div className="sp-field">
              <label>
                Product Name <span className="req">*</span>
              </label>
              <input
                required
                value={productForm.name}
                onChange={(event) =>
                  setProductForm({ ...productForm, name: event.target.value })
                }
              />
            </div>
            <div className="sp-field sp-product-field-wide">
              <label>Description</label>
              <textarea
                rows={4}
                value={productForm.description}
                onChange={(event) =>
                  setProductForm({
                    ...productForm,
                    description: event.target.value,
                  })
                }
              />
            </div>
          </div>
          <h3 className="sp-form-section-title sp-product-subsection-title">
            Product Images & Payment Scanner
          </h3>
          <div className="sp-field">
            <label htmlFor="sp-product-images">Product Images (up to 5)</label>
            <input
              id="sp-product-images"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              disabled={imageUploading || productForm.images.length >= MAX_PRODUCT_IMAGES}
              onChange={uploadProductImages}
            />
            <small className="sp-field-hint">
              {imageUploading
                ? "Uploading images..."
                : `${productForm.images.length}/${MAX_PRODUCT_IMAGES} images added. Maximum 5 MB each.`}
            </small>
          </div>
          {productForm.images.length > 0 && (
            <div className="sp-image-thumbnails">
              {productForm.images.map((image, index) => (
                <div className="sp-image-thumbnail" key={`${image}-${index}`}>
                  <img src={productImageUrl(image)} alt={`${productForm.name || "Product"} ${index + 1}`} />
                  <button
                    type="button"
                    aria-label={`Remove product image ${index + 1}`}
                    onClick={() => removeProductImage(index)}
                  >
                    <FiX />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="sp-field">
            <label htmlFor="sp-payment-scanner">Online Payment Scanner Image</label>
            <input
              id="sp-payment-scanner"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={scannerImageUploading}
              onChange={uploadPaymentScannerImage}
            />
            <small className="sp-field-hint">
              {scannerImageUploading
                ? "Uploading scanner image..."
                : "This scanner is shown when employees choose Online Payment. Maximum 5 MB."}
            </small>
          </div>
          {productForm.paymentScannerImage && (
            <div className="sp-image-thumbnails">
              <div className="sp-image-thumbnail">
                <img
                  src={productImageUrl(productForm.paymentScannerImage)}
                  alt="Online payment scanner"
                />
                <button
                  type="button"
                  aria-label="Remove payment scanner image"
                  onClick={removePaymentScannerImage}
                >
                  <FiX />
                </button>
              </div>
            </div>
          )}
          <h3 className="sp-form-section-title sp-product-subsection-title">
            Availability & Delivery
          </h3>
          <div className="sp-field">
            <label>Available at Branches</label>
            {officeLocations.filter((location) => location.status === "Active").length === 0 ? (
              <small className="sp-field-hint">
                Add an active branch in Store Branches to enable in-store collection.
              </small>
            ) : (
              <div className="sp-location-options">
                {officeLocations
                  .filter((location) => location.status === "Active")
                  .map((location) => (
                    <label className="sp-checkbox-option" key={location.id}>
                      <input
                        type="checkbox"
                        checked={productForm.locationIds.some(
                          (id) => String(id) === String(location.id),
                        )}
                        onChange={(event) =>
                          setProductForm((current) => ({
                            ...current,
                            locationIds: event.target.checked
                              ? [...current.locationIds, location.id]
                              : current.locationIds.filter(
                                  (id) => String(id) !== String(location.id),
                                ),
                          }))
                        }
                      />
                      <span>{location.name}</span>
                    </label>
                  ))}
              </div>
            )}
          </div>
          <div className="sp-field checkbox-field">
            <label>
              <input
                type="checkbox"
                checked={productForm.onlineAvailable}
                onChange={(event) =>
                  setProductForm({
                    ...productForm,
                    onlineAvailable: event.target.checked,
                  })
                }
              />
              Available for online delivery
            </label>
          </div>
          {productForm.onlineAvailable && (
            <section className="sp-product-delivery-pricing">
              <h3 className="sp-form-section-title">Delivery Pricing</h3>
              {productForm.deliveryPricingMode === "distance_quantity" && (
                <>
              <div className="sp-field">
                <label>Combined pricing</label>
                <small className="sp-field-hint">
                  Configure the charge for each distance-range and item-quantity combination.
                </small>
              </div>
              <div className="sp-field">
                <label htmlFor="sp-delivery-origin-pincode">
                  Product Origin Pincode *
                </label>
                <input
                  id="sp-delivery-origin-pincode"
                  required
                  inputMode="numeric"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  value={productForm.deliveryOriginPincode}
                  onChange={(event) =>
                    setProductForm((current) => ({
                      ...current,
                      deliveryOriginPincode: event.target.value
                        .replace(/\D/g, "")
                        .slice(0, 6),
                    }))
                  }
                />
                <small className="sp-field-hint">
                  Used only to estimate distance to the delivery pincode, not to apply a pincode-area fee.
                </small>
              </div>
              <div className="sp-product-delivery-bands">
                <div className="sp-delivery-bands-header">
                  <div>
                    <h4>Distance and quantity price matrix</h4>
                    <p>
                      Each row prices one quantity range within a distance range.
                      Start quantity tiers at 1, continue without gaps, and
                      leave the final To items field blank for Unlimited. Add
                      all quantity tiers before adding the next distance range.
                    </p>
                  </div>
                  <div className="sp-product-delivery-actions">
                    <button
                      type="button"
                      className="sp-btn sp-btn-outline"
                      data-action="add-quantity-tier"
                      disabled={(() => {
                        const lastBand =
                          productForm.deliveryBands[
                            productForm.deliveryBands.length - 1
                          ];
                        return (
                          !lastBand ||
                          !lastBand.maxDistanceKm ||
                          !Number.isInteger(Number(lastBand.minItems)) ||
                          Number(lastBand.minItems) < 1 ||
                          (lastBand.maxItems !== "" &&
                            (!Number.isInteger(Number(lastBand.maxItems)) ||
                              Number(lastBand.maxItems) <
                                Number(lastBand.minItems)))
                        );
                      })()}
                      onClick={() =>
                        setProductForm((current) => {
                          const bands = [...current.deliveryBands];
                          const lastBand = bands[bands.length - 1];
                          if (!lastBand) return current;
                          const lastMinimum = Number(lastBand.minItems);
                          const lastMaximum =
                            lastBand.maxItems === ""
                              ? lastMinimum
                              : Number(lastBand.maxItems);
                          if (
                            !Number.isInteger(lastMinimum) ||
                            lastMinimum < 1 ||
                            !Number.isInteger(lastMaximum) ||
                            lastMaximum < lastMinimum
                          ) {
                            return current;
                          }
                          const nextMinimum = lastMaximum + 1;
                          bands[bands.length - 1] = {
                            ...lastBand,
                            maxItems: String(lastMaximum),
                          };
                          bands.push({
                            ...lastBand,
                            minItems: String(nextMinimum),
                            maxItems: "",
                            charge: "",
                          });
                          return { ...current, deliveryBands: bands };
                        })
                      }
                    >
                      <FiPlus /> Add quantity tier
                    </button>
                    <button
                      type="button"
                      className="sp-btn sp-btn-outline"
                      disabled={
                        !productForm.deliveryBands[
                          productForm.deliveryBands.length - 1
                        ]?.maxDistanceKm
                      }
                      onClick={() =>
                        setProductForm((current) => {
                          const lastBand =
                            current.deliveryBands[
                              current.deliveryBands.length - 1
                            ];
                          return {
                            ...current,
                            deliveryBands: [
                              ...current.deliveryBands,
                              {
                                minItems: "1",
                                maxItems: "",
                                minDistanceKm: lastBand?.maxDistanceKm || "",
                                maxDistanceKm: "",
                                charge: "",
                              },
                            ],
                          };
                        })
                      }
                    >
                      <FiPlus /> Add distance range
                    </button>
                  </div>
                </div>
                {productForm.deliveryBands.map((band, index) => (
                  <div className="sp-product-delivery-band matrix-band-row" key={`matrix-${index}`}>
                    <div className="sp-field">
                      <label>From (km)</label>
                      <input
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        value={band.minDistanceKm}
                        onChange={(event) =>
                          setProductForm((current) => ({
                            ...current,
                            deliveryBands: current.deliveryBands.map(
                              (currentBand) =>
                                currentBand.minDistanceKm ===
                                  band.minDistanceKm &&
                                currentBand.maxDistanceKm ===
                                  band.maxDistanceKm
                                  ? { ...currentBand, minDistanceKm: event.target.value }
                                  : currentBand,
                            ),
                          }))
                        }
                      />
                    </div>
                    <div className="sp-field">
                      <label>To (km)</label>
                      <input
                        required
                        type="number"
                        min={band.minDistanceKm || 0}
                        step="0.01"
                        value={band.maxDistanceKm}
                        onChange={(event) =>
                          setProductForm((current) => ({
                            ...current,
                            deliveryBands: current.deliveryBands.map(
                              (currentBand) =>
                                currentBand.minDistanceKm ===
                                  band.minDistanceKm &&
                                currentBand.maxDistanceKm ===
                                  band.maxDistanceKm
                                  ? { ...currentBand, maxDistanceKm: event.target.value }
                                  : currentBand,
                            ),
                          }))
                        }
                      />
                    </div>
                    <div className="sp-field">
                      <label>From items</label>
                      <input
                        required
                        type="number"
                        min="1"
                        step="1"
                        value={band.minItems}
                        onChange={(event) =>
                          setProductForm((current) => ({
                            ...current,
                            deliveryBands: current.deliveryBands.map(
                              (currentBand, bandIndex) =>
                                bandIndex === index
                                  ? { ...currentBand, minItems: event.target.value }
                                  : currentBand,
                            ),
                          }))
                        }
                      />
                    </div>
                    <div className="sp-field">
                      <label>To items (blank = Unlimited)</label>
                      <input
                        type="number"
                        min={band.minItems || 1}
                        step="1"
                        placeholder={
                          !productForm.deliveryBands
                            .slice(index + 1)
                            .some(
                              (nextBand) =>
                                nextBand.minDistanceKm === band.minDistanceKm &&
                                nextBand.maxDistanceKm === band.maxDistanceKm,
                            )
                            ? "Unlimited"
                            : ""
                        }
                        value={band.maxItems}
                        onChange={(event) =>
                          setProductForm((current) => ({
                            ...current,
                            deliveryBands: current.deliveryBands.map(
                              (currentBand, bandIndex) =>
                                bandIndex === index
                                  ? { ...currentBand, maxItems: event.target.value }
                                  : currentBand,
                            ),
                          }))
                        }
                        onBlur={(event) => {
                          const maxItemsText = event.target.value;
                          const maxItems = Number(maxItemsText);
                          if (
                            event.relatedTarget?.dataset.action ===
                              "add-quantity-tier" ||
                            maxItemsText === "" ||
                            !Number.isInteger(maxItems) ||
                            maxItems < Number(band.minItems)
                          ) {
                            return;
                          }
                          setProductForm((current) => {
                            const currentBand = current.deliveryBands[index];
                            if (!currentBand) return current;
                            const hasLaterTier = current.deliveryBands
                              .slice(index + 1)
                              .some(
                                (nextBand) =>
                                  nextBand.minDistanceKm ===
                                    currentBand.minDistanceKm &&
                                  nextBand.maxDistanceKm ===
                                    currentBand.maxDistanceKm,
                              );
                            const updatedBands = current.deliveryBands.map(
                              (candidate, candidateIndex) =>
                                candidateIndex === index
                                  ? {
                                      ...candidate,
                                      maxItems: maxItemsText,
                                    }
                                  : candidate,
                            );
                            if (hasLaterTier) {
                              return {
                                ...current,
                                deliveryBands: updatedBands,
                              };
                            }
                            const lastRangeIndex =
                              updatedBands.reduce(
                                (lastIndex, candidate, candidateIndex) =>
                                  candidate.minDistanceKm ===
                                    currentBand.minDistanceKm &&
                                  candidate.maxDistanceKm ===
                                    currentBand.maxDistanceKm
                                    ? candidateIndex
                                    : lastIndex,
                                index,
                              );
                            const nextBand = {
                              ...currentBand,
                              minItems: String(maxItems + 1),
                              maxItems: "",
                              charge: "",
                            };
                            updatedBands.splice(lastRangeIndex + 1, 0, nextBand);
                            return {
                              ...current,
                              deliveryBands: updatedBands,
                            };
                          });
                        }}
                      />
                      {!productForm.deliveryBands
                        .slice(index + 1)
                        .some(
                          (nextBand) =>
                            nextBand.minDistanceKm === band.minDistanceKm &&
                            nextBand.maxDistanceKm === band.maxDistanceKm,
                        ) && (
                        <small className="sp-field-hint">
                          A finite limit creates the next tier when you leave
                          this field. Keep the final To items blank.
                        </small>
                      )}
                    </div>
                    <div className="sp-field">
                      <label>Charge (₹)</label>
                      <input
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        value={band.charge}
                        onChange={(event) =>
                          setProductForm((current) => ({
                            ...current,
                            deliveryBands: current.deliveryBands.map(
                              (currentBand, bandIndex) =>
                                bandIndex === index
                                  ? { ...currentBand, charge: event.target.value }
                                  : currentBand,
                            ),
                          }))
                        }
                      />
                    </div>
                    <button
                      type="button"
                      className="sp-icon-btn danger"
                      aria-label={`Remove price cell ${index + 1}`}
                      disabled={productForm.deliveryBands.length === 1}
                      onClick={() =>
                        setProductForm((current) => ({
                          ...current,
                          deliveryBands: current.deliveryBands.filter(
                            (_currentBand, bandIndex) => bandIndex !== index,
                          ),
                        }))
                      }
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                ))}
                <div className="sp-field">
                  <label>Charge above the last distance range (₹)</label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0 if no extra charge"
                    value={productForm.deliveryOverMaxCharge}
                    onChange={(event) =>
                      setProductForm((current) => ({
                        ...current,
                        deliveryOverMaxCharge: event.target.value,
                      }))
                    }
                  />
                </div>
              </div>
                </>
              )}
              {productForm.deliveryPricingMode === "in_out_state_quantity" && (
                <div className="sp-product-delivery-bands">
                  <div className="sp-delivery-bands-header">
                    <div>
                      <h4>In-state/out-of-state quantity rates</h4>
                      <p>
                        Set the product origin state. The entered customer state is
                        compared with it to choose in-state or out-of-state quantity
                        bands. Pincode and city are not used for pricing. Each band
                        charge applies to the order quantity in that range; enter 0
                        for free delivery.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="sp-btn sp-btn-outline"
                      onClick={() =>
                        setProductForm((current) => ({
                          ...current,
                          deliveryBands: [
                            ...current.deliveryBands,
                            {
                              deliveryCity: "",
                              deliveryState: "in_state",
                              minItems: "1",
                              maxItems: "",
                              charge: "",
                            },
                          ],
                        }))
                      }
                    >
                      <FiPlus /> Add rate
                    </button>
                  </div>
                  <div className="sp-field">
                    <label htmlFor="sp-delivery-origin-state">Origin state *</label>
                    <select
                      id="sp-delivery-origin-state"
                      required
                      value={productForm.deliveryOriginState}
                      onChange={(event) =>
                        setProductForm((current) => ({
                          ...current,
                          deliveryOriginState: event.target.value,
                        }))
                      }
                    >
                      <option value="">Select a state</option>
                      {INDIA_STATES.map((state) => (
                        <option key={state.isoCode} value={state.name}>
                          {state.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {productForm.deliveryBands.map((band, index) => (
                    <div className="sp-product-delivery-band state-zone-band-row" key={`state-zone-${index}`}>
                      <div className="sp-field">
                        <label htmlFor={`sp-delivery-zone-${index}`}>Delivery zone *</label>
                        <select
                          id={`sp-delivery-zone-${index}`}
                          required
                          value={band.deliveryState}
                          onChange={(event) =>
                            setProductForm((current) => ({
                              ...current,
                              deliveryBands: current.deliveryBands.map((currentBand, bandIndex) =>
                                bandIndex === index
                                  ? { ...currentBand, deliveryState: event.target.value }
                                  : currentBand,
                              ),
                            }))
                          }
                        >
                          <option value="in_state">In state</option>
                          <option value="out_of_state">Out of state</option>
                        </select>
                      </div>
                      <div className="sp-field">
                        <label htmlFor={`sp-state-min-items-${index}`}>From items *</label>
                        <input
                          id={`sp-state-min-items-${index}`}
                          required
                          type="number"
                          min="1"
                          step="1"
                          value={band.minItems}
                          onChange={(event) =>
                            setProductForm((current) => ({
                              ...current,
                              deliveryBands: current.deliveryBands.map((currentBand, bandIndex) =>
                                bandIndex === index
                                  ? { ...currentBand, minItems: event.target.value }
                                  : currentBand,
                              ),
                            }))
                          }
                        />
                      </div>
                      <div className="sp-field">
                        <label htmlFor={`sp-state-max-items-${index}`}>To items</label>
                        <input
                          id={`sp-state-max-items-${index}`}
                          type="number"
                          min={band.minItems || 1}
                          step="1"
                          placeholder="Unlimited"
                          value={band.maxItems}
                          onChange={(event) =>
                            setProductForm((current) => ({
                              ...current,
                              deliveryBands: current.deliveryBands.map((currentBand, bandIndex) =>
                                bandIndex === index
                                  ? { ...currentBand, maxItems: event.target.value }
                                  : currentBand,
                              ),
                            }))
                          }
                        />
                      </div>
                      <div className="sp-field">
                        <label htmlFor={`sp-state-charge-${index}`}>Charge (₹) *</label>
                        <input
                          id={`sp-state-charge-${index}`}
                          required
                          type="number"
                          min="0"
                          step="0.01"
                          value={band.charge}
                          onChange={(event) =>
                            setProductForm((current) => ({
                              ...current,
                              deliveryBands: current.deliveryBands.map((currentBand, bandIndex) =>
                                bandIndex === index
                                  ? { ...currentBand, charge: event.target.value }
                                  : currentBand,
                              ),
                            }))
                          }
                        />
                      </div>
                      {productForm.deliveryBands.filter(
                        (candidate) => candidate.deliveryState === band.deliveryState,
                      ).length > 1 && (
                        <button
                          type="button"
                          className="sp-btn sp-btn-danger sp-remove-delivery-band"
                          aria-label={`Remove ${band.deliveryState === "in_state" ? "in-state" : "out-of-state"} rate`}
                          onClick={() =>
                            setProductForm((current) => ({
                              ...current,
                              deliveryBands: current.deliveryBands.filter(
                                (_, bandIndex) => bandIndex !== index,
                              ),
                            }))
                          }
                        >
                          <FiTrash2 />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {productForm.deliveryPricingMode === "city_state_quantity" && (
                <div className="sp-product-delivery-bands">
                  <div className="sp-delivery-bands-header">
                    <div>
                      <h4>City/state and quantity rates</h4>
                      <p>
                        Rates match the entered destination city and state,
                        then apply by item quantity. Pincode is not used for
                        pricing. Configure bands for each destination; its
                        quantity bands must start at 1 and end unlimited.
                      </p>
                      {editingProduct &&
                        editingProduct.deliveryPricingMode !==
                          "city_state_quantity" && (
                          <p className="sp-field-hint">
                            Add destination rates for this product to enable
                            online checkout.
                          </p>
                        )}
                    </div>
                    <button
                      type="button"
                      className="sp-btn sp-btn-outline"
                      onClick={() =>
                        setProductForm((current) => ({
                          ...current,
                          deliveryBands: [
                            ...current.deliveryBands,
                            {
                              deliveryCity: "",
                              deliveryState: "",
                              minItems: "1",
                              maxItems: "",
                              charge: "",
                            },
                          ],
                        }))
                      }
                    >
                      <FiPlus /> Add rate
                    </button>
                  </div>
                  {productForm.deliveryBands.map((band, index) => (
                    <div
                      className="sp-product-delivery-band matrix-band-row"
                      key={`city-state-${index}`}
                    >
                      <div className="sp-field">
                        <label htmlFor={`sp-delivery-city-${index}`}>
                          Destination city *
                        </label>
                        <select
                          id={`sp-delivery-city-${index}`}
                          required
                          disabled={!band.deliveryState}
                          value={band.deliveryCity}
                          onChange={(event) =>
                            setProductForm((current) => ({
                              ...current,
                              deliveryBands: current.deliveryBands.map(
                                (currentBand, bandIndex) =>
                                  bandIndex === index
                                    ? {
                                        ...currentBand,
                                        deliveryCity: event.target.value,
                                      }
                                    : currentBand,
                              ),
                            }))
                          }
                        >
                          <option value="">Select a city</option>
                          {getIndiaCitiesForState(band.deliveryState).map((city) => (
                            <option key={city} value={city}>
                              {city}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sp-field">
                        <label htmlFor={`sp-delivery-state-${index}`}>
                          Destination state *
                        </label>
                        <select
                          id={`sp-delivery-state-${index}`}
                          required
                          value={band.deliveryState}
                          onChange={(event) =>
                            setProductForm((current) => ({
                              ...current,
                              deliveryBands: current.deliveryBands.map(
                                (currentBand, bandIndex) =>
                                  bandIndex === index
                                    ? {
                                        ...currentBand,
                                        deliveryState: event.target.value,
                                        deliveryCity: "",
                                      }
                                    : currentBand,
                              ),
                            }))
                          }
                        >
                          <option value="">Select a state</option>
                          {INDIA_STATES.map((state) => (
                            <option key={state.isoCode} value={state.name}>
                              {state.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sp-field">
                        <label htmlFor={`sp-delivery-min-items-${index}`}>
                          From items *
                        </label>
                        <input
                          id={`sp-delivery-min-items-${index}`}
                          required
                          type="number"
                          min="1"
                          step="1"
                          value={band.minItems}
                          onChange={(event) =>
                            setProductForm((current) => ({
                              ...current,
                              deliveryBands: current.deliveryBands.map(
                                (currentBand, bandIndex) =>
                                  bandIndex === index
                                    ? {
                                        ...currentBand,
                                        minItems: event.target.value,
                                      }
                                    : currentBand,
                              ),
                            }))
                          }
                        />
                      </div>
                      <div className="sp-field">
                        <label htmlFor={`sp-delivery-max-items-${index}`}>
                          To items
                        </label>
                        <input
                          id={`sp-delivery-max-items-${index}`}
                          type="number"
                          min={band.minItems || 1}
                          step="1"
                          placeholder="Unlimited"
                          value={band.maxItems}
                          onChange={(event) =>
                            setProductForm((current) => ({
                              ...current,
                              deliveryBands: current.deliveryBands.map(
                                (currentBand, bandIndex) =>
                                  bandIndex === index
                                    ? {
                                        ...currentBand,
                                        maxItems: event.target.value,
                                      }
                                    : currentBand,
                              ),
                            }))
                          }
                        />
                      </div>
                      <div className="sp-field">
                        <label htmlFor={`sp-delivery-charge-${index}`}>
                          Charge (₹) *
                        </label>
                        <input
                          id={`sp-delivery-charge-${index}`}
                          required
                          type="number"
                          min="0"
                          step="0.01"
                          value={band.charge}
                          onChange={(event) =>
                            setProductForm((current) => ({
                              ...current,
                              deliveryBands: current.deliveryBands.map(
                                (currentBand, bandIndex) =>
                                  bandIndex === index
                                    ? {
                                        ...currentBand,
                                        charge: event.target.value,
                                      }
                                    : currentBand,
                              ),
                            }))
                          }
                        />
                      </div>
                      <button
                        type="button"
                        className="sp-icon-btn danger"
                        aria-label={`Remove destination rate ${index + 1}`}
                        disabled={productForm.deliveryBands.length === 1}
                        onClick={() =>
                          setProductForm((current) => ({
                            ...current,
                            deliveryBands: current.deliveryBands.filter(
                              (_currentBand, bandIndex) => bandIndex !== index,
                            ),
                          }))
                        }
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {productForm.deliveryPricingMode === "quantity_tiers_legacy" && (
                <div className="sp-product-delivery-bands">
                  <div className="sp-delivery-bands-header">
                    <div>
                      <h4>Quantity charges</h4>
                      <p>Bands start at 1, continue without gaps, and end with no quantity limit.</p>
                    </div>
                    <button
                      type="button"
                      className="sp-btn sp-btn-outline"
                      onClick={() =>
                        setProductForm((current) => {
                          const bands = [...current.deliveryBands];
                          const lastBand = bands[bands.length - 1];
                          if (lastBand && lastBand.maxItems === "") {
                            const nextMinimum =
                              Number(lastBand.minItems) +
                              (lastBand.maxItems === ""
                                ? 1
                                : Number(lastBand.maxItems) -
                                  Number(lastBand.minItems) +
                                  1);
                            bands[bands.length - 1] = {
                              ...lastBand,
                              maxItems: String(nextMinimum - 1),
                            };
                            bands.push({
                              minItems: String(nextMinimum),
                              maxItems: "",
                              maxDistanceKm: "",
                              charge: "",
                            });
                          }
                          return { ...current, deliveryBands: bands };
                        })
                      }
                    >
                      <FiPlus /> Add band
                    </button>
                  </div>
                  {productForm.deliveryBands.map((band, index) => (
                    <div className="sp-product-delivery-band" key={`quantity-${index}`}>
                      <div className="sp-field">
                        <label>From items</label>
                        <input
                          required
                          type="number"
                          min="1"
                          step="1"
                          value={band.minItems}
                          onChange={(event) =>
                            setProductForm((current) => ({
                              ...current,
                              deliveryBands: current.deliveryBands.map(
                                (currentBand, bandIndex) =>
                                  bandIndex === index
                                    ? { ...currentBand, minItems: event.target.value }
                                    : currentBand,
                              ),
                            }))
                          }
                        />
                      </div>
                      <div className="sp-field">
                        <label>To items</label>
                        <input
                          type="number"
                          min={band.minItems || 1}
                          step="1"
                          placeholder={index === productForm.deliveryBands.length - 1 ? "Unlimited" : ""}
                          value={band.maxItems}
                          disabled={index === productForm.deliveryBands.length - 1}
                          onChange={(event) =>
                            setProductForm((current) => ({
                              ...current,
                              deliveryBands: current.deliveryBands.map(
                                (currentBand, bandIndex) =>
                                  bandIndex === index
                                    ? { ...currentBand, maxItems: event.target.value }
                                    : currentBand,
                              ),
                            }))
                          }
                        />
                      </div>
                      <div className="sp-field">
                        <label>Charge (₹)</label>
                        <input
                          required
                          type="number"
                          min="0"
                          step="0.01"
                          value={band.charge}
                          onChange={(event) =>
                            setProductForm((current) => ({
                              ...current,
                              deliveryBands: current.deliveryBands.map(
                                (currentBand, bandIndex) =>
                                  bandIndex === index
                                    ? { ...currentBand, charge: event.target.value }
                                    : currentBand,
                              ),
                            }))
                          }
                        />
                      </div>
                      <button
                        type="button"
                        className="sp-icon-btn danger"
                        aria-label={`Remove quantity band ${index + 1}`}
                        disabled={productForm.deliveryBands.length === 1}
                        onClick={() =>
                          setProductForm((current) => ({
                            ...current,
                            deliveryBands: current.deliveryBands.filter(
                              (_currentBand, bandIndex) => bandIndex !== index,
                            ),
                          }))
                        }
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {productForm.deliveryPricingMode === "distance" && (
                <>
                  <div className="sp-product-delivery-bands">
                    <div className="sp-delivery-bands-header">
                      <div>
                        <h4>Distance charges</h4>
                        <p>Ranges start at 0 km and continue without gaps or overlaps.</p>
                      </div>
                      <button
                        type="button"
                        className="sp-btn sp-btn-outline"
                        onClick={() =>
                          setProductForm((current) => ({
                            ...current,
                            deliveryBands: [
                              ...current.deliveryBands,
                              {
                                minItems: "",
                                maxItems: "",
                                minDistanceKm:
                                  current.deliveryBands[
                                    current.deliveryBands.length - 1
                                  ]?.maxDistanceKm || "",
                                maxDistanceKm: "",
                                charge: "",
                              },
                            ],
                          }))
                        }
                      >
                        <FiPlus /> Add band
                      </button>
                    </div>
                    {productForm.deliveryBands.map((band, index) => (
                      <div className="sp-product-delivery-band distance-band-row" key={`distance-${index}`}>
                        <div className="sp-field">
                          <label>From (km)</label>
                          <input
                            required
                            type="number"
                            min="0"
                            step="0.01"
                            value={band.minDistanceKm}
                            onChange={(event) =>
                              setProductForm((current) => ({
                                ...current,
                                deliveryBands: current.deliveryBands.map(
                                  (currentBand, bandIndex) =>
                                    bandIndex === index
                                      ? { ...currentBand, minDistanceKm: event.target.value }
                                      : currentBand,
                                ),
                              }))
                            }
                          />
                        </div>
                        <div className="sp-field">
                          <label>To (km)</label>
                          <input
                            required
                            type="number"
                            min={band.minDistanceKm || 0}
                            step="0.01"
                            value={band.maxDistanceKm}
                            onChange={(event) =>
                              setProductForm((current) => ({
                                ...current,
                                deliveryBands: current.deliveryBands.map(
                                  (currentBand, bandIndex) =>
                                    bandIndex === index
                                      ? { ...currentBand, maxDistanceKm: event.target.value }
                                      : currentBand,
                                ),
                              }))
                            }
                          />
                        </div>
                        <div className="sp-field">
                          <label>Charge (₹)</label>
                          <input
                            required
                            type="number"
                            min="0"
                            step="0.01"
                            value={band.charge}
                            onChange={(event) =>
                              setProductForm((current) => ({
                                ...current,
                                deliveryBands: current.deliveryBands.map(
                                  (currentBand, bandIndex) =>
                                    bandIndex === index
                                      ? { ...currentBand, charge: event.target.value }
                                      : currentBand,
                                ),
                              }))
                            }
                          />
                        </div>
                        <button
                          type="button"
                          className="sp-icon-btn danger"
                          aria-label={`Remove distance band ${index + 1}`}
                          disabled={productForm.deliveryBands.length === 1}
                          onClick={() =>
                            setProductForm((current) => ({
                              ...current,
                              deliveryBands: current.deliveryBands.filter(
                                (_currentBand, bandIndex) => bandIndex !== index,
                              ),
                            }))
                          }
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="sp-field">
                      <label>Above last distance band (₹)</label>
                      <input
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        value={productForm.deliveryOverMaxCharge}
                        onChange={(event) =>
                          setProductForm((current) => ({
                            ...current,
                            deliveryOverMaxCharge: event.target.value,
                          }))
                        }
                      />
                  </div>
                </>
              )}
            </section>
          )}
          <div className="sp-field checkbox-field">
            <label>
              <input
                type="checkbox"
                checked={productForm.status === "Active"}
                onChange={(event) =>
                  setProductForm({
                    ...productForm,
                    status: event.target.checked ? "Active" : "Inactive",
                  })
                }
              />
              Active
            </label>
          </div>
        </div>
        <div className="sp-product-side-column">
          <div className="sp-form-card sp-product-pricing-card">
            <h3 className="sp-form-section-title">Pricing & Inventory</h3>
            <div className="sp-field">
              <label>
                Regular Price (₹) <span className="req">*</span>
              </label>
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={productForm.price}
                onChange={(event) =>
                  setProductForm({ ...productForm, price: event.target.value })
                }
              />
            </div>
            <div className="sp-field checkbox-field">
              <label>
                <input
                  type="checkbox"
                  checked={productForm.gstApplicable}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      gstApplicable: event.target.checked,
                    })
                  }
                />
                GST applicable
              </label>
            </div>
            {productForm.gstApplicable && (
              <div className="sp-field">
                <label>GST percentage (%) *</label>
                <input
                  required
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={productForm.gstPercentage}
                  onChange={(event) =>
                    setProductForm({
                      ...productForm,
                      gstPercentage: event.target.value,
                    })
                  }
                />
              </div>
            )}
            <div className="sp-field">
              <label>Fixed Offer Price (₹)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={productForm.offerPrice}
                onChange={(event) => {
                  const offerPrice = event.target.value;
                  setProductForm({
                    ...productForm,
                    offerPrice,
                    offerPercentage: offerPrice ? "" : productForm.offerPercentage,
                  });
                }}
              />
            </div>
            <div className="sp-field">
              <label>Percentage Offer (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={productForm.offerPercentage}
                onChange={(event) => {
                  const offerPercentage = event.target.value;
                  setProductForm({
                    ...productForm,
                    offerPercentage,
                    offerPrice: offerPercentage ? "" : productForm.offerPrice,
                  });
                }}
              />
              <small>Enter either a fixed offer price or a percentage.</small>
            </div>
            <div className="sp-field">
              <label>
                Stock Quantity <span className="req">*</span>
              </label>
              <input
                required
                type="number"
                min="0"
                step="1"
                value={productForm.stock}
                onChange={(event) =>
                  setProductForm({ ...productForm, stock: event.target.value })
                }
              />
            </div>
          </div>
          <div className="sp-form-card sp-preview-form-card">
            <h3 className="sp-form-section-title">Shopping Preview</h3>
            <p className="sp-preview-caption">
              Preview each uploaded image as it will appear on the product card.
            </p>
            <div className="sp-product-card sp-product-preview">
              <div className="sp-product-img">
                {productForm.images[previewImageIndex] ? (
                  <img
                    src={productImageUrl(productForm.images[previewImageIndex])}
                    alt={productForm.name || "Product preview"}
                  />
                ) : (
                  <span>{productForm.name.trim().charAt(0) || "P"}</span>
                )}
              </div>
              <div className="sp-product-info">
                <h4>{productForm.name.trim() || "Product name"}</h4>
                {(productForm.subcategoryId || productForm.nestedSubcategoryId) && (
                  <p className="sp-product-subcategory">
                    {categories
                      .find(
                        (category) =>
                          String(category.id) === String(productForm.categoryId),
                      )
                      ?.subcategories?.find(
                        (subcategory) =>
                          String(subcategory.id) ===
                          String(productForm.subcategoryId),
                      )?.name}
                    {productForm.nestedSubcategoryId &&
                      ` / ${
                        categories
                          .find(
                            (category) =>
                              String(category.id) ===
                              String(productForm.categoryId),
                          )
                          ?.subcategories?.find(
                            (subcategory) =>
                              String(subcategory.id) ===
                              String(productForm.subcategoryId),
                          )
                          ?.nestedSubcategories?.find(
                            (nestedSubcategory) =>
                              String(nestedSubcategory.id) ===
                              String(productForm.nestedSubcategoryId),
                          )?.name || ""
                      }`}
                  </p>
                )}
                <p className="sp-product-stock">
                  {productForm.stock || "0"} in stock
                </p>
                <p className="sp-product-availability">
                  {productForm.onlineAvailable && (
                    <span>
                      Online delivery
                      {" · City/state + quantity rates"}
                    </span>
                  )}
                  {productForm.locationIds.length > 0 && (
                    <span>
                      {officeLocations
                        .filter((location) =>
                          productForm.locationIds.some(
                            (id) => String(id) === String(location.id),
                          ),
                        )
                        .map((location) => location.name)
                        .join(", ")}
                    </span>
                  )}
                </p>
                <div className="sp-price-row">
                  <span className="sp-offer">
                    {formatCurrency(getEffectivePrice(productForm))}
                  </span>
                  {(productForm.offerPrice || productForm.offerPercentage) &&
                    productForm.price && (
                      <span className="sp-original">
                        {formatCurrency(productForm.price)}
                      </span>
                    )}
                </div>
                <button
                  type="button"
                  className="sp-btn sp-btn-primary sp-btn-sm"
                  disabled={!productForm.name.trim()}
                >
                  Add to Cart
                </button>
              </div>
            </div>
            {productForm.images.length > 0 && (
              <div className="sp-preview-gallery" aria-label="Product image previews">
                {productForm.images.map((image, index) => (
                  <button
                    type="button"
                    className={`sp-preview-thumbnail ${previewImageIndex === index ? "active" : ""}`}
                    key={`${image}-${index}`}
                    aria-label={`Preview image ${index + 1} of ${productForm.images.length}`}
                    aria-pressed={previewImageIndex === index}
                    onClick={() => setPreviewImageIndex(index)}
                  >
                    <img
                      src={productImageUrl(image)}
                      alt=""
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="sp-product-form-actions">
          <button
            type="button"
            className="sp-btn sp-btn-outline"
            disabled={saving}
            onClick={() => {
              setShowProductForm(false);
              setEditingProduct(null);
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="sp-btn sp-btn-primary"
            disabled={saving || imageUploading || scannerImageUploading}
          >
            {scannerImageUploading
              ? "Uploading scanner..."
              : imageUploading
                ? "Uploading images..."
                : saving
                  ? "Saving..."
                  : "Save Product"}
          </button>
        </div>
      </form>
    </div>
  );

  const renderProducts = () => (
    <div className="sp-page">
      <div className="sp-page-header">
        <div>
          <h1 className="sp-title">Products</h1>
          {storeTabs}
        </div>
        <button className="sp-btn sp-btn-primary" onClick={openNewProduct}>
          <FiPlus /> Add Product
        </button>
      </div>
      <div className="sp-search-bar">
        <FiSearch className="sp-search-icon" />
        <input
          placeholder="Search products..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </div>
      <div className="sp-table-wrap">
        <table className="sp-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Subcategory</th>
              <th>Price</th>
              <th>Offer</th>
              <th>Stock</th>
              <th>Availability</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((product) => (
              <tr key={product.id}>
                <td data-label="Product">
                  {product.name}
                </td>
                <td data-label="Category">{product.category}</td>
                <td data-label="Subcategory">
                  {product.subcategory
                    ? `${product.subcategory}${
                        product.nestedSubcategory
                          ? ` / ${product.nestedSubcategory}`
                          : ""
                      }`
                    : "—"}
                </td>
                <td data-label="Price">{formatCurrency(product.price)}</td>
                <td data-label="Offer">
                  {product.offerPercentage !== null &&
                  product.offerPercentage !== undefined
                    ? `${Number(product.offerPercentage)}% (${formatCurrency(getEffectivePrice(product))})`
                    : product.offerPrice !== null &&
                        product.offerPrice !== undefined
                      ? formatCurrency(product.offerPrice)
                      : "—"}
                </td>
                <td data-label="Stock">{product.stock}</td>
                <td data-label="Availability">
                  {product.onlineAvailable ? "Online" : ""}
                  {product.onlineAvailable && product.deliveryPricingMode && (
                    <small className="sp-availability-branches">
                      {product.deliveryPricingMode === "city_state_quantity" &&
                      product.deliveryBands?.length
                        ? "City/state + quantity rates"
                            : product.deliveryPricingMode === "in_out_state_quantity" &&
                                product.deliveryBands?.length
                              ? "In-state/out-of-state + quantity rates"
                        : "Delivery pricing needs setup"}
                    </small>
                  )}
                  {product.locations?.length > 0 && (
                    <small className="sp-availability-branches">
                      {product.locations.map((location) => location.name).join(", ")}
                    </small>
                  )}
                  {!product.onlineAvailable && !product.locations?.length && "—"}
                </td>
                <td data-label="Status">
                  <StatusBadge status={product.status} />
                </td>
                <td data-label="Actions">
                  <div className="sp-actions">
                    <button
                      className="sp-icon-btn"
                      title="Edit product"
                      onClick={() => openEditProduct(product)}
                    >
                      <FiEdit2 />
                    </button>
                    <button
                      className="sp-icon-btn danger"
                      title="Delete product"
                      onClick={() => deleteProduct(product)}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderStore = () => (
    <div className="sp-page employee-store">
      <div className="sp-hero">
        <div className="sp-hero-content">
          <h2>Everything you need for a better workday</h2>
          <p>Quality products for our team</p>
          {storeTabs}
        </div>
      </div>
      <div className="sp-search-bar">
        <FiSearch className="sp-search-icon" />
        <input
          placeholder="Search products..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </div>
      <div className="sp-category-chips">
        {[
          { id: "All", name: "All Products" },
          ...categories
            .filter((category) => category.status === "Active")
            .map((category) => ({ id: category.id, name: category.name })),
        ].map((category) => (
          <button
            key={category.id}
            className={`sp-chip ${
              String(selectedCategory) === String(category.id) ? "active" : ""
            }`}
            onClick={() => setSelectedCategory(String(category.id))}
          >
            {category.name}
          </button>
        ))}
      </div>
      <div className="sp-section-header">
        <h3>Products</h3>
        <button className="sp-link" onClick={() => setSelectedCategory("All")}>
          View All
        </button>
      </div>
      {filteredProducts.length === 0 ? (
        <div className="sp-empty">No products match your search.</div>
      ) : (
        <div className="sp-product-grid">
          {filteredProducts.map((product) => (
            <div key={product.id} className="sp-product-card">
              <div className="sp-product-img">
                {product.image ? (
                  <img src={productImageUrl(product.image)} alt={product.name} />
                ) : (
                  <span>{product.name.charAt(0)}</span>
                )}
              </div>
              <div className="sp-product-info">
                <h4>{product.name}</h4>
                {product.subcategory && (
                  <p className="sp-product-subcategory">
                    {product.subcategory}
                    {product.nestedSubcategory
                      ? ` / ${product.nestedSubcategory}`
                      : ""}
                  </p>
                )}
                <p className="sp-product-stock">{product.stock} in stock</p>
                <p className="sp-product-availability">
                  {product.onlineAvailable && <span>Online delivery</span>}
                  {product.locations?.length > 0 && (
                    <span>
                      {product.locations.map((location) => location.name).join(", ")}
                    </span>
                  )}
                </p>
                <div className="sp-price-row">
                  <span className="sp-offer">
                    {formatCurrency(getEffectivePrice(product))}
                  </span>
                  {(product.offerPrice !== null &&
                    product.offerPrice !== undefined) ||
                  (product.offerPercentage !== null &&
                    product.offerPercentage !== undefined) ? (
                      <span className="sp-original">
                        {formatCurrency(product.price)}
                      </span>
                    ) : null}
                </div>
                <div className="sp-qty-add">
                  <div className="sp-qty-control">
                    <button
                      aria-label={`Decrease ${product.name} quantity`}
                      onClick={() => updateQty(product.id, -1)}
                    >
                      -
                    </button>
                    <span>
                      {cart.find((item) => item.id === product.id)?.qty || 0}
                    </span>
                    <button
                      aria-label={`Increase ${product.name} quantity`}
                      disabled={Number(product.stock) <= 0}
                      onClick={() => addToCart(product)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="sp-btn sp-btn-primary sp-btn-sm"
                    disabled={Number(product.stock) <= 0}
                    onClick={() => addToCart(product)}
                  >
                    {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderCart = () => (
    <div className="sp-page">
      <div className="sp-page-header">
        <div>
          <h1 className="sp-title">
            {checkoutStep === 1
              ? `Your Cart (${cart.length} products)`
              : checkoutStep === 2
                ? "Delivery & Payment"
                : "Review Request"}
          </h1>
          <p className="sp-subtitle">
            {checkoutStep === 1
              ? "Review your items before checking out"
              : "Complete your purchase request"}
          </p>
        </div>
        <div className="sp-page-header-actions">
          {checkoutStep === 1 && cart.length > 0 && (
            <button
              className="sp-btn sp-btn-ghost danger"
              onClick={() => setCart([])}
            >
              Clear Cart
            </button>
          )}
          {storeTabs}
        </div>
      </div>

      <div className="sp-checkout-steps">
        <div className={`step ${checkoutStep >= 1 ? "active" : ""}`}>
          <span>1</span> Cart
        </div>
        <div className={`step ${checkoutStep >= 2 ? "active" : ""}`}>
          <span>2</span> Delivery & Payment
        </div>
        <div className={`step ${checkoutStep >= 3 ? "active" : ""}`}>
          <span>3</span> Review & Submit
        </div>
      </div>
      {checkoutStep === 1 && (
        <>
          {cart.length === 0 ? (
            <div className="sp-empty">Your cart is empty</div>
          ) : (
            <div className="sp-table-wrap">
              <table className="sp-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Total</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item) => (
                    <tr key={item.id}>
                      <td data-label="Product">{item.name}</td>
                      <td data-label="Price">
                        {formatCurrency(getEffectivePrice(item))}
                  
                      </td>
                      <td data-label="Quantity">
                        <div className="sp-qty-control">
                          <button onClick={() => updateQty(item.id, -1)}>
                            -
                          </button>
                          <span>{item.qty}</span>
                          <button onClick={() => updateQty(item.id, 1)}>
                            +
                          </button>
                        </div>
                      </td>
                      <td data-label="Total">
                        {formatCurrency(
                          getEffectivePrice(item) * item.qty,
                        )}
                      </td>
                      <td>
                        <button
                          className="sp-icon-btn danger"
                          aria-label={`Remove ${item.name}`}
                          onClick={() =>
                            setCart((current) =>
                              current.filter((entry) => entry.id !== item.id),
                            )
                          }
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="sp-cart-footer">
            {renderCheckoutTotals()}
            <div className="sp-cart-actions">
              <button
                className="sp-btn sp-btn-outline"
                onClick={() => setActiveView("store")}
              >
                ← Back to Store
              </button>
              <button
                className="sp-btn sp-btn-primary"
                disabled={!cart.length}
                onClick={() => setCheckoutStep(2)}
              >
                Continue
              </button>
            </div>
          </div>
        </>
      )}
      {checkoutStep === 2 && (
        <div className="sp-checkout-grid">
          <div className="sp-form-card">
            <h3>Delivery Option</h3>
            {[
              ...(onlineCheckoutAvailable
                ? ["Office Address", "New Address"]
                : []),
              ...(collectCheckoutAvailable ? ["Collect at Store"] : []),
            ].map((option) => (
                <label className="sp-radio-card" key={option}>
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryOption === option}
                    onChange={() => setDeliveryOption(option)}
                  />
                  <div>
                    <strong>{option}</strong>
                    <p>
                      {option === "Collect at Store"
                        ? "Pick up from the office store"
                        : "Deliver your purchase request"}
                    </p>
                  </div>
                </label>
              ))}
            {!onlineCheckoutAvailable && !collectCheckoutAvailable && (
              <p className="sp-field-hint">
                The products in this cart do not share an available delivery or collection option.
              </p>
            )}
            {deliveryOption === "New Address" && (
              <>
                <div className="sp-field">
                  <label htmlFor="sp-delivery-address">Delivery Address *</label>
                  <textarea
                    id="sp-delivery-address"
                    rows={3}
                    value={deliveryAddress}
                    onChange={(event) => setDeliveryAddress(event.target.value)}
                    required
                  />
                </div>
                <div className="sp-field">
                  <label htmlFor="sp-delivery-state">State *</label>
                  <select
                    id="sp-delivery-state"
                    value={deliveryState}
                    onChange={(event) => {
                      setDeliveryState(event.target.value);
                      setDeliveryCity("");
                    }}
                    required
                  >
                    <option value="">Select a state</option>
                    {INDIA_STATES.map((state) => (
                      <option key={state.isoCode} value={state.name}>
                        {state.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sp-field">
                  <label htmlFor="sp-delivery-city">City *</label>
                  <select
                    id="sp-delivery-city"
                    value={deliveryCity}
                    disabled={!deliveryState}
                    onChange={(event) => setDeliveryCity(event.target.value)}
                    required
                  >
                    <option value="">Select a city</option>
                    {getIndiaCitiesForState(deliveryState).map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sp-field">
                  <label htmlFor="sp-delivery-pincode">Pincode *</label>
                  <input
                    id="sp-delivery-pincode"
                    inputMode="numeric"
                    maxLength={6}
                    pattern="[0-9]{6}"
                    value={deliveryPincode}
                    onChange={(event) =>
                      setDeliveryPincode(event.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    required
                  />
                  <small className="sp-field-hint">
                    The pincode is collected for the delivery address only;
                    delivery pricing uses the configured destination state
                    and, where applicable, city and quantity.
                  </small>
                </div>
              </>
            )}
            {deliveryOption === "Collect at Store" && (
              <div className="sp-field">
                <label>Collection Branch *</label>
                <select
                  required
                  value={selectedLocationId}
                  onChange={(event) => setSelectedLocationId(event.target.value)}
                >
                  <option value="">Select a branch</option>
                  {availableCheckoutLocations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.name}
                    </option>
                  ))}
                </select>
                {availableCheckoutLocations.find(
                  (location) =>
                    String(location.id) === String(selectedLocationId),
                )?.address && (
                  <small className="sp-field-hint">
                    {
                      availableCheckoutLocations.find(
                        (location) =>
                          String(location.id) === String(selectedLocationId),
                      ).address
                    }
                  </small>
                )}
              </div>
            )}
          </div>
          <div className="sp-form-card">
            <h3>Payment Mode</h3>
            {["Salary Deduction", "Pay at Store", "Online Payment"].map(
              (mode) => (
                <label className="sp-radio-card" key={mode}>
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMode === mode}
                    onChange={() => changePaymentMode(mode)}
                  />
                  <div>
                    <strong>{mode}</strong>
                    <p>
                      {mode === "Salary Deduction"
                        ? "Deduct the approved amount from salary"
                        : mode === "Pay at Store"
                          ? "Pay at the store on collection"
                          : "Online payment"}
                    </p>
                  </div>
                </label>
              ),
            )}
            {paymentMode === "Online Payment" && (
              <div className="sp-field">
                <h4>Scan to pay</h4>
                {paymentScanners.map((scanner) => (
                  <div className="sp-payment-scanner" key={scanner.image}>
                    <p>{scanner.products.join(", ")}</p>
                    <img
                      src={productImageUrl(scanner.image)}
                      alt={`Payment scanner for ${scanner.products.join(", ")}`}
                    />
                  </div>
                ))}
                {productsMissingPaymentScanner.length > 0 && (
                  <small className="sp-field-hint" role="alert">
                    Online payment is not set up for:{" "}
                    {productsMissingPaymentScanner.map((item) => item.name).join(", ")}.
                    Ask the store admin to add the scanner image.
                  </small>
                )}
                <label htmlFor="sp-payment-screenshot">
                  Payment Screenshot *
                </label>
                <input
                  id="sp-payment-screenshot"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={selectPaymentScreenshot}
                />
                <small className="sp-field-hint">
                  Complete the payment, then attach its screenshot (maximum 5 MB).
                </small>
                {paymentScreenshotPreviewUrl && (
                  <div className="sp-payment-screenshot-preview">
                    <img
                      src={paymentScreenshotPreviewUrl}
                      alt="Payment screenshot preview"
                    />
                    <button
                      type="button"
                      aria-label="Remove payment screenshot"
                      onClick={() => {
                        setPaymentScreenshotFile(null);
                        setPaymentScreenshotPreviewUrl("");
                      }}
                    >
                      <FiX />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="sp-cart-footer full">
            {renderCheckoutTotals()}
            <div className="sp-cart-actions">
              <button
                className="sp-btn sp-btn-outline"
                onClick={() => {
                  setCheckoutStep(1);
                  setPaymentScreenshotFile(null);
                  setPaymentScreenshotPreviewUrl("");
                }}
              >
                ← Back
              </button>
              <button
                className="sp-btn sp-btn-primary"
                disabled={
                  !cart.length ||
                  cartDeliveryCharge === null ||
                  (deliveryOption === "Collect at Store" &&
                    !selectedLocationId) ||
                  (deliveryOption !== "Collect at Store" &&
                    !onlineCheckoutAvailable) ||
                  (deliveryOption === "New Address" &&
                    (!deliveryAddress.trim() ||
                      !deliveryCity.trim() ||
                      !deliveryState.trim() ||
                      !/^\d{6}$/.test(deliveryPincode.trim())))
                }
                onClick={() => setCheckoutStep(3)}
              >
                Review Request
              </button>
            </div>
            {cartDeliveryCharge === null && (
                <small className="sp-field-hint" role="status">
                  A matching city/state quantity rate must be configured
                  before you can submit: {cartDeliveryChargeMessage}
                </small>
              )}
          </div>
        </div>
      )}
      {checkoutStep === 3 && (
        <div className="sp-form-card">
          <h3>Review & Submit</h3>
          <p>
            Submit a request using {paymentMode}, delivery: {deliveryOption}
            {deliveryOption === "Collect at Store"
              ? ` at ${availableCheckoutLocations.find(
                  (location) =>
                    String(location.id) === String(selectedLocationId),
                )?.name || "the selected branch"}`
              : deliveryOption === "Office Address"
                ? " (Office Address delivery is free)"
                : " (delivery uses a fixed charge per product)"}.
          </p>
          {deliveryOption === "New Address" && (
            <p>
              Delivery address: {deliveryAddress}, {deliveryCity}, {deliveryState} {deliveryPincode}
            </p>
          )}
          {paymentMode === "Online Payment" && (
            <p>Payment screenshot attached: {paymentScreenshotFile?.name}</p>
          )}
          {renderCheckoutTotals()}
          <div className="sp-cart-actions" style={{ marginTop: 24 }}>
            <button
              className="sp-btn sp-btn-outline"
              onClick={() => setCheckoutStep(2)}
            >
              ← Back
            </button>
            <button
              className="sp-btn sp-btn-primary"
              disabled={saving}
              onClick={submitRequest}
            >
              {saving ? "Submitting..." : "Submit Purchase Request"}
            </button>
          </div>
          {paymentMode === "Online Payment" &&
            productsMissingPaymentScanner.length > 0 && (
              <small className="sp-field-hint" role="alert">
                Online payment cannot be submitted because a product is
                missing its payment scanner image.
              </small>
            )}
          {paymentMode === "Online Payment" &&
            productsMissingPaymentScanner.length === 0 &&
            !paymentScreenshotFile && (
              <small className="sp-field-hint" role="status">
                Complete the payment and attach its screenshot before
                submitting.
              </small>
            )}
          {deliveryOption !== "Collect at Store" &&
            cartDeliveryCharge === null && (
              <small className="sp-field-hint" role="status">
                Delivery charge: {cartDeliveryChargeMessage}. Submit will be
                available once a valid charge is calculated.
              </small>
            )}
        </div>
      )}
    </div>
  );

  const renderRequests = () => {
    const visibleRequests = requests.filter(
      (request) =>
        requestFilter === "All" || request.status === requestFilter,
    );
    const statuses = ["All", "Pending", "Approved", "Rejected", "Processed"];
    return (
      <div className="sp-page">
        <div className="sp-page-header">
          <div>
            <h1 className="sp-title">
              {isAdmin ? "Purchase Requests" : "My Purchase Requests"}
            </h1>
            <p className="sp-subtitle">Review request status and details</p>
            {storeTabs}
          </div>
          <button className="sp-btn sp-btn-outline" onClick={loadData}>
            <FiFilter /> Refresh
          </button>
        </div>
        <div className="sp-tabs">
          {statuses.map((status) => (
            <button
              key={status}
              className={`sp-tab ${requestFilter === status ? "active" : ""}`}
              onClick={() => setRequestFilter(status)}
            >
              {status}
              {status === "All"
                ? ` (${requests.length})`
                : ` (${requests.filter((request) => request.status === status).length})`}
            </button>
          ))}
        </div>
        {visibleRequests.length === 0 ? (
          <div className="sp-empty">No purchase requests found.</div>
        ) : (
          <div className="sp-table-wrap">
            <table className="sp-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  {isAdmin && <th>Employee</th>}
                  <th>Items</th>
                  <th>Total</th>
                  <th>Delivery</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {visibleRequests.map((request) => (
                  <tr key={request.id}>
                    <td data-label="Request ID">{request.code}</td>
                    {isAdmin && (
                      <td data-label="Employee">{request.employeeId}</td>
                    )}
                    <td data-label="Items">{request.items}</td>
                    <td data-label="Total">
                      {formatCurrency(request.total)}
                    </td>
                    <td data-label="Delivery">
                      {request.delivery}
                      {request.locationName ? ` — ${request.locationName}` : ""}
                    </td>
                    <td data-label="Payment">{request.payment}</td>
                    <td data-label="Status">
                      <StatusBadge status={request.status} />
                    </td>
                    <td>
                      <button
                        className="sp-btn sp-btn-sm sp-btn-outline"
                        onClick={() => openRequest(request)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {selectedRequest && (
          <div
            className="sp-drawer-backdrop"
            onClick={closeRequest}
          >
            <div
              className="sp-drawer"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="sp-drawer-header">
                <h3>Request {selectedRequest.code}</h3>
                <button onClick={closeRequest}>
                  <FiX />
                </button>
              </div>
              <div className="sp-drawer-body">
                {selectedRequest.paymentScreenshot && (
                  <div className="sp-payment-proof">
                    <label>Payment Screenshot</label>
                    {selectedPaymentScreenshotUrl ? (
                      <a
                        href={selectedPaymentScreenshotUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <img
                          className="sp-payment-proof-image"
                          src={selectedPaymentScreenshotUrl}
                          alt={`Payment screenshot for request ${selectedRequest.code}`}
                        />
                      </a>
                    ) : (
                      <p>Loading payment screenshot...</p>
                    )}
                  </div>
                )}
                <div className="sp-detail-grid">
                  <div>
                    <label>Employee</label>
                    <p>{selectedRequest.employeeId}</p>
                  </div>
                  <div>
                    <label>Status</label>
                    <p>
                      <StatusBadge status={selectedRequest.status} />
                    </p>
                  </div>
                  <div>
                    <label>Delivery</label>
                    <p>{selectedRequest.delivery}</p>
                  </div>
                  {selectedRequest.locationName && (
                    <div>
                      <label>Collection Branch</label>
                      <p>{selectedRequest.locationName}</p>
                    </div>
                  )}
                  {selectedRequest.deliveryProvider && (
                    <div>
                      <label>Delivery Provider</label>
                      <p>{selectedRequest.deliveryProvider}</p>
                    </div>
                  )}
                  {selectedRequest.deliveryTrackingReference && (
                    <div>
                      <label>Tracking / Reference</label>
                      <p>{selectedRequest.deliveryTrackingReference}</p>
                    </div>
                  )}
                  {selectedRequest.deliveryTrackingUrl && (
                    <div>
                      <label>Tracking Link</label>
                      <p>
                        <a
                          href={selectedRequest.deliveryTrackingUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Track delivery
                        </a>
                      </p>
                    </div>
                  )}
                  {selectedRequest.deliveryEstimateDays && (
                    <div>
                      <label>Estimated Delivery</label>
                      <p>
                        Within {selectedRequest.deliveryEstimateDays}{" "}
                        {Number(selectedRequest.deliveryEstimateDays) === 1
                          ? "day"
                          : "days"}
                      </p>
                    </div>
                  )}
                  {selectedRequest.deliveryNote && (
                    <div>
                      <label>Delivery Note</label>
                      <p>{selectedRequest.deliveryNote}</p>
                    </div>
                  )}
                  {selectedRequest.processedAt && (
                    <div>
                      <label>Dispatched At</label>
                      <p>{new Date(selectedRequest.processedAt).toLocaleString()}</p>
                    </div>
                  )}
                  {selectedRequest.deliveredAt && (
                    <div>
                      <label>Delivered At</label>
                      <p>{new Date(selectedRequest.deliveredAt).toLocaleString()}</p>
                    </div>
                  )}
                  {selectedRequest.address && (
                    <div>
                      <label>Address</label>
                      <p>{selectedRequest.address}</p>
                    </div>
                  )}
                  {selectedRequest.city && (
                    <div>
                      <label>City</label>
                      <p>{selectedRequest.city}</p>
                    </div>
                  )}
                  {selectedRequest.state && (
                    <div>
                      <label>State</label>
                      <p>{selectedRequest.state}</p>
                    </div>
                  )}
                  {selectedRequest.pincode && (
                    <div>
                      <label>Pincode</label>
                      <p>{selectedRequest.pincode}</p>
                    </div>
                  )}
                  <div>
                    <label>Payment Mode</label>
                    <p>{selectedRequest.payment}</p>
                  </div>
                  <div>
                    <label>Payment Status</label>
                    <p>
                      <StatusBadge status={selectedRequest.paymentStatus} />
                    </p>
                  </div>
                  <div>
                    <label>Total Amount</label>
                    <p className="sp-amount">
                      {formatCurrency(selectedRequest.total)}
                    </p>
                  </div>
                  <div>
                    <label>GST</label>
                    <p>{formatCurrency(selectedRequest.gstAmount)}</p>
                  </div>
                  <div>
                    <label>Delivery Charge</label>
                    <p>{formatCurrency(selectedRequest.deliveryCharge)}</p>
                  </div>
                  {selectedRequest.remarks && (
                    <div>
                      <label>Admin Remarks</label>
                      <p>{selectedRequest.remarks}</p>
                    </div>
                  )}
                </div>
                {isAdmin &&
                  selectedRequest.status === "Approved" &&
                  selectedRequest.delivery !== "Collect at Store" && (
                    <section className="sp-delivery-editor">
                      <h4>Delivery and dispatch details</h4>
                      <p>
                        Add the shipment information before marking this order as
                        processed.
                      </p>
                      <div className="sp-delivery-editor-grid">
                        <div className="sp-field">
                          <label htmlFor="store-request-delivery-provider">
                            Delivery Provider *
                          </label>
                          <input
                            id="store-request-delivery-provider"
                            required
                            maxLength={150}
                            value={requestDeliveryProvider}
                            onChange={(event) =>
                              setRequestDeliveryProvider(event.target.value)
                            }
                            placeholder="Courier or in-house delivery"
                          />
                        </div>
                        <div className="sp-field">
                          <label htmlFor="store-request-delivery-estimate">
                            Estimated Delivery (days) *
                          </label>
                          <input
                            id="store-request-delivery-estimate"
                            type="number"
                            min="1"
                            max="365"
                            step="1"
                            required
                            value={requestDeliveryEstimateDays}
                            onChange={(event) =>
                              setRequestDeliveryEstimateDays(event.target.value)
                            }
                          />
                        </div>
                        <div className="sp-field">
                          <label htmlFor="store-request-delivery-reference">
                            Tracking / Reference
                          </label>
                          <input
                            id="store-request-delivery-reference"
                            maxLength={150}
                            value={requestDeliveryTrackingReference}
                            onChange={(event) =>
                              setRequestDeliveryTrackingReference(
                                event.target.value,
                              )
                            }
                          />
                        </div>
                        <div className="sp-field">
                          <label htmlFor="store-request-delivery-url">
                            Tracking URL
                          </label>
                          <input
                            id="store-request-delivery-url"
                            type="url"
                            maxLength={500}
                            value={requestDeliveryTrackingUrl}
                            onChange={(event) =>
                              setRequestDeliveryTrackingUrl(event.target.value)
                            }
                            placeholder="https://..."
                          />
                        </div>
                        <div className="sp-field sp-delivery-note-field">
                          <label htmlFor="store-request-delivery-note">
                            Delivery Note
                          </label>
                          <textarea
                            id="store-request-delivery-note"
                            rows={3}
                            maxLength={2000}
                            value={requestDeliveryNote}
                            onChange={(event) =>
                              setRequestDeliveryNote(event.target.value)
                            }
                            placeholder="Add any useful delivery instructions or updates"
                          />
                        </div>
                      </div>
                    </section>
                  )}
                {isAdmin && selectedRequest.status === "Pending" && (
                  <div className="sp-field" style={{ marginTop: 16 }}>
                    <label>Admin Remarks</label>
                    <textarea
                      rows={3}
                      value={requestRemarks}
                      onChange={(event) =>
                        setRequestRemarks(event.target.value)
                      }
                    />
                  </div>
                )}
                <h4 style={{ marginTop: 24 }}>Requested Items</h4>
                <div className="sp-table-wrap" style={{ marginTop: 12 }}>
                  <table className="sp-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Total</th>
                        <th>GST</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(selectedRequest.items || []).map((item) => (
                        <tr key={item.id}>
                          <td>{item.name}</td>
                          <td>{item.quantity}</td>
                          <td>{formatCurrency(item.price)}</td>
                          <td>{formatCurrency(item.total)}</td>
                          <td>{formatCurrency(item.gstAmount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {isAdmin && (
                  <div className="sp-drawer-actions">
                    {selectedRequest.status === "Pending" && (
                      <>
                        <button
                          className="sp-btn sp-btn-danger"
                          onClick={() => updateRequestStatus("Rejected")}
                        >
                          Reject
                        </button>
                        <button
                          className="sp-btn sp-btn-success"
                          onClick={() => updateRequestStatus("Approved")}
                        >
                          Approve
                        </button>
                      </>
                    )}
                    {selectedRequest.status === "Approved" && (
                      <button
                        className="sp-btn sp-btn-primary"
                        onClick={() => updateRequestStatus("Processed")}
                      >
                        {selectedRequest.delivery === "Collect at Store"
                          ? "Mark as Processed"
                          : "Process / Dispatch Order"}
                      </button>
                    )}
                    {selectedRequest.status === "Processed" &&
                      selectedRequest.delivery !== "Collect at Store" && (
                        <button
                          className="sp-btn sp-btn-success"
                          onClick={() => updateRequestStatus("Delivered")}
                        >
                          Mark as Delivered
                        </button>
                      )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const adminTabs = [
    { id: "categories", label: "Categories" },
    { id: "products", label: "Products" },
    { id: "locations", label: "Store Branches" },
    { id: "orders", label: "Orders / Requests" },
  ];
  const employeeTabs = [
    { id: "store", label: "Store" },
    { id: "cart", label: "Cart" },
    { id: "my-requests", label: "My Requests" },
  ];
  const tabs = isAdmin ? adminTabs : employeeTabs;
  const storeTabs = (
    <nav className="sp-view-tabs" aria-label="StorePro sections">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={`sp-view-tab ${activeView === tab.id ? "active" : ""}`}
          aria-current={activeView === tab.id ? "page" : undefined}
          onClick={() => {
            setActiveView(tab.id);
            setShowProductForm(false);
            setCheckoutStep(1);
          }}
        >
          {tab.label}
          {tab.id === "cart" && cart.length > 0 && (
            <span className="sp-cart-badge">
              {cart.reduce((sum, item) => sum + item.qty, 0)}
            </span>
          )}
        </button>
      ))}
    </nav>
  );

  if (!hydrated || loading)
    return (
      <div className="sp-root">
        <div className="sp-page">
          <div className="sp-empty">Loading StorePro...</div>
        </div>
      </div>
    );
  if (!user)
    return (
      <div className="sp-root">
        <div className="sp-page">
          <div className="sp-empty">Sign in to use StorePro.</div>
        </div>
      </div>
    );

  return (
    <div className="sp-root">
      <Modal
        id="storepro-error-modal"
        title="Error"
        isVisible={Boolean(errorMessage)}
        onClose={closeErrorMessage}
        buttons={[{ label: "OK", onClick: closeErrorMessage }]}
      >
        <p
          style={{
            textAlign: "center",
            fontSize: "16px",
            padding: "10px 0",
            color: "#b91c1c",
          }}
          role="alert"
        >
          {errorMessage}
        </p>
      </Modal>
      <Modal
        isVisible={Boolean(successMessage)}
        onClose={closeSuccessMessage}
        buttons={[{ label: "OK", onClick: closeSuccessMessage }]}
      >
        <p
          style={{
            textAlign: "center",
            fontSize: "16px",
            padding: "10px 0",
            color: "#111827",
          }}
          role="status"
        >
          {successMessage}
        </p>
      </Modal>
      {activeView === "categories"
        ? renderCategories()
        : activeView === "products"
          ? renderProducts()
          : activeView === "locations"
            ? renderLocations()
            : activeView === "orders" || activeView === "my-requests"
              ? renderRequests()
              : activeView === "cart"
                ? renderCart()
                : renderStore()}

      {showProductForm && (
        <div
          className="sp-drawer-backdrop sp-product-modal-backdrop"
          onClick={() => {
            setShowProductForm(false);
            setEditingProduct(null);
          }}
        >
          <div
            className="sp-product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sp-product-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            {renderProductForm()}
          </div>
        </div>
      )}

      {/* ===== Category Modal (Centered) ===== */}
      {showCategoryForm && (
        <div
          className="sp-drawer-backdrop sp-category-modal-backdrop"
          onClick={() => setShowCategoryForm(false)}
        >
          <form
            className="sp-drawer sp-category-form"
            onClick={(event) => event.stopPropagation()}
            onSubmit={saveCategory}
          >
            <div className="sp-drawer-header">
              <h3>{editingCategory ? "Edit Category" : "Add Category"}</h3>
              <button
                type="button"
                onClick={() => setShowCategoryForm(false)}
              >
                <FiX />
              </button>
            </div>
            <div className="sp-drawer-body">
              <div className="sp-field">
                <label>Category Name *</label>
                <input
                  required
                  value={categoryForm.name}
                  onChange={(event) =>
                    setCategoryForm({
                      ...categoryForm,
                      name: event.target.value,
                    })
                  }
                />
              </div>

                <div className="sp-field sp-subcategory-editor">
                  <label>Subcategories</label>
                  {categoryForm.subcategories.map((subcategory, index) => (
                    <div
                      className="sp-subcategory-entry"
                      key={subcategory.id || `new-${index}`}
                    >
                      <div className="sp-subcategory-row">
                        <input
                          value={subcategory.name}
                          maxLength={150}
                          placeholder={`Subcategory ${index + 1}`}
                          onChange={(event) =>
                            setCategoryForm((current) => ({
                              ...current,
                              subcategories: current.subcategories.map(
                                (entry, entryIndex) =>
                                  entryIndex === index
                                    ? { ...entry, name: event.target.value }
                                    : entry,
                              ),
                            }))
                          }
                        />
                        <button
                          type="button"
                          className="sp-icon-btn danger"
                          aria-label={`Remove subcategory ${index + 1}`}
                          onClick={() =>
                            setCategoryForm((current) => ({
                              ...current,
                              subcategories: current.subcategories.filter(
                                (_, entryIndex) => entryIndex !== index,
                              ),
                            }))
                          }
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                      <div className="sp-nested-subcategory-editor">
                        {(subcategory.nestedSubcategories || []).map(
                          (nestedSubcategory, nestedIndex) => (
                            <div
                              className="sp-subcategory-row"
                              key={
                                nestedSubcategory.id ||
                                `new-${index}-${nestedIndex}`
                              }
                            >
                              <input
                                value={nestedSubcategory.name}
                                maxLength={150}
                                placeholder={`Nested subcategory ${nestedIndex + 1}`}
                                onChange={(event) =>
                                  setCategoryForm((current) => ({
                                    ...current,
                                    subcategories: current.subcategories.map(
                                      (entry, entryIndex) =>
                                        entryIndex === index
                                          ? {
                                              ...entry,
                                              nestedSubcategories:
                                                entry.nestedSubcategories.map(
                                                  (nestedEntry, childIndex) =>
                                                    childIndex === nestedIndex
                                                      ? {
                                                          ...nestedEntry,
                                                          name: event.target.value,
                                                        }
                                                      : nestedEntry,
                                                ),
                                            }
                                          : entry,
                                    ),
                                  }))
                                }
                              />
                              <button
                                type="button"
                                className="sp-icon-btn danger"
                                aria-label={`Remove nested subcategory ${nestedIndex + 1}`}
                                onClick={() =>
                                  setCategoryForm((current) => ({
                                    ...current,
                                    subcategories: current.subcategories.map(
                                      (entry, entryIndex) =>
                                        entryIndex === index
                                          ? {
                                              ...entry,
                                              nestedSubcategories:
                                                entry.nestedSubcategories.filter(
                                                  (_, childIndex) =>
                                                    childIndex !== nestedIndex,
                                                ),
                                            }
                                          : entry,
                                    ),
                                  }))
                                }
                              >
                                <FiTrash2 />
                              </button>
                            </div>
                          ),
                        )}
                        <button
                          type="button"
                          className="sp-btn sp-btn-outline sp-add-subcategory"
                          onClick={() =>
                            setCategoryForm((current) => ({
                              ...current,
                              subcategories: current.subcategories.map(
                                (entry, entryIndex) =>
                                  entryIndex === index
                                    ? {
                                        ...entry,
                                        nestedSubcategories: [
                                          ...(entry.nestedSubcategories || []),
                                          { name: "" },
                                        ],
                                      }
                                    : entry,
                              ),
                            }))
                          }
                        >
                          <FiPlus /> Add nested subcategory
                        </button>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="sp-btn sp-btn-outline sp-add-subcategory"
                    onClick={() =>
                      setCategoryForm({
                        ...categoryForm,
                        subcategories: [
                          ...categoryForm.subcategories,
                          { name: "", nestedSubcategories: [] },
                        ],
                      })
                    }
                  >
                    <FiPlus /> Add Subcategory
                  </button>
                </div>

                <div className="sp-field">
                  <label>Icon</label>
                  <div className="sp-icon-options">
                    {ICON_OPTIONS.map((option) => {
                      const Icon = option.Icon;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          className={`sp-icon-option ${
                            categoryForm.icon === option.value ? "selected" : ""
                          }`}
                          onClick={() =>
                            setCategoryForm({
                              ...categoryForm,
                              icon: option.value,
                            })
                          }
                          title={option.label}
                          aria-label={option.label}
                          aria-pressed={categoryForm.icon === option.value}
                        >
                          <span
                            className="sp-icon-option-mark"
                            style={{
                              color: option.color,
                              backgroundColor: option.backgroundColor,
                            }}
                          >
                            <Icon size={20} strokeWidth={2} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <input
                    maxLength={50}
                    value={categoryForm.icon}
                    onChange={(event) =>
                      setCategoryForm({
                        ...categoryForm,
                        icon: event.target.value,
                      })
                    }
                    placeholder="Or enter a custom emoji or icon label..."
                    style={{ marginTop: 10 }}
                  />
                  <small className="sp-hint">
                    Choose an icon above or enter a custom emoji or label.
                  </small>
                </div>

              <div className="sp-field">
                <label>Description</label>
                <textarea
                  rows={3}
                  value={categoryForm.description}
                  onChange={(event) =>
                    setCategoryForm({
                      ...categoryForm,
                      description: event.target.value,
                    })
                  }
                />
              </div>
              <div className="sp-field">
                <label>Status</label>
                <select
                  value={categoryForm.status}
                  onChange={(event) =>
                    setCategoryForm({
                      ...categoryForm,
                      status: event.target.value,
                    })
                  }
                >
                  <option>Active</option>
                  <option>Inactive                  </option>
                </select>
              </div>
              <div className="sp-drawer-actions">
                <button
                  type="button"
                  className="sp-btn sp-btn-outline"
                  onClick={() => setShowCategoryForm(false)}
                >
                  Cancel
                </button>
                <button className="sp-btn sp-btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Category"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
      {showCategoryOfferForm && categoryOfferCategory && (
        <div
          className="sp-drawer-backdrop"
          onClick={() => setShowCategoryOfferForm(false)}
        >
          <form
            className="sp-drawer sp-category-form"
            onClick={(event) => event.stopPropagation()}
            onSubmit={applyCategoryPercentageOffer}
          >
            <div className="sp-drawer-header">
              <h3>Category Percentage Offer</h3>
              <button
                type="button"
                aria-label="Close category offer"
                onClick={() => setShowCategoryOfferForm(false)}
              >
                <FiX />
              </button>
            </div>
            <div className="sp-drawer-body">
              <p>
                Apply a percentage discount to products in{" "}
                <strong>{categoryOfferCategory.name}</strong>.
              </p>
              <div className="sp-field">
                <label>Discount Percentage (%)</label>
                <input
                  required
                  type="number"
                  min="0.01"
                  max="100"
                  step="0.01"
                  value={categoryOfferForm.percentage}
                  onChange={(event) =>
                    setCategoryOfferForm({
                      ...categoryOfferForm,
                      percentage: event.target.value,
                    })
                  }
                />
              </div>
              <fieldset className="sp-offer-policy">
                <legend>Products to update</legend>
                <label>
                  <input
                    type="radio"
                    name="category-offer-policy"
                    value="only_without_offer"
                    checked={categoryOfferForm.policy === "only_without_offer"}
                    onChange={(event) =>
                      setCategoryOfferForm({
                        ...categoryOfferForm,
                        policy: event.target.value,
                      })
                    }
                  />
                  Only products without an existing offer
                </label>
                <label>
                  <input
                    type="radio"
                    name="category-offer-policy"
                    value="replace_all"
                    checked={categoryOfferForm.policy === "replace_all"}
                    onChange={(event) =>
                      setCategoryOfferForm({
                        ...categoryOfferForm,
                        policy: event.target.value,
                      })
                    }
                  />
                  Replace all existing offers in this category
                </label>
              </fieldset>
              <div className="sp-drawer-actions">
                <button
                  type="button"
                  className="sp-btn sp-btn-outline"
                  onClick={() => setShowCategoryOfferForm(false)}
                >
                  Cancel
                </button>
                <button className="sp-btn sp-btn-primary" disabled={saving}>
                  {saving ? "Applying..." : "Apply Offer"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}