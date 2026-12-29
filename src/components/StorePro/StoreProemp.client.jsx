// "use client";

// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import { FiSearch, FiShoppingCart, FiTrash2, FiX } from "react-icons/fi";
// import { useAuth } from "../../context/AuthProvider.client";
// import "./StorePro.css";
// import "./StoreProemp.css";

// const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "";
// const API_KEY = process.env.NEXT_PUBLIC_API_KEY || "";

// const imageUrl = (imagePath) => {
//   if (!imagePath) return "";
//   if (/^https?:\/\//i.test(imagePath)) return imagePath;
//   return `${BACKEND_URL.replace(/\/$/, "")}/${String(imagePath).replace(/^\/+/, "")}`;
// };

// export default function StoreProEmp() {
//   const { user, hydrated } = useAuth();
//   const employeeId =
//     user?.employeeId ??
//     user?.employee_id ??
//     user?.id ??
//     user?.raw?.employee_id ??
//     null;
//   const [view, setView] = useState("shop");
//   const [categories, setCategories] = useState([]);
//   const [products, setProducts] = useState([]);
//   const [locations, setLocations] = useState([]);
//   const [requests, setRequests] = useState([]);
//   const [cart, setCart] = useState([]);
//   const [selectedCategory, setSelectedCategory] = useState("All");
//   const [search, setSearch] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");
//   const [message, setMessage] = useState("");
//   const [step, setStep] = useState(1);
//   const [delivery, setDelivery] = useState("Office Address");
//   const [address, setAddress] = useState("");
//   const [distance, setDistance] = useState("");
//   const [locationId, setLocationId] = useState("");
//   const [payment, setPayment] = useState("Salary Deduction");
//   const [requestDetails, setRequestDetails] = useState(null);
//   const [selectedProduct, setSelectedProduct] = useState(null);
//   const [selectedImageIndex, setSelectedImageIndex] = useState(0);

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
//       const response = await fetch(
//         `${BACKEND_URL.replace(/\/$/, "")}/api/store${path}`,
//         {
//           ...options,
//           credentials: "include",
//           headers: {
//             ...headers,
//             ...(options.body ? { "Content-Type": "application/json" } : {}),
//             ...options.headers,
//           },
//         },
//       );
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
//       setError("Your employee ID is not available. Please sign in again.");
//       return;
//     }
//     setLoading(true);
//     setError("");
//     try {
//       const [categoryData, productData, requestData, locationData] =
//         await Promise.all([
//           api("/categories"),
//           api("/products"),
//           api("/requests"),
//           api("/locations"),
//         ]);
//       setCategories(categoryData || []);
//       setProducts(productData || []);
//       setRequests(requestData || []);
//       setLocations(locationData || []);
//     } catch (loadError) {
//       console.error("Failed to load StorePro employee data:", loadError);
//       setError(loadError.message || "Failed to load the store");
//     } finally {
//       setLoading(false);
//     }
//   }, [api, employeeId, hydrated, user]);

//   useEffect(() => {
//     loadData();
//   }, [loadData]);

//   useEffect(() => {
//     if (!selectedProduct) return undefined;
//     const closeOnEscape = (event) => {
//       if (event.key === "Escape") setSelectedProduct(null);
//     };
//     window.addEventListener("keydown", closeOnEscape);
//     return () => window.removeEventListener("keydown", closeOnEscape);
//   }, [selectedProduct]);

//   const currency = (amount) =>
//     new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//       maximumFractionDigits: 2,
//     }).format(Number(amount) || 0);

//   const effectivePrice = (product) => {
//     const price = Number(product.price) || 0;
//     if (product.offerPrice !== null && product.offerPrice !== undefined) {
//       return Number(product.offerPrice);
//     }
//     if (product.offerPercentage !== null && product.offerPercentage !== undefined) {
//       return (
//         Math.round(
//           ((price * (100 - Number(product.offerPercentage))) / 100 +
//             Number.EPSILON) *
//             100,
//         ) / 100
//       );
//     }
//     return price;
//   };

//   const visibleProducts = useMemo(() => {
//     const query = search.trim().toLowerCase();
//     return products.filter((product) => {
//       const searchable = !query || product.name?.toLowerCase().includes(query);
//       const categoryMatches =
//         selectedCategory === "All" ||
//         String(product.categoryId) === String(selectedCategory);
//       const canBuy =
//         Boolean(product.onlineAvailable) || (product.locations || []).length > 0;
//       return searchable && categoryMatches && canBuy;
//     });
//   }, [products, search, selectedCategory]);

//   const subtotal = cart.reduce(
//     (total, item) => total + effectivePrice(item) * item.qty,
//     0,
//   );
//   const gstTotal = cart.reduce((total, item) => {
//     if (!item.gstApplicable || !item.gstPercentage) return total;
//     return (
//       total +
//       Math.round(
//         (effectivePrice(item) *
//           item.qty *
//           Number(item.gstPercentage) /
//           100 +
//           Number.EPSILON) *
//           100,
//       ) /
//         100
//     );
//   }, 0);
//   const onlineAvailable =
//     cart.length > 0 && cart.every((item) => Boolean(item.onlineAvailable));
//   const commonLocationIds = useMemo(
//     () =>
//       cart.length
//         ? cart
//             .map((item) => (item.locationIds || []).map(String))
//             .reduce((common, current) =>
//               common.filter((id) => current.includes(id)),
//             )
//         : [],
//     [cart],
//   );
//   const eligibleLocations = useMemo(
//     () =>
//       locations.filter(
//         (location) =>
//           location.status === "Active" &&
//           commonLocationIds.includes(String(location.id)),
//       ),
//     [commonLocationIds, locations],
//   );
//   const deliveryCharge =
//     delivery !== "Collect at Store" && distance !== ""
//       ? Math.round(
//           (cart.reduce(
//             (total, item) =>
//               total +
//               Number(item.deliveryRatePerItemKm || 0) *
//                 item.qty *
//                 Number(distance),
//             0,
//           ) +
//             Number.EPSILON) *
//             100,
//         ) / 100
//       : 0;
//   const total = subtotal + gstTotal + deliveryCharge;

//   useEffect(() => {
//     const choices = [
//       ...(onlineAvailable ? ["Office Address", "New Address"] : []),
//       ...(eligibleLocations.length ? ["Collect at Store"] : []),
//     ];
//     if (!choices.includes(delivery)) {
//       setDelivery(choices[0] || "Collect at Store");
//       setLocationId("");
//     }
//   }, [delivery, eligibleLocations.length, onlineAvailable]);

//   useEffect(() => {
//     if (
//       delivery === "Collect at Store" &&
//       !eligibleLocations.some((location) => String(location.id) === String(locationId))
//     ) {
//       setLocationId(eligibleLocations[0]?.id || "");
//     }
//   }, [delivery, eligibleLocations, locationId]);

//   const addToCart = (product) => {
//     setError("");
//     const current = cart.find((item) => item.id === product.id);
//     const quantity = (current?.qty || 0) + 1;
//     if (quantity > Number(product.stock)) {
//       setError(`Only ${product.stock} ${product.name} available in stock`);
//       return;
//     }
//     setCart((items) =>
//       current
//         ? items.map((item) =>
//             item.id === product.id ? { ...item, qty: quantity } : item,
//           )
//         : [...items, { ...product, qty: 1 }],
//     );
//   };

//   const changeQuantity = (productId, change) => {
//     const current = cart.find((item) => item.id === productId);
//     if (!current) return;
//     const quantity = Math.max(0, current.qty + change);
//     if (quantity > Number(current.stock)) {
//       setError(`Only ${current.stock} ${current.name} available in stock`);
//       return;
//     }
//     setCart((items) =>
//       items
//         .map((item) =>
//           item.id === productId ? { ...item, qty: quantity } : item,
//         )
//         .filter((item) => item.qty > 0),
//     );
//   };

//   const submitRequest = async () => {
//     setSaving(true);
//     setError("");
//     try {
//       await api("/requests", {
//         method: "POST",
//         body: JSON.stringify({
//           items: cart.map((item) => ({
//             productId: item.id,
//             quantity: item.qty,
//           })),
//           delivery,
//           address: address.trim() || null,
//           payment,
//           locationId: delivery === "Collect at Store" ? Number(locationId) : null,
//           deliveryDistanceKm:
//             delivery === "Collect at Store" ? null : Number(distance),
//         }),
//       });
//       setCart([]);
//       setStep(1);
//       setDistance("");
//       setLocationId("");
//       setView("requests");
//       await loadData();
//       setMessage("Purchase request submitted");
//     } catch (submitError) {
//       console.error("Failed to submit StorePro purchase request:", submitError);
//       setError(submitError.message || "Could not submit purchase request");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const openRequest = async (request) => {
//     try {
//       setRequestDetails(await api(`/requests/${request.id}`));
//     } catch (detailError) {
//       setError(detailError.message || "Could not load request details");
//     }
//   };

//   const totals = (
//     <div className="sp-cost-breakdown">
//       <div><span>Products</span><strong>{currency(subtotal)}</strong></div>
//       <div><span>GST</span><strong>{currency(gstTotal)}</strong></div>
//       <div>
//         <span>
//           Delivery
//           {delivery !== "Collect at Store" && !distance
//             ? " (enter distance at checkout)"
//             : ""}
//         </span>
//         <strong>{currency(deliveryCharge)}</strong>
//       </div>
//       <div className="sp-cost-total"><span>Total</span><strong>{currency(total)}</strong></div>
//     </div>
//   );

//   const shop = (
//     <div className="sp-page employee-store">
//       <div className="sp-hero">
//         <div className="sp-hero-content">
//           <h2>Everything you need for a better workday</h2>
//           <p>Quality products for our team</p>
//         </div>
//         <button
//           className="sp-btn sp-btn-outline sp-store-cart-link"
//           onClick={() => { setStep(1); setView("cart"); }}
//         >
//           <span className="sp-store-cart-title"><FiShoppingCart /> View Cart</span>
//           <span>{cart.reduce((count, item) => count + item.qty, 0)} items · {currency(subtotal)}</span>
//         </button>
//       </div>
//       <div className="sp-search-bar">
//         <FiSearch className="sp-search-icon" />
//         <input
//           aria-label="Search products"
//           placeholder="Search products..."
//           value={search}
//           onChange={(event) => setSearch(event.target.value)}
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
//             className={`sp-chip ${String(selectedCategory) === String(category.id) ? "active" : ""}`}
//             onClick={() => setSelectedCategory(String(category.id))}
//           >
//             {category.name}
//           </button>
//         ))}
//       </div>
//       <div className="sp-section-header">
//         <h3>Products</h3><span>{visibleProducts.length} available</span>
//       </div>
//       {visibleProducts.length === 0 ? (
//         <div className="sp-empty">
//           {search || selectedCategory !== "All"
//             ? "No products match your search."
//             : "No products are currently available to shop."}
//         </div>
//       ) : (
//         <div className="sp-product-grid">
//           {visibleProducts.map((product) => {
//             const quantity = cart.find((item) => item.id === product.id)?.qty || 0;
//             const hasOffer =
//               (product.offerPrice !== null && product.offerPrice !== undefined) ||
//               (product.offerPercentage !== null &&
//                 product.offerPercentage !== undefined);
//             const productImage = product.image || product.images?.[0];
//             return (
//               <article className="sp-product-card" key={product.id}>
//                 <button
//                   type="button"
//                   className="sp-product-img sp-product-img-button"
//                   aria-label={`View images for ${product.name}`}
//                   onClick={() => {
//                     setSelectedImageIndex(0);
//                     setSelectedProduct(product);
//                   }}
//                 >
//                   {productImage
//                     ? <img src={imageUrl(productImage)} alt={product.name} />
//                     : <span>{product.name?.charAt(0) || "P"}</span>}
//                 </button>
//                 <div className="sp-product-info">
//                   <h4>
//                     <button
//                       type="button"
//                       className="sp-product-title-button"
//                       onClick={() => {
//                         setSelectedImageIndex(0);
//                         setSelectedProduct(product);
//                       }}
//                     >
//                       {product.name}
//                     </button>
//                   </h4>
//                   {product.subcategory && (
//                     <p className="sp-product-subcategory">
//                       {product.subcategory}
//                       {product.nestedSubcategory ? ` / ${product.nestedSubcategory}` : ""}
//                     </p>
//                   )}
//                   <p className="sp-product-stock">{product.stock} in stock</p>
//                   <p className="sp-product-availability">
//                     {product.onlineAvailable && <span>Online delivery</span>}
//                     {(product.locations || []).map((location) =>
//                       <span key={location.id}>{location.name}</span>,
//                     )}
//                   </p>
//                   <div className="sp-price-row">
//                     <span className="sp-offer">{currency(effectivePrice(product))}</span>
//                     {hasOffer && <span className="sp-original">{currency(product.price)}</span>}
//                   </div>
//                   <div className="sp-qty-add">
//                     <div className="sp-qty-control">
//                       <button
//                         aria-label={`Decrease ${product.name} quantity`}
//                         disabled={!quantity}
//                         onClick={() => changeQuantity(product.id, -1)}
//                       >−</button>
//                       <span>{quantity}</span>
//                       <button
//                         aria-label={`Increase ${product.name} quantity`}
//                         disabled={quantity >= Number(product.stock)}
//                         onClick={() => addToCart(product)}
//                       >+</button>
//                     </div>
//                     <button
//                       className="sp-btn sp-btn-primary sp-btn-sm"
//                       disabled={Number(product.stock) <= 0}
//                       onClick={() => addToCart(product)}
//                     >
//                       {Number(product.stock) > 0 ? "Add to Cart" : "Out of Stock"}
//                     </button>
//                   </div>
//                 </div>
//               </article>
//             );
//           })}
//         </div>
//       )}
//       {selectedProduct && (() => {
//         const images = Array.isArray(selectedProduct.images)
//           ? selectedProduct.images.filter(Boolean)
//           : [];
//         if (!images.length && selectedProduct.image) {
//           images.push(selectedProduct.image);
//         }
//         const activeImage = images[selectedImageIndex] || images[0];
//         return (
//           <div
//             className="sp-product-gallery-backdrop"
//             onClick={() => setSelectedProduct(null)}
//           >
//             <section
//               className="sp-product-gallery"
//               role="dialog"
//               aria-modal="true"
//               aria-label={`${selectedProduct.name} product images`}
//               onClick={(event) => event.stopPropagation()}
//             >
//               <div className="sp-drawer-header">
//                 <h3>{selectedProduct.name}</h3>
//                 <button
//                   type="button"
//                   aria-label="Close product images"
//                   onClick={() => setSelectedProduct(null)}
//                 >
//                   <FiX />
//                 </button>
//               </div>
//               <div className="sp-product-gallery-content">
//                 <div className="sp-product-gallery-preview">
//                   {activeImage
//                     ? <img src={imageUrl(activeImage)} alt={`${selectedProduct.name} image ${selectedImageIndex + 1}`} />
//                     : <span>{selectedProduct.name?.charAt(0) || "P"}</span>}
//                 </div>
//                 {images.length > 0 ? (
//                   <div className="sp-product-gallery-thumbnails" aria-label="All product images">
//                     {images.map((image, index) => (
//                       <button
//                         key={`${image}-${index}`}
//                         type="button"
//                         className={index === selectedImageIndex ? "active" : ""}
//                         aria-label={`Show image ${index + 1} of ${images.length}`}
//                         aria-pressed={index === selectedImageIndex}
//                         onClick={() => setSelectedImageIndex(index)}
//                       >
//                         <img src={imageUrl(image)} alt="" />
//                       </button>
//                     ))}
//                   </div>
//                 ) : (
//                   <p className="sp-product-gallery-empty">No product images available.</p>
//                 )}
//                 <p className="sp-product-gallery-price">{currency(effectivePrice(selectedProduct))}</p>
//               </div>
//             </section>
//           </div>
//         );
//       })()}
//     </div>
//   );

//   const cartPage = (
//     <div className="sp-page">
//       <div className="sp-checkout-steps">
//         <div className={`step ${step >= 1 ? "active" : ""}`}><span>1</span> Cart</div>
//         <div className={`step ${step >= 2 ? "active" : ""}`}><span>2</span> Delivery & Payment</div>
//         <div className={`step ${step >= 3 ? "active" : ""}`}><span>3</span> Review & Submit</div>
//       </div>
//       {step === 1 && (
//         <>
//           <div className="sp-page-header">
//             <h1 className="sp-title">Your Cart ({cart.reduce((count, item) => count + item.qty, 0)} items)</h1>
//             {cart.length > 0 && (
//               <button className="sp-btn sp-btn-ghost danger" onClick={() => setCart([])}>Clear Cart</button>
//             )}
//           </div>
//           {cart.length === 0 ? (
//             <div className="sp-empty">
//               <p>Your cart is empty.</p>
//               <button className="sp-btn sp-btn-primary" onClick={() => setView("shop")}>Browse Products</button>
//             </div>
//           ) : (
//             <>
//               <div className="sp-table-wrap">
//                 <table className="sp-table">
//                   <thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Total</th><th /></tr></thead>
//                   <tbody>
//                     {cart.map((item) => (
//                       <tr key={item.id}>
//                         <td data-label="Product">{item.name}</td>
//                         <td data-label="Price">{currency(effectivePrice(item))}</td>
//                         <td data-label="Quantity">
//                           <div className="sp-qty-control">
//                             <button aria-label={`Decrease ${item.name} quantity`} onClick={() => changeQuantity(item.id, -1)}>−</button>
//                             <span>{item.qty}</span>
//                             <button aria-label={`Increase ${item.name} quantity`} disabled={item.qty >= Number(item.stock)} onClick={() => changeQuantity(item.id, 1)}>+</button>
//                           </div>
//                         </td>
//                         <td data-label="Total">{currency(effectivePrice(item) * item.qty)}</td>
//                         <td>
//                           <button className="sp-icon-btn danger" aria-label={`Remove ${item.name}`} onClick={() => setCart((items) => items.filter((entry) => entry.id !== item.id))}>
//                             <FiTrash2 />
//                           </button>
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//               <div className="sp-cart-footer">
//                 {totals}
//                 <div className="sp-cart-actions">
//                   <button className="sp-btn sp-btn-outline" onClick={() => setView("shop")}>Continue Shopping</button>
//                   <button className="sp-btn sp-btn-primary" onClick={() => setStep(2)}>Continue to Checkout</button>
//                 </div>
//               </div>
//             </>
//           )}
//         </>
//       )}
//       {step === 2 && (
//         <div className="sp-checkout-grid">
//           <div className="sp-form-card">
//             <h3>Delivery Option</h3>
//             {[
//               ...(onlineAvailable ? ["Office Address", "New Address"] : []),
//               ...(eligibleLocations.length ? ["Collect at Store"] : []),
//             ].map((option) => (
//               <label className="sp-radio-card" key={option}>
//                 <input type="radio" name="employee-delivery" checked={delivery === option} onChange={() => setDelivery(option)} />
//                 <div><strong>{option}</strong><p>{option === "Collect at Store" ? "Choose a branch to collect your items" : "Deliver your purchase request"}</p></div>
//               </label>
//             ))}
//             {delivery === "New Address" && (
//               <div className="sp-field">
//                 <label htmlFor="store-emp-address">Delivery Address *</label>
//                 <textarea id="store-emp-address" rows={3} value={address} onChange={(event) => setAddress(event.target.value)} />
//               </div>
//             )}
//             {delivery === "Collect at Store" && (
//               <div className="sp-field">
//                 <label htmlFor="store-emp-location">Collection Branch *</label>
//                 <select id="store-emp-location" value={locationId} onChange={(event) => setLocationId(event.target.value)}>
//                   <option value="">Select a branch</option>
//                   {eligibleLocations.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}
//                 </select>
//               </div>
//             )}
//             {delivery !== "Collect at Store" && onlineAvailable && (
//               <div className="sp-field">
//                 <label htmlFor="store-emp-distance">Delivery distance (km) *</label>
//                 <input id="store-emp-distance" type="number" min="0" max="10000" step="0.1" value={distance} onChange={(event) => setDistance(event.target.value)} />
//                 <small className="sp-field-hint">Delivery is calculated using each product's rate per item per km.</small>
//               </div>
//             )}
//           </div>
//           <div className="sp-form-card">
//             <h3>Payment Mode</h3>
//             {["Salary Deduction", "Pay at Store", "Online Payment"].map((mode) => (
//               <label className="sp-radio-card" key={mode}>
//                 <input type="radio" name="employee-payment" checked={payment === mode} onChange={() => setPayment(mode)} />
//                 <div><strong>{mode}</strong><p>{mode === "Salary Deduction" ? "Deduct the approved amount from salary" : mode === "Pay at Store" ? "Pay at the store on collection" : "Online payment"}</p></div>
//               </label>
//             ))}
//           </div>
//           <div className="sp-cart-footer full">
//             {totals}
//             <div className="sp-cart-actions">
//               <button className="sp-btn sp-btn-outline" onClick={() => setStep(1)}>Back to Cart</button>
//               <button
//                 className="sp-btn sp-btn-primary"
//                 disabled={
//                   !cart.length ||
//                   (delivery === "Collect at Store" && !locationId) ||
//                   (delivery !== "Collect at Store" &&
//                     (!onlineAvailable || distance === "" ||
//                       !Number.isFinite(Number(distance)) ||
//                       Number(distance) < 0 || Number(distance) > 10000)) ||
//                   (delivery === "New Address" && !address.trim())
//                 }
//                 onClick={() => setStep(3)}
//               >Review Request</button>
//             </div>
//           </div>
//         </div>
//       )}
//       {step === 3 && (
//         <div className="sp-form-card">
//           <h3>Review & Submit</h3>
//           <p>Submit using {payment}, delivery: {delivery}{delivery === "Collect at Store" ? ` at ${eligibleLocations.find((item) => String(item.id) === String(locationId))?.name || "the selected branch"}` : ` (${distance} km)`}.</p>
//           {totals}
//           <div className="sp-cart-actions" style={{ marginTop: 24 }}>
//             <button className="sp-btn sp-btn-outline" onClick={() => setStep(2)}>Back</button>
//             <button className="sp-btn sp-btn-primary" disabled={saving} onClick={submitRequest}>{saving ? "Submitting..." : "Submit Purchase Request"}</button>
//           </div>
//         </div>
//       )}
//     </div>
//   );

//   const requestsPage = (
//     <div className="sp-page">
//       <div className="sp-page-header">
//         <div><h1 className="sp-title">My Purchase Requests</h1><p className="sp-subtitle">Track your orders and request details</p></div>
//         <button className="sp-btn sp-btn-outline" onClick={loadData}>Refresh</button>
//       </div>
//       {requests.length === 0 ? (
//         <div className="sp-empty">You have not submitted any purchase requests.</div>
//       ) : (
//         <div className="sp-table-wrap">
//           <table className="sp-table">
//             <thead><tr><th>Request ID</th><th>Items</th><th>Total</th><th>Delivery</th><th>Payment</th><th>Status</th><th /></tr></thead>
//             <tbody>
//               {requests.map((request) => (
//                 <tr key={request.id}>
//                   <td data-label="Request ID">{request.code}</td>
//                   <td data-label="Items">{request.items}</td>
//                   <td data-label="Total">{currency(request.total)}</td>
//                   <td data-label="Delivery">{request.delivery}{request.locationName ? ` — ${request.locationName}` : ""}</td>
//                   <td data-label="Payment">{request.payment}</td>
//                   <td data-label="Status"><span className={`sp-badge ${request.status === "Rejected" ? "sp-badge-danger" : request.status === "Pending" ? "sp-badge-warning" : "sp-badge-success"}`}>{request.status}</span></td>
//                   <td><button className="sp-btn sp-btn-sm sp-btn-outline" onClick={() => openRequest(request)}>View</button></td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}
//       {requestDetails && (
//         <div className="sp-drawer-backdrop" onClick={() => setRequestDetails(null)}>
//           <div className="sp-drawer" onClick={(event) => event.stopPropagation()}>
//             <div className="sp-drawer-header">
//               <h3>Request {requestDetails.code}</h3>
//               <button aria-label="Close request details" onClick={() => setRequestDetails(null)}><FiX /></button>
//             </div>
//             <div className="sp-drawer-body">
//               <div className="sp-detail-grid">
//                 <div><label>Status</label><p>{requestDetails.status}</p></div>
//                 <div><label>Delivery</label><p>{requestDetails.delivery}</p></div>
//                 {requestDetails.locationName && <div><label>Collection Branch</label><p>{requestDetails.locationName}</p></div>}
//                 {requestDetails.address && <div><label>Address</label><p>{requestDetails.address}</p></div>}
//                 {requestDetails.deliveryDistanceKm != null && <div><label>Distance</label><p>{requestDetails.deliveryDistanceKm} km</p></div>}
//                 <div><label>GST</label><p>{currency(requestDetails.gstAmount)}</p></div>
//                 <div><label>Delivery Charge</label><p>{currency(requestDetails.deliveryCharge)}</p></div>
//                 <div><label>Total</label><p className="sp-amount">{currency(requestDetails.total)}</p></div>
//                 {requestDetails.remarks && <div><label>Remarks</label><p>{requestDetails.remarks}</p></div>}
//               </div>
//               <h4 style={{ marginTop: 24 }}>Requested Items</h4>
//               <div className="sp-table-wrap" style={{ marginTop: 12 }}>
//                 <table className="sp-table">
//                   <thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th><th>GST</th></tr></thead>
//                   <tbody>{(requestDetails.items || []).map((item) => <tr key={item.id}><td>{item.name}</td><td>{item.quantity}</td><td>{currency(item.price)}</td><td>{currency(item.total)}</td><td>{currency(item.gstAmount)}</td></tr>)}</tbody>
//                 </table>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );

//   if (!hydrated || loading) {
//     return <div className="sp-root"><div className="sp-page"><div className="sp-empty">Loading StorePro...</div></div></div>;
//   }
//   if (!user) {
//     return <div className="sp-root"><div className="sp-page"><div className="sp-empty">Sign in to use StorePro.</div></div></div>;
//   }

//   return (
//     <div className="sp-root">
//       <div className="sp-top-tabs">
//         {[{ id: "shop", label: "Shop" }, { id: "cart", label: "Cart" }, { id: "requests", label: "My Requests" }].map((tab) => (
//           <button key={tab.id} className={`sp-top-tab ${view === tab.id ? "active" : ""}`} onClick={() => { setView(tab.id); if (tab.id === "cart") setStep(1); }}>
//             {tab.label}
//             {tab.id === "cart" && cart.length > 0 && <span className="sp-cart-badge">{cart.reduce((count, item) => count + item.qty, 0)}</span>}
//           </button>
//         ))}
//       </div>
//       {error && <div className="sp-alert error" role="alert">{error}<button aria-label="Dismiss error" onClick={() => setError("")}><FiX /></button></div>}
//       {message && <div className="sp-alert success" role="status">{message}<button aria-label="Dismiss message" onClick={() => setMessage("")}><FiX /></button></div>}
//       {view === "cart" ? cartPage : view === "requests" ? requestsPage : shop}
//     </div>
//   );
// }

"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiSearch,
  FiShoppingCart,
  FiTrash2,
  FiX,
  FiZoomIn,
  FiZoomOut,
} from "react-icons/fi";
import { useAuth } from "../../context/AuthProvider.client";
import Modal from "../Modal/Modal.client";
import {
  calculateDeliveryCharge,
  normalizeDeliveryDestination,
} from "./storeDeliveryPricing";
import { getIndiaCitiesForState, INDIA_STATES } from "./storeDeliveryLocations";
import "./StorePro.css";
import "./StoreProemp.css";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "";
const API_KEY = process.env.NEXT_PUBLIC_API_KEY || "";

const imageUrl = (imagePath) => {
  if (!imagePath) return "";
  if (/^https?:\/\//i.test(imagePath)) return imagePath;
  return `${BACKEND_URL.replace(/\/$/, "")}/${String(imagePath).replace(/^\/+/, "")}`;
};

const formatOrderTimestamp = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
};

const requestStatusLabel = (status, delivery) =>
  status === "Approved"
    ? "Confirmed"
    : status === "Processed" && delivery !== "Collect at Store"
      ? "Dispatched"
      : status;

export default function StoreProEmp() {
  const { user, hydrated } = useAuth();
  const employeeId =
    user?.employeeId ??
    user?.employee_id ??
    user?.id ??
    user?.raw?.employee_id ??
    null;

  const [view, setView] = useState("shop");
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [locations, setLocations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [step, setStep] = useState(1);
  const [delivery, setDelivery] = useState("Office Address");
  const [address, setAddress] = useState("");
  const [deliveryCity, setDeliveryCity] = useState("");
  const [deliveryState, setDeliveryState] = useState("");
  const [deliveryPincode, setDeliveryPincode] = useState("");
  const [locationId, setLocationId] = useState("");
  const [payment, setPayment] = useState("Salary Deduction");
  const [paymentScreenshotFile, setPaymentScreenshotFile] = useState(null);
  const [paymentScreenshotPreviewUrl, setPaymentScreenshotPreviewUrl] = useState("");
  const [requestDetails, setRequestDetails] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedImageZoom, setSelectedImageZoom] = useState(1);

  const closeSuccessMessage = () => setMessage("");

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
      const response = await fetch(
        `${BACKEND_URL.replace(/\/$/, "")}/api/store${path}`,
        {
          ...options,
          credentials: "include",
          headers: {
            ...headers,
            ...(options.body && !(options.body instanceof FormData)
              ? { "Content-Type": "application/json" }
              : {}),
            ...options.headers,
          },
        },
      );
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || `Store request failed (${response.status})`);
      }
      return result.data;
    },
    [headers],
  );

  const loadData = useCallback(async () => {
    if (!hydrated) return;
    if (!user) {
      setLoading(false);
      return;
    }
    if (!employeeId) {
      setLoading(false);
      setError("Your employee ID is not available. Please sign in again.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [categoryData, productData, requestData, locationData] =
        await Promise.all([
          api("/categories"),
          api("/products"),
          api("/requests"),
          api("/locations"),
        ]);
      setCategories(categoryData || []);
      setProducts(productData || []);
      setRequests(requestData || []);
      setLocations(locationData || []);
    } catch (loadError) {
      console.error("Failed to load StorePro employee data:", loadError);
      setError(loadError.message || "Failed to load the store");
    } finally {
      setLoading(false);
    }
  }, [api, employeeId, hydrated, user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(
    () => () => {
      if (paymentScreenshotPreviewUrl) {
        URL.revokeObjectURL(paymentScreenshotPreviewUrl);
      }
    },
    [paymentScreenshotPreviewUrl],
  );

  useEffect(() => {
    if (!selectedProduct) return undefined;
    const imageCount = selectedProduct.images?.filter(Boolean).length ||
      (selectedProduct.image ? 1 : 0);
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setSelectedProduct(null);
      if (event.key === "ArrowLeft" && imageCount > 1) {
        setSelectedImageIndex((current) => (current - 1 + imageCount) % imageCount);
        setSelectedImageZoom(1);
      }
      if (event.key === "ArrowRight" && imageCount > 1) {
        setSelectedImageIndex((current) => (current + 1) % imageCount);
        setSelectedImageZoom(1);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedProduct]);

  const currency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);

  const effectivePrice = (product) => {
    const price = Number(product.price) || 0;
    if (product.offerPrice !== null && product.offerPrice !== undefined) {
      return Number(product.offerPrice);
    }
    if (product.offerPercentage !== null && product.offerPercentage !== undefined) {
      return (
        Math.round(
          ((price * (100 - Number(product.offerPercentage))) / 100 + Number.EPSILON) * 100,
        ) / 100
      );
    }
    return price;
  };

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const searchable = !query || product.name?.toLowerCase().includes(query);
      const categoryMatches =
        selectedCategory === "All" ||
        String(product.categoryId) === String(selectedCategory);
      const canBuy =
        Boolean(product.onlineAvailable) || (product.locations || []).length > 0;
      return searchable && categoryMatches && canBuy;
    });
  }, [products, search, selectedCategory]);

  const subtotal = cart.reduce(
    (total, item) => total + effectivePrice(item) * item.qty,
    0,
  );

  const gstTotal = cart.reduce((total, item) => {
    if (!item.gstApplicable || !item.gstPercentage) return total;
    return (
      total +
      Math.round(
        (effectivePrice(item) * item.qty * Number(item.gstPercentage) / 100 + Number.EPSILON) * 100,
      ) / 100
    );
  }, 0);

  const onlineAvailable =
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
            .reduce((common, current) => common.filter((id) => current.includes(id)))
        : [],
    [cart],
  );

  const eligibleLocations = useMemo(
    () =>
      locations.filter(
        (location) =>
          location.status === "Active" &&
          commonLocationIds.includes(String(location.id)),
      ),
    [commonLocationIds, locations],
  );

  const productsMissingDestinationRate =
    delivery === "New Address"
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
  const deliveryCharge = calculateDeliveryCharge(
    cart,
    delivery,
    deliveryCity,
    deliveryState,
  );
  const deliveryChargeMessage =
    deliveryCharge === null &&
    delivery === "New Address" &&
    (!deliveryCity.trim() || !deliveryState.trim())
      ? "Enter the delivery city and state."
      : deliveryCharge === null && productsMissingDestinationRate.length
        ? `No matching delivery quantity rate is configured for: ${productsMissingDestinationRate
            .map((item) => item.name)
            .join(", ")}. Ask the store administrator to configure it.`
        : "Delivery pricing is not configured.";

  const total = subtotal + gstTotal + (deliveryCharge ?? 0);

  useEffect(() => {
    const choices = [
      ...(onlineAvailable ? ["Office Address", "New Address"] : []),
      ...(eligibleLocations.length ? ["Collect at Store"] : []),
    ];
    if (!choices.includes(delivery)) {
      setDelivery(choices[0] || "Collect at Store");
      setLocationId("");
    }
  }, [delivery, eligibleLocations.length, onlineAvailable]);

  useEffect(() => {
    if (
      delivery === "Collect at Store" &&
      !eligibleLocations.some((location) => String(location.id) === String(locationId))
    ) {
      setLocationId(eligibleLocations[0]?.id || "");
    }
  }, [delivery, eligibleLocations, locationId]);

  const addToCart = (product) => {
    setError("");
    const current = cart.find((item) => item.id === product.id);
    const quantity = (current?.qty || 0) + 1;
    if (quantity > Number(product.stock)) {
      setError(`Only ${product.stock} ${product.name} available in stock`);
      return;
    }
    setCart((items) =>
      current
        ? items.map((item) =>
            item.id === product.id ? { ...item, qty: quantity } : item,
          )
        : [...items, { ...product, qty: 1 }],
    );
  };

  const changeQuantity = (productId, change) => {
    const current = cart.find((item) => item.id === productId);
    if (!current) return;
    const quantity = Math.max(0, current.qty + change);
    if (quantity > Number(current.stock)) {
      setError(`Only ${current.stock} ${current.name} available in stock`);
      return;
    }
    setCart((items) =>
      items
        .map((item) =>
          item.id === productId ? { ...item, qty: quantity } : item,
        )
        .filter((item) => item.qty > 0),
    );
  };

  const selectPaymentScreenshot = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const supportedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!supportedTypes.includes(file.type)) {
      setError("Upload a JPG, PNG, WEBP, or GIF payment screenshot");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("The payment screenshot must be 5 MB or smaller");
      return;
    }
    setError("");
    setPaymentScreenshotFile(file);
    setPaymentScreenshotPreviewUrl(URL.createObjectURL(file));
  };

  const changePaymentMode = async (mode) => {
    setPayment(mode);
    if (mode === "Online Payment") {
      try {
        setProducts((await api("/products")) || []);
      } catch (loadError) {
        setError(loadError.message || "Could not refresh payment scanner images");
      }
    }
    if (mode !== "Online Payment") {
      setPaymentScreenshotFile(null);
      setPaymentScreenshotPreviewUrl("");
    }
  };

  const submitRequest = async () => {
    if (deliveryCharge === null) {
      setError(deliveryChargeMessage);
      return;
    }
    if (
      payment === "Online Payment" &&
      (productsMissingPaymentScanner.length > 0 || !paymentScreenshotFile)
    ) {
      setError(
        productsMissingPaymentScanner.length > 0
          ? "Online payment is unavailable because a product is missing its scanner image"
          : "Upload a screenshot of the completed payment before submitting",
      );
      return;
    }
    setSaving(true);
    setError("");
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
      formData.append("delivery", delivery);
      formData.append("address", address.trim());
      formData.append("city", deliveryCity.trim());
      formData.append("state", deliveryState.trim());
      formData.append("pincode", deliveryPincode.trim());
      formData.append("payment", payment);
      formData.append("deliveryCharge", String(deliveryCharge));
      formData.append(
        "locationId",
        delivery === "Collect at Store" ? String(locationId) : "",
      );
      if (payment === "Online Payment") {
        formData.append("paymentScreenshot", paymentScreenshotFile);
      }
      await api("/requests", {
        method: "POST",
        body: formData,
      });
      setCart([]);
      setStep(1);
      setAddress("");
      setDeliveryCity("");
      setDeliveryState("");
      setDeliveryPincode("");
      setLocationId("");
      setPaymentScreenshotFile(null);
      setPaymentScreenshotPreviewUrl("");
      setView("requests");
      await loadData();
      setMessage("Purchase request submitted");
    } catch (submitError) {
      console.error("Failed to submit StorePro purchase request:", submitError);
      if (submitError.message?.includes("Delivery pricing changed")) {
        await loadData();
      }
      setError(submitError.message || "Could not submit purchase request");
    } finally {
      setSaving(false);
    }
  };

  const openRequest = async (request) => {
    try {
      setRequestDetails(await api(`/requests/${request.id}`));
    } catch (detailError) {
      setError(detailError.message || "Could not load request details");
    }
  };

  const totals = (
    <div className="sp-cost-breakdown">
      <div>
        <span>Products</span>
        <strong>{currency(subtotal)}</strong>
      </div>
      <div>
        <span>GST</span>
        <strong>{currency(gstTotal)}</strong>
      </div>
      <div>
        <span>
          Delivery
          {delivery !== "Collect at Store"
            ? delivery === "Office Address"
              ? " (free Office Address delivery)"
              : " (state/quantity delivery rates)"
            : ""}
        </span>
        <strong>
          {deliveryCharge === null
            ? deliveryChargeMessage
            : currency(deliveryCharge)}
        </strong>
      </div>
      <div className="sp-cost-total">
        <span>Total</span>
        <strong>{currency(total)}</strong>
      </div>
    </div>
  );

  const viewTabs = (
    <nav className="sp-view-tabs" aria-label="StorePro sections">
      {[
        { id: "shop", label: "Shop" },
        { id: "cart", label: "Cart" },
        { id: "requests", label: "My Requests" },
      ].map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={`sp-view-tab ${view === tab.id ? "active" : ""}`}
          aria-current={view === tab.id ? "page" : undefined}
          onClick={() => {
            setView(tab.id);
            if (tab.id === "cart") setStep(1);
          }}
        >
          {tab.label}
          {tab.id === "cart" && cart.length > 0 && (
            <span className="sp-cart-badge">
              {cart.reduce((count, item) => count + item.qty, 0)}
            </span>
          )}
        </button>
      ))}
    </nav>
  );

  const shop = (
    <div className="sp-page employee-store">
      <div className="sp-hero">
        <div className="sp-hero-content">
          <h2>Everything you need for a better workday</h2>
          <p>Quality products for our team</p>
          {viewTabs}
        </div>
        <button
          className="sp-btn sp-btn-outline sp-store-cart-link"
          onClick={() => {
            setStep(1);
            setView("cart");
          }}
        >
          <span className="sp-store-cart-title">
            <FiShoppingCart /> View Cart
          </span>
          <span>
            {cart.reduce((count, item) => count + item.qty, 0)} items · {currency(subtotal)}
          </span>
        </button>
      </div>

      <div className="sp-search-bar">
        <FiSearch className="sp-search-icon" />
        <input
          aria-label="Search products"
          placeholder="Search products..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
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
            className={`sp-chip ${String(selectedCategory) === String(category.id) ? "active" : ""}`}
            onClick={() => setSelectedCategory(String(category.id))}
          >
            {category.name}
          </button>
        ))}
      </div>

      <div className="sp-section-header">
        <h3>Products</h3>
        <span>{visibleProducts.length} available</span>
      </div>

      {visibleProducts.length === 0 ? (
        <div className="sp-empty">
          {search || selectedCategory !== "All"
            ? "No products match your search."
            : "No products are currently available to shop."}
        </div>
      ) : (
        <div className="sp-product-grid">
          {visibleProducts.map((product) => {
            const quantity = cart.find((item) => item.id === product.id)?.qty || 0;
            const hasOffer =
              (product.offerPrice !== null && product.offerPrice !== undefined) ||
              (product.offerPercentage !== null && product.offerPercentage !== undefined);
            const productImage = product.image || product.images?.[0];

            return (
              <article className="sp-product-card" key={product.id}>
                <button
                  type="button"
                  className="sp-product-img sp-product-img-button"
                  aria-label={`View images for ${product.name}`}
                  onClick={() => {
                    setSelectedImageIndex(0);
                    setSelectedImageZoom(1);
                    setSelectedProduct(product);
                  }}
                >
                  {productImage ? (
                    <img src={imageUrl(productImage)} alt={product.name} />
                  ) : (
                    <span>{product.name?.charAt(0) || "P"}</span>
                  )}
                </button>

                <div className="sp-product-info">
                  <h4>
                    <button
                      type="button"
                      className="sp-product-title-button"
                      onClick={() => {
                        setSelectedImageIndex(0);
                        setSelectedImageZoom(1);
                        setSelectedProduct(product);
                      }}
                    >
                      {product.name}
                    </button>
                  </h4>

                  {product.subcategory && (
                    <p className="sp-product-subcategory">
                      {product.subcategory}
                      {product.nestedSubcategory ? ` / ${product.nestedSubcategory}` : ""}
                    </p>
                  )}

                  <p className="sp-product-stock">{product.stock} in stock</p>

                  <p className="sp-product-availability">
                    {product.onlineAvailable && <span>Online delivery</span>}
                    {(product.locations || []).map((location) => (
                      <span key={location.id}>{location.name}</span>
                    ))}
                  </p>

                  <div className="sp-price-row">
                    <span className="sp-offer">{currency(effectivePrice(product))}</span>
                    {hasOffer && (
                      <span className="sp-original">{currency(product.price)}</span>
                    )}
                  </div>

                  <div className="sp-qty-add">
                    <div className="sp-qty-control">
                      <button
                        aria-label={`Decrease ${product.name} quantity`}
                        disabled={!quantity}
                        onClick={() => changeQuantity(product.id, -1)}
                      >
                        −
                      </button>
                      <span>{quantity}</span>
                      <button
                        aria-label={`Increase ${product.name} quantity`}
                        disabled={quantity >= Number(product.stock)}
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
                      {Number(product.stock) > 0 ? "Add to Cart" : "Out of Stock"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedProduct && (() => {
        const images = Array.isArray(selectedProduct.images)
          ? selectedProduct.images.filter(Boolean)
          : [];
        if (!images.length && selectedProduct.image) {
          images.push(selectedProduct.image);
        }
        const hasOffer =
          (selectedProduct.offerPrice !== null &&
            selectedProduct.offerPrice !== undefined) ||
          (selectedProduct.offerPercentage !== null &&
            selectedProduct.offerPercentage !== undefined);
        const activeImage = images[selectedImageIndex] || images[0];

        return (
          <div
            className="sp-product-gallery-backdrop"
            onClick={() => setSelectedProduct(null)}
          >
            <section
              className="sp-product-gallery"
              role="dialog"
              aria-modal="true"
              aria-label={`${selectedProduct.name} product images`}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="sp-drawer-header">
                <h3>{selectedProduct.name}</h3>
                <button
                  type="button"
                  aria-label="Close product images"
                  onClick={() => setSelectedProduct(null)}
                >
                  <FiX />
                </button>
              </div>
              <div className="sp-product-gallery-content">
                <div className="sp-product-gallery-layout">
                  <div className="sp-product-gallery-image-column">
                    <div className="sp-product-gallery-preview">
                      {activeImage ? (
                        <img
                          src={imageUrl(activeImage)}
                          alt={`${selectedProduct.name} image ${selectedImageIndex + 1}`}
                          style={{ transform: `scale(${selectedImageZoom})` }}
                        />
                      ) : (
                        <span>{selectedProduct.name?.charAt(0) || "P"}</span>
                      )}
                      {images.length > 1 && (
                        <>
                          <button
                            type="button"
                            className="sp-product-gallery-arrow previous"
                            aria-label="Show previous product image"
                            onClick={() => {
                              setSelectedImageIndex((current) =>
                                (current - 1 + images.length) % images.length,
                              );
                              setSelectedImageZoom(1);
                            }}
                          >
                            <FiChevronLeft />
                          </button>
                          <button
                            type="button"
                            className="sp-product-gallery-arrow next"
                            aria-label="Show next product image"
                            onClick={() => {
                              setSelectedImageIndex((current) =>
                                (current + 1) % images.length,
                              );
                              setSelectedImageZoom(1);
                            }}
                          >
                            <FiChevronRight />
                          </button>
                        </>
                      )}
                      <div className="sp-product-gallery-zoom-controls">
                        <button
                          type="button"
                          aria-label="Zoom out"
                          disabled={selectedImageZoom <= 1}
                          onClick={() =>
                            setSelectedImageZoom((current) =>
                              Math.max(1, Number((current - 0.25).toFixed(2))),
                            )
                          }
                        >
                          <FiZoomOut />
                        </button>
                        <button
                          type="button"
                          aria-label="Zoom in"
                          disabled={selectedImageZoom >= 3}
                          onClick={() =>
                            setSelectedImageZoom((current) =>
                              Math.min(3, Number((current + 0.25).toFixed(2))),
                            )
                          }
                        >
                          <FiZoomIn />
                        </button>
                      </div>
                    </div>

                    {images.length > 0 ? (
                      <div className="sp-product-gallery-thumbnails" aria-label="All product images">
                        {images.map((image, index) => (
                          <button
                            key={`${image}-${index}`}
                            type="button"
                            className={index === selectedImageIndex ? "active" : ""}
                            aria-label={`Show image ${index + 1} of ${images.length}`}
                            aria-pressed={index === selectedImageIndex}
                            onClick={() => {
                              setSelectedImageIndex(index);
                              setSelectedImageZoom(1);
                            }}
                          >
                            <img src={imageUrl(image)} alt="" />
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="sp-product-gallery-empty">No product images available.</p>
                    )}
                  </div>

                  <div className="sp-product-gallery-details">
                    <div className="sp-product-gallery-pricing">
                      <span className="sp-product-gallery-rate-label">Rate</span>
                      <p className="sp-product-gallery-price">
                        {currency(effectivePrice(selectedProduct))}
                      </p>
                      {hasOffer && (
                        <p className="sp-product-gallery-original-price">
                          {currency(selectedProduct.price)}
                        </p>
                      )}
                      <p className="sp-product-gallery-stock">
                        {Number(selectedProduct.stock) > 0
                          ? `${selectedProduct.stock} in stock`
                          : "Out of stock"}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="sp-btn sp-btn-primary sp-product-gallery-add"
                      disabled={Number(selectedProduct.stock) <= 0}
                      onClick={() => {
                        addToCart(selectedProduct);
                        setSelectedProduct(null);
                      }}
                    >
                      {Number(selectedProduct.stock) > 0 ? "Add to Cart" : "Out of Stock"}
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        );
      })()}
    </div>
  );

  const cartPage = (
    <div className="sp-page">
      <div className="sp-page-header">
        <div>
          <h1 className="sp-title">
            {step === 1
              ? `Your Cart (${cart.reduce((count, item) => count + item.qty, 0)} items)`
              : step === 2
                ? "Delivery & Payment"
                : "Review Request"}
          </h1>
          <p className="sp-subtitle">
            {step === 1
              ? "Review your items before checking out"
              : "Complete your purchase request"}
          </p>
        </div>
        <div className="sp-page-header-actions">
          {step === 1 && cart.length > 0 && (
            <button className="sp-btn sp-btn-ghost danger" onClick={() => setCart([])}>
              Clear Cart
            </button>
          )}
          {viewTabs}
        </div>
      </div>

      <div className="sp-checkout-steps">
        <div className={`step ${step >= 1 ? "active" : ""}`}>
          <span>1</span> Cart
        </div>
        <div className={`step ${step >= 2 ? "active" : ""}`}>
          <span>2</span> Delivery & Payment
        </div>
        <div className={`step ${step >= 3 ? "active" : ""}`}>
          <span>3</span> Review & Submit
        </div>
      </div>

      {step === 1 && (
        <>
          {cart.length === 0 ? (
            <div className="sp-empty">
              <p>Your cart is empty.</p>
              <button className="sp-btn sp-btn-primary" onClick={() => setView("shop")}>
                Browse Products
              </button>
            </div>
          ) : (
            <>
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
                        <td data-label="Price">{currency(effectivePrice(item))}</td>
                        <td data-label="Quantity">
                          <div className="sp-qty-control">
                            <button
                              aria-label={`Decrease ${item.name} quantity`}
                              onClick={() => changeQuantity(item.id, -1)}
                            >
                              −
                            </button>
                            <span>{item.qty}</span>
                            <button
                              aria-label={`Increase ${item.name} quantity`}
                              disabled={item.qty >= Number(item.stock)}
                              onClick={() => changeQuantity(item.id, 1)}
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td data-label="Total">
                          {currency(effectivePrice(item) * item.qty)}
                        </td>
                        <td>
                          <button
                            className="sp-icon-btn danger"
                            aria-label={`Remove ${item.name}`}
                            onClick={() =>
                              setCart((items) => items.filter((entry) => entry.id !== item.id))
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

              <div className="sp-cart-footer">
                {totals}
                <div className="sp-cart-actions">
                  <button className="sp-btn sp-btn-outline" onClick={() => setView("shop")}>
                    Continue Shopping
                  </button>
                  <button className="sp-btn sp-btn-primary" onClick={() => setStep(2)}>
                    Continue to Checkout
                  </button>
                </div>
              </div>
            </>
          )}
        </>
      )}

      {step === 2 && (
        <div className="sp-checkout-grid">
          <div className="sp-form-card">
            <h3>Delivery Option</h3>
            {[
              ...(onlineAvailable ? ["Office Address", "New Address"] : []),
              ...(eligibleLocations.length ? ["Collect at Store"] : []),
            ].map((option) => (
              <label className="sp-radio-card" key={option}>
                <input
                  type="radio"
                  name="employee-delivery"
                  checked={delivery === option}
                  onChange={() => setDelivery(option)}
                />
                <div>
                  <strong>{option}</strong>
                  <p>
                    {option === "Collect at Store"
                      ? "Choose a branch to collect your items"
                      : "Deliver your purchase request"}
                  </p>
                </div>
              </label>
            ))}

            {delivery === "New Address" && (
              <>
                <div className="sp-field">
                  <label htmlFor="store-emp-address">Delivery Address *</label>
                  <textarea
                    id="store-emp-address"
                    rows={3}
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    required
                  />
                </div>
                <div className="sp-field">
                  <label htmlFor="store-emp-state">State *</label>
                  <select
                    id="store-emp-state"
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
                  <label htmlFor="store-emp-city">City *</label>
                  <select
                    id="store-emp-city"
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
                  <label htmlFor="store-emp-pincode">Pincode *</label>
                  <input
                    id="store-emp-pincode"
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

            {delivery === "Collect at Store" && (
              <div className="sp-field">
                <label htmlFor="store-emp-location">Collection Branch *</label>
                <select
                  id="store-emp-location"
                  value={locationId}
                  onChange={(event) => setLocationId(event.target.value)}
                >
                  <option value="">Select a branch</option>
                  {eligibleLocations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

          </div>

          <div className="sp-form-card">
            <h3>Payment Mode</h3>
            {["Salary Deduction", "Pay at Store", "Online Payment"].map((mode) => (
              <label className="sp-radio-card" key={mode}>
                <input
                  type="radio"
                  name="employee-payment"
                  checked={payment === mode}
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
            ))}
            {payment === "Online Payment" && (
              <div className="sp-field">
                <h4>Scan to pay</h4>
                {paymentScanners.map((scanner) => (
                  <div className="sp-payment-scanner" key={scanner.image}>
                    <p>{scanner.products.join(", ")}</p>
                    <img
                      src={imageUrl(scanner.image)}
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
                <label htmlFor="store-emp-payment-screenshot">
                  Payment Screenshot *
                </label>
                <input
                  id="store-emp-payment-screenshot"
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
            {totals}
            <div className="sp-cart-actions">
              <button
                className="sp-btn sp-btn-outline"
                onClick={() => {
                  setStep(1);
                  setPaymentScreenshotFile(null);
                  setPaymentScreenshotPreviewUrl("");
                }}
              >
                Back to Cart
              </button>
              <button
                className="sp-btn sp-btn-primary"
                disabled={
                  !cart.length ||
                  deliveryCharge === null ||
                  (delivery === "Collect at Store" && !locationId) ||
                  (delivery !== "Collect at Store" &&
                    !onlineAvailable) ||
                  (delivery === "New Address" &&
                    (!address.trim() ||
                      !deliveryCity.trim() ||
                      !deliveryState.trim() ||
                      !/^\d{6}$/.test(deliveryPincode.trim())))
                }
                onClick={() => setStep(3)}
              >
                Review Request
              </button>
            </div>
            {deliveryCharge === null && (
              <small className="sp-field-hint" role="status">
                A matching in-state/out-of-state quantity rate is required before you can
                submit: {deliveryChargeMessage}
              </small>
            )}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="sp-review-card">
          <div className="sp-review-header">
            <h3>Review & Submit</h3>
            <p>Confirm your delivery, payment, and items before submitting.</p>
          </div>

          <div className="sp-review-grid">
            <section className="sp-review-panel">
              <h4>Delivery details</h4>
              <dl className="sp-review-details">
                <div>
                  <dt>Delivery option</dt>
                  <dd>{delivery}</dd>
                </div>
                {delivery === "Collect at Store" && (
                  <div>
                    <dt>Collection branch</dt>
                    <dd>
                      {eligibleLocations.find(
                        (item) => String(item.id) === String(locationId),
                      )?.name || "Selected branch"}
                    </dd>
                  </div>
                )}
                {delivery === "New Address" && (
                  <>
                    <div>
                      <dt>Address</dt>
                      <dd>{address}</dd>
                    </div>
                    <div>
                      <dt>City</dt>
                      <dd>{deliveryCity}</dd>
                    </div>
                    <div>
                      <dt>State</dt>
                      <dd>{deliveryState}</dd>
                    </div>
                    <div>
                      <dt>Pincode</dt>
                      <dd>{deliveryPincode}</dd>
                    </div>
                  </>
                )}
                {delivery !== "Collect at Store" && (
                  <div>
                    <dt>Delivery charge</dt>
                    <dd>
                      {deliveryCharge === null
                        ? deliveryChargeMessage
                        : currency(deliveryCharge)}
                    </dd>
                  </div>
                )}
              </dl>
            </section>

            <section className="sp-review-panel">
              <h4>Payment details</h4>
              <dl className="sp-review-details">
                <div>
                  <dt>Payment method</dt>
                  <dd>{payment}</dd>
                </div>
                {payment === "Online Payment" && (
                  <div>
                    <dt>Payment screenshot</dt>
                    <dd>{paymentScreenshotFile?.name || "Attached"}</dd>
                  </div>
                )}
              </dl>
            </section>
          </div>

          <section className="sp-review-items">
            <h4>Order items</h4>
            {cart.map((item) => (
              <div className="sp-review-item" key={item.id}>
                <span>
                  {item.name} <small>× {item.qty}</small>
                </span>
                <strong>{currency(effectivePrice(item) * item.qty)}</strong>
              </div>
            ))}
          </section>

          <div className="sp-review-footer">
            <div className="sp-review-totals">{totals}</div>
            <div className="sp-cart-actions sp-review-actions">
              <button className="sp-btn sp-btn-outline" onClick={() => setStep(2)}>
                Back to Checkout
              </button>
              <button
                className="sp-btn sp-btn-primary"
                disabled={saving}
                onClick={submitRequest}
              >
                {saving ? "Submitting..." : "Submit Purchase Request"}
              </button>
            </div>
            {payment === "Online Payment" &&
              productsMissingPaymentScanner.length > 0 && (
                <small className="sp-field-hint" role="alert">
                  Online payment cannot be submitted because a product is
                  missing its payment scanner image.
                </small>
              )}
            {payment === "Online Payment" &&
              productsMissingPaymentScanner.length === 0 &&
              !paymentScreenshotFile && (
                <small className="sp-field-hint" role="status">
                  Complete the payment and attach its screenshot before
                  submitting.
                </small>
              )}
            {delivery !== "Collect at Store" && deliveryCharge === null && (
              <small className="sp-field-hint" role="status">
                Delivery charge: {deliveryChargeMessage}. Submit will be
                available once a valid charge is calculated.
              </small>
            )}
          </div>
        </div>
      )}
    </div>
  );

  const requestsPage = (
    <div className="sp-page">
      <div className="sp-page-header">
        <div>
          <h1 className="sp-title">My Purchase Requests</h1>
          <p className="sp-subtitle">Track your orders and request details</p>
          {viewTabs}
        </div>
        <button className="sp-btn sp-btn-outline" onClick={loadData}>
          Refresh
        </button>
      </div>

      {requests.length === 0 ? (
        <div className="sp-empty">You have not submitted any purchase requests.</div>
      ) : (
        <div className="sp-table-wrap">
          <table className="sp-table">
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Items</th>
                <th>Total</th>
                <th>Delivery</th>
                <th>Payment</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.id}>
                  <td data-label="Request ID">{request.code}</td>
                  <td data-label="Items">{request.items}</td>
                  <td data-label="Total">{currency(request.total)}</td>
                  <td data-label="Delivery">
                    {request.delivery}
                    {request.locationName ? ` — ${request.locationName}` : ""}
                  </td>
                  <td data-label="Payment">{request.payment}</td>
                  <td data-label="Status">
                    <span
                      className={`sp-badge ${
                        request.status === "Rejected"
                          ? "sp-badge-danger"
                          : request.status === "Pending"
                            ? "sp-badge-warning"
                            : "sp-badge-success"
                      }`}
                    >
                      {requestStatusLabel(request.status, request.delivery)}
                    </span>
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

      {requestDetails && (
        <div className="sp-drawer-backdrop" onClick={() => setRequestDetails(null)}>
          <div className="sp-drawer" onClick={(event) => event.stopPropagation()}>
            <div className="sp-drawer-header">
              <h3>Request {requestDetails.code}</h3>
              <button
                aria-label="Close request details"
                onClick={() => setRequestDetails(null)}
              >
                <FiX />
              </button>
            </div>
            <div className="sp-drawer-body">
              {["Approved", "Processed", "Delivered"].includes(
                requestDetails.status,
              ) &&
                requestDetails.delivery !== "Collect at Store" && (
                  <section className="sp-order-confirmation" role="status">
                    <div className="sp-order-confirmation-header">
                      <h4>
                        {requestDetails.status === "Delivered"
                          ? "Your order has been delivered"
                          : requestDetails.status === "Processed"
                            ? "Your order has been dispatched"
                            : "Your order is confirmed"}
                      </h4>
                      <span className="sp-badge sp-badge-success">
                        {requestStatusLabel(
                          requestDetails.status,
                          requestDetails.delivery,
                        )}
                      </span>
                    </div>
                    <ol className="sp-order-timeline">
                      {[
                        {
                          label: "Confirmed",
                          date: requestDetails.approvedAt,
                          complete: true,
                        },
                        {
                          label: "Dispatched",
                          date: requestDetails.processedAt,
                          complete: ["Processed", "Delivered"].includes(
                            requestDetails.status,
                          ),
                        },
                        {
                          label: "Delivered",
                          date: requestDetails.deliveredAt,
                          complete: requestDetails.status === "Delivered",
                        },
                      ].map((stage) => (
                        <li
                          className={stage.complete ? "complete" : ""}
                          key={stage.label}
                        >
                          <span className="sp-order-timeline-marker" />
                          <span className="sp-order-timeline-details">
                            <strong>{stage.label}</strong>
                            {stage.date && (
                              <time dateTime={stage.date}>
                                {formatOrderTimestamp(stage.date)}
                              </time>
                            )}
                          </span>
                        </li>
                      ))}
                    </ol>
                    <p>
                      <strong>Delivery to:</strong>{" "}
                      {[
                        requestDetails.address,
                        requestDetails.city,
                        requestDetails.state,
                        requestDetails.pincode,
                      ]
                        .filter(Boolean)
                        .join(", ") || "your selected address"}
                    </p>
                    {requestDetails.status === "Approved" && (
                      <p>
                        We will share delivery and tracking details once your
                        order is dispatched.
                      </p>
                    )}
                    {requestDetails.status === "Processed" && (
                      requestDetails.deliveryEstimateDays ? (
                        <p>
                          Estimated delivery is within{" "}
                          {requestDetails.deliveryEstimateDays}{" "}
                          {Number(requestDetails.deliveryEstimateDays) === 1
                            ? "day."
                            : "days."}
                        </p>
                      ) : (
                        <p>The delivery estimate will be updated soon.</p>
                      )
                    )}
                    {requestDetails.status === "Delivered" && (
                      <p>Your order has been marked as delivered.</p>
                    )}
                    {requestDetails.deliveryProvider && (
                      <p>
                        <strong>Delivery provider:</strong>{" "}
                        {requestDetails.deliveryProvider}
                      </p>
                    )}
                    {requestDetails.deliveryTrackingReference && (
                      <p>
                        <strong>Tracking / reference:</strong>{" "}
                        {requestDetails.deliveryTrackingReference}
                      </p>
                    )}
                    {requestDetails.deliveryTrackingUrl && (
                      <p>
                        <a
                          href={requestDetails.deliveryTrackingUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Track your delivery
                        </a>
                      </p>
                    )}
                    {requestDetails.deliveryNote && (
                      <p>
                        <strong>Delivery note:</strong>{" "}
                        {requestDetails.deliveryNote}
                      </p>
                    )}
                  </section>
                )}
              <div className="sp-detail-grid">
                <div>
                  <label>Status</label>
                  <p>
                    {requestStatusLabel(
                      requestDetails.status,
                      requestDetails.delivery,
                    )}
                  </p>
                </div>
                <div>
                  <label>Delivery</label>
                  <p>{requestDetails.delivery}</p>
                </div>
                {requestDetails.locationName && (
                  <div>
                    <label>Collection Branch</label>
                    <p>{requestDetails.locationName}</p>
                  </div>
                )}
                {requestDetails.address && (
                  <div>
                    <label>Address</label>
                    <p>{requestDetails.address}</p>
                  </div>
                )}
                {requestDetails.city && (
                  <div>
                    <label>City</label>
                    <p>{requestDetails.city}</p>
                  </div>
                )}
                {requestDetails.state && (
                  <div>
                    <label>State</label>
                    <p>{requestDetails.state}</p>
                  </div>
                )}
                {requestDetails.pincode && (
                  <div>
                    <label>Pincode</label>
                    <p>{requestDetails.pincode}</p>
                  </div>
                )}
                <div>
                  <label>GST</label>
                  <p>{currency(requestDetails.gstAmount)}</p>
                </div>
                <div>
                  <label>Delivery Charge</label>
                  <p>{currency(requestDetails.deliveryCharge)}</p>
                </div>
                <div>
                  <label>Total</label>
                  <p className="sp-amount">{currency(requestDetails.total)}</p>
                </div>
                {requestDetails.remarks && (
                  <div>
                    <label>Remarks</label>
                    <p>{requestDetails.remarks}</p>
                  </div>
                )}
              </div>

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
                    {(requestDetails.items || []).map((item) => (
                      <tr key={item.id}>
                        <td>{item.name}</td>
                        <td>{item.quantity}</td>
                        <td>{currency(item.price)}</td>
                        <td>{currency(item.total)}</td>
                        <td>{currency(item.gstAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (!hydrated || loading) {
    return (
      <div className="sp-root">
        <div className="sp-page">
          <div className="sp-empty">Loading StorePro...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="sp-root">
        <div className="sp-page">
          <div className="sp-empty">Sign in to use StorePro.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="sp-root">
      {error && (
        <div className="sp-alert error" role="alert">
          {error}
          <button aria-label="Dismiss error" onClick={() => setError("")}>
            <FiX />
          </button>
        </div>
      )}

      <Modal
        isVisible={Boolean(message)}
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
          {message}
        </p>
      </Modal>

      {view === "cart" ? cartPage : view === "requests" ? requestsPage : shop}
    </div>
  );
}