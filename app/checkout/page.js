// "use client";

// import { useState } from "react";
// import Link from "../lib/next-link";
// import { motion } from "framer-motion";
// import {
//   ArrowLeft,
//   ArrowRight,
//   Check,
//   CheckCircle2,
//   LockKeyhole,
//   MapPin,
//   Package,
//   ShoppingBag,
//   UserRound,
//   Mail,
//   Phone,
//   Truck,
//   Banknote,
//   Smartphone,
//   Building2,
//   Upload,
//   Trash2,
// } from "lucide-react";

// import { useCart } from "../../context/CartContext";
// import { formatPrice } from "../../lib/utils";

// /* Replace these placeholders with your real account details */
// const PAYMENT_ACCOUNTS = {
//   easypaisa: {
//     title: "EasyPaisa",
//     accountName: "YOUR ACCOUNT HOLDER NAME",
//     accountNumber: "03XX XXXXXXX",
//   },
//   jazzcash: {
//     title: "JazzCash",
//     accountName: "YOUR ACCOUNT HOLDER NAME",
//     accountNumber: "03XX XXXXXXX",
//   },
//   bank: {
//     title: "Bank Transfer",
//     accountName: "YOUR ACCOUNT HOLDER NAME",
//     bankName: "YOUR BANK NAME",
//     accountNumber: "YOUR ACCOUNT NUMBER",
//     iban: "YOUR IBAN",
//   },
// };

// const PAYMENT_METHODS = [
//   {
//     id: "cod",
//     title: "Cash on Delivery",
//     description: "Pay when your order arrives",
//     Icon: Banknote,
//   },
//   {
//     id: "easypaisa",
//     title: "EasyPaisa",
//     description: "Pay through EasyPaisa",
//     Icon: Smartphone,
//   },
//   {
//     id: "jazzcash",
//     title: "JazzCash",
//     description: "Pay through JazzCash",
//     Icon: Smartphone,
//   },
//   {
//     id: "bank",
//     title: "Bank Transfer",
//     description: "Direct bank transfer",
//     Icon: Building2,
//   },
// ];

// export default function CheckoutPage() {
//   const { items, subtotal, removeFromCart } = useCart();

//   const [order, setOrder] = useState(null);
//   const [paymentMethod, setPaymentMethod] = useState("cod");
//   const [transactionId, setTransactionId] = useState("");
//   const [paymentScreenshot, setPaymentScreenshot] = useState(null);

//   const itemCount = items.reduce((total, item) => total + item.quantity, 0);

//   const isOnlinePayment = paymentMethod !== "cod";

//   function handlePaymentChange(method) {
//     setPaymentMethod(method);
//     setTransactionId("");
//     setPaymentScreenshot(null);
//   }

//   function handleScreenshotChange(event) {
//     const file = event.target.files?.[0];

//     if (!file) return;

//     if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
//       alert("Please upload a JPG, PNG or WEBP image.");
//       event.target.value = "";
//       return;
//     }

//     if (file.size > 5 * 1024 * 1024) {
//       alert("Screenshot must be smaller than 5 MB.");
//       event.target.value = "";
//       return;
//     }

//     setPaymentScreenshot(file);
//   }

//   function handleSubmit(event) {
//     event.preventDefault();

//     if (!items.length) return;

//     if (isOnlinePayment && !transactionId.trim()) {
//       alert("Please enter your transaction ID.");
//       return;
//     }

//     if (isOnlinePayment && !paymentScreenshot) {
//       alert("Please upload your payment screenshot.");
//       return;
//     }

//     const formData = new FormData(event.currentTarget);

//     const orderDetails = {
//       reference: `KC-${Date.now().toString().slice(-8)}`,

//       customer: {
//         fullName: formData.get("fullName"),
//         email: formData.get("email"),
//         phone: formData.get("phone"),
//         address: formData.get("address"),
//         city: formData.get("city"),
//         postalCode: formData.get("postalCode"),
//         notes: formData.get("notes"),
//       },

//       items: items.map(({ product, quantity }) => ({
//         id: product.id,
//         name: product.name,
//         price: Number(product.price),
//         quantity,
//         size: product.selectedSize || "",
//         color: product.selectedColor || "",
//       })),

//       payment: {
//         method: paymentMethod,
//         accountName: isOnlinePayment
//           ? PAYMENT_ACCOUNTS[paymentMethod].accountName
//           : null,
//         transactionId: isOnlinePayment ? transactionId.trim() : null,
//         screenshot: paymentScreenshot,
//         screenshotName: paymentScreenshot?.name || null,
//         status: isOnlinePayment ? "pending_verification" : "pending",
//       },

//       orderStatus: "pending",
//       subtotal,
//       total: subtotal,
//       createdAt: new Date().toISOString(),
//     };

//     setOrder(orderDetails);

//     [...new Set(items.map(({ product }) => product.id))].forEach((id) =>
//       removeFromCart(id),
//     );
//   }

//   /* ORDER CONFIRMATION */

//   if (order) {
//     const onlinePayment = order.payment.method !== "cod";

//     return (
//       <main className="min-h-screen bg-[#FCFAF6] px-5 py-16 text-[#49372D] sm:px-8 sm:py-24">
//         <motion.div
//           initial={{ opacity: 0, y: 25 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.7 }}
//           className="mx-auto max-w-2xl text-center"
//         >
//           <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#E8D5D0]">
//             <CheckCircle2 size={38} strokeWidth={1.3} />
//           </div>

//           <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#B98E86]">
//             K.Collection · Order
//           </p>

//           <h1 className="mt-4 font-serif text-5xl sm:text-6xl">
//             Thank you<span className="text-[#B98E86]">.</span>
//           </h1>

//           <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-[#49372D]/65">
//             Your order details have been prepared. Thank you for choosing
//             K.Collection.
//           </p>

//           <div className="mt-10 border border-[#B98E86]/30 bg-[#F5F0E8] p-6 text-left sm:p-8">
//             <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#B98E86]/25 pb-5">
//               <div>
//                 <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#B98E86]">
//                   Reference number
//                 </p>
//                 <p className="mt-2 font-serif text-xl">{order.reference}</p>
//               </div>

//               <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#49372D]/65">
//                 <Check size={14} />
//                 Prepared
//               </span>
//             </div>

//             {/* Payment confirmation */}
//             <div className="mt-5 border border-[#B98E86]/25 bg-[#FCFAF6] p-4">
//               <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#B98E86]">
//                 Payment method
//               </p>

//               <p className="mt-2 text-sm font-semibold">
//                 {onlinePayment
//                   ? PAYMENT_ACCOUNTS[order.payment.method].title
//                   : "Cash on Delivery"}
//               </p>

//               {order.payment.transactionId && (
//                 <p className="mt-2 break-all text-xs text-[#49372D]/65">
//                   Transaction ID: {order.payment.transactionId}
//                 </p>
//               )}

//               {order.payment.screenshotName && (
//                 <p className="mt-2 break-all text-xs text-[#49372D]/65">
//                   Screenshot: {order.payment.screenshotName}
//                 </p>
//               )}

//               <p className="mt-3 text-xs font-medium text-[#B98E86]">
//                 {onlinePayment
//                   ? "Payment pending admin verification"
//                   : "Order pending confirmation"}
//               </p>
//             </div>

//             {/* Ordered products */}
//             <div className="space-y-4 py-6">
//               {order.items.map((item, index) => (
//                 <div
//                   key={`${item.id}-${item.size}-${index}`}
//                   className="flex justify-between gap-4 text-sm"
//                 >
//                   <div>
//                     <p className="font-medium">{item.name}</p>
//                     <p className="mt-1 text-xs text-[#49372D]/55">
//                       {item.size && `Size ${item.size} · `}
//                       Qty: {item.quantity}
//                     </p>
//                   </div>

//                   <p className="shrink-0 tabular-nums">
//                     {formatPrice(item.price * item.quantity)}
//                   </p>
//                 </div>
//               ))}
//             </div>

//             <div className="flex justify-between border-t border-[#B98E86]/25 pt-5">
//               <span className="font-serif text-xl">Total</span>
//               <strong>{formatPrice(order.total)}</strong>
//             </div>

//             <div className="mt-6 border border-[#B98E86]/25 bg-[#FCFAF6] p-4">
//               <p className="text-xs font-semibold">Frontend order preview</p>
//               <p className="mt-2 text-xs leading-6 text-[#49372D]/65">
//                 This order is currently stored only in this page session. It has
//                 not been submitted to a database or reviewed by an admin yet.
//               </p>
//             </div>
//           </div>

//           <Link
//             href="/shop"
//             className="group mt-9 inline-flex min-h-13 items-center justify-center gap-4 bg-[#49372D] px-8 py-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-[#FCFAF6] transition hover:bg-[#B98E86]"
//           >
//             Continue shopping
//             <ArrowRight
//               size={16}
//               className="transition-transform group-hover:translate-x-1"
//             />
//           </Link>
//         </motion.div>
//       </main>
//     );
//   }

//   /* EMPTY CART */

//   if (!items.length) {
//     return (
//       <main className="flex min-h-[70vh] items-center justify-center bg-[#FCFAF6] px-5 py-20 text-center text-[#49372D]">
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           className="max-w-md"
//         >
//           <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#E8D5D0]/60">
//             <ShoppingBag size={30} strokeWidth={1.3} />
//           </div>

//           <h1 className="mt-7 font-serif text-4xl">Your bag is empty.</h1>

//           <p className="mt-4 text-sm leading-7 text-[#49372D]/65">
//             Add something beautiful to your bag before continuing.
//           </p>

//           <Link
//             href="/shop"
//             className="mt-8 inline-flex min-h-12 items-center gap-3 bg-[#49372D] px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FCFAF6] transition hover:bg-[#B98E86]"
//           >
//             Explore collection
//             <ArrowRight size={16} />
//           </Link>
//         </motion.div>
//       </main>
//     );
//   }

//   return (
//     <main className="min-h-screen bg-[#FCFAF6] text-[#49372D]">
//       <section className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-10 lg:pt-20">
//         {/* HEADER */}

//         <div className="mb-10 border-b border-[#B98E86]/25 pb-7 sm:mb-12 sm:pb-9">
//           <Link
//             href="/cart"
//             className="group inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B98E86] transition hover:text-[#49372D]"
//           >
//             <ArrowLeft
//               size={15}
//               className="transition-transform group-hover:-translate-x-1"
//             />
//             Back to your bag
//           </Link>

//           <div className="mt-7">
//             <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#B98E86]">
//               K.Collection · Almost yours
//             </p>

//             <h1 className="font-serif text-5xl leading-none tracking-tight sm:text-6xl lg:text-7xl">
//               Checkout<span className="text-[#B98E86]">.</span>
//             </h1>

//             <p className="mt-4 text-sm text-[#49372D]/60">
//               Your details, delivery and payment.
//             </p>
//           </div>
//         </div>

//         <div className="grid items-start gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
//           {/* CHECKOUT FORM */}

//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.6 }}
//             className="min-w-0"
//           >
//             <form onSubmit={handleSubmit} className="space-y-10">
//               {/* CONTACT */}

//               <section>
//                 <div className="mb-6 flex items-center gap-3">
//                   <span className="grid h-10 w-10 place-items-center rounded-full bg-[#E8D5D0]">
//                     <UserRound size={18} strokeWidth={1.5} />
//                   </span>

//                   <div>
//                     <h2 className="font-serif text-2xl">Contact information</h2>
//                     <p className="mt-1 text-xs text-[#49372D]/55">
//                       Your details for order communication.
//                     </p>
//                   </div>
//                 </div>

//                 <div className="grid gap-5 sm:grid-cols-2">
//                   <FormField
//                     label="Full name"
//                     name="fullName"
//                     placeholder="Your full name"
//                     icon={UserRound}
//                     required
//                     autoComplete="name"
//                   />

//                   <FormField
//                     label="Email address"
//                     name="email"
//                     type="email"
//                     placeholder="you@example.com"
//                     icon={Mail}
//                     required
//                     autoComplete="email"
//                   />

//                   <div className="sm:col-span-2">
//                     <FormField
//                       label="Phone number"
//                       name="phone"
//                       type="tel"
//                       placeholder="03XX XXXXXXX"
//                       icon={Phone}
//                       required
//                       autoComplete="tel"
//                     />
//                   </div>
//                 </div>
//               </section>

//               {/* DELIVERY */}

//               <section>
//                 <div className="mb-6 flex items-center gap-3">
//                   <span className="grid h-10 w-10 place-items-center rounded-full bg-[#E8D5D0]">
//                     <MapPin size={18} strokeWidth={1.5} />
//                   </span>

//                   <div>
//                     <h2 className="font-serif text-2xl">Delivery details</h2>
//                     <p className="mt-1 text-xs text-[#49372D]/55">
//                       Where should we send your selection?
//                     </p>
//                   </div>
//                 </div>

//                 <div className="grid gap-5 sm:grid-cols-2">
//                   <div className="sm:col-span-2">
//                     <FormField
//                       label="Street address"
//                       name="address"
//                       placeholder="House number, street and area"
//                       icon={MapPin}
//                       required
//                       autoComplete="street-address"
//                     />
//                   </div>

//                   <FormField
//                     label="City"
//                     name="city"
//                     placeholder="Your city"
//                     required
//                     autoComplete="address-level2"
//                   />

//                   <FormField
//                     label="Postal code"
//                     name="postalCode"
//                     placeholder="Postal code (optional)"
//                     autoComplete="postal-code"
//                   />

//                   <div className="sm:col-span-2">
//                     <label className="grid gap-2">
//                       <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">
//                         Additional delivery instructions
//                         <span className="ml-2 font-normal normal-case tracking-normal text-[#49372D]/45">
//                           Optional
//                         </span>
//                       </span>

//                       <textarea
//                         name="notes"
//                         rows={3}
//                         placeholder="Anything we should know about your delivery?"
//                         className="w-full resize-y border border-[#B98E86]/35 bg-[#F5F0E8] px-4 py-3 text-sm outline-none transition placeholder:text-[#49372D]/35 focus:border-[#49372D]"
//                       />
//                     </label>
//                   </div>
//                 </div>
//               </section>

//               {/* PAYMENT METHODS */}

//               <section>
//                 <div className="mb-6 flex items-center gap-3">
//                   <span className="grid h-10 w-10 place-items-center rounded-full bg-[#E8D5D0]">
//                     <LockKeyhole size={18} strokeWidth={1.5} />
//                   </span>

//                   <div>
//                     <h2 className="font-serif text-2xl">Payment method</h2>
//                     <p className="mt-1 text-xs text-[#49372D]/55">
//                       Select your preferred payment option.
//                     </p>
//                   </div>
//                 </div>

//                 <div className="grid gap-3 sm:grid-cols-2">
//                   {PAYMENT_METHODS.map(({ id, title, description, Icon }) => (
//                     <label
//                       key={id}
//                       className={`flex cursor-pointer items-start gap-3 border p-4 transition duration-300 ${
//                         paymentMethod === id
//                           ? "border-[#49372D] bg-[#E8D5D0]/40"
//                           : "border-[#B98E86]/30 bg-[#F5F0E8] hover:border-[#49372D]/50"
//                       }`}
//                     >
//                       <input
//                         type="radio"
//                         name="paymentMethod"
//                         value={id}
//                         checked={paymentMethod === id}
//                         onChange={() => handlePaymentChange(id)}
//                         className="mt-1 accent-[#49372D]"
//                       />

//                       <Icon
//                         size={20}
//                         strokeWidth={1.5}
//                         className="mt-0.5 shrink-0 text-[#B98E86]"
//                       />

//                       <span className="min-w-0">
//                         <span className="block text-sm font-semibold">
//                           {title}
//                         </span>
//                         <span className="mt-1 block text-xs leading-5 text-[#49372D]/60">
//                           {description}
//                         </span>
//                       </span>

//                       {paymentMethod === id && (
//                         <CheckCircle2
//                           size={17}
//                           className="ml-auto shrink-0 text-[#B98E86]"
//                         />
//                       )}
//                     </label>
//                   ))}
//                 </div>

//                 {/* COD DETAILS */}

//                 {paymentMethod === "cod" && (
//                   <div className="mt-4 border border-[#B98E86]/30 bg-[#F5F0E8] p-5">
//                     <p className="text-sm font-semibold">
//                       Cash on Delivery selected
//                     </p>
//                     <p className="mt-2 text-xs leading-6 text-[#49372D]/65">
//                       Pay when your order is delivered. No transaction ID or
//                       screenshot is required.
//                     </p>
//                   </div>
//                 )}

//                 {/* ONLINE PAYMENT DETAILS */}

//                 {isOnlinePayment && (
//                   <div className="mt-6 border border-[#B98E86]/30 bg-[#F5F0E8] p-5 sm:p-6">
//                     <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B98E86]">
//                       Payment instructions
//                     </p>

//                     <h3 className="mt-2 font-serif text-2xl">
//                       {PAYMENT_ACCOUNTS[paymentMethod].title}
//                     </h3>

//                     <div className="mt-5 space-y-4 border-y border-[#B98E86]/25 py-5 text-sm">
//                       <AccountRow
//                         label="Account holder"
//                         value={PAYMENT_ACCOUNTS[paymentMethod].accountName}
//                       />

//                       {paymentMethod === "bank" && (
//                         <AccountRow
//                           label="Bank name"
//                           value={PAYMENT_ACCOUNTS.bank.bankName}
//                         />
//                       )}

//                       <AccountRow
//                         label="Account number"
//                         value={PAYMENT_ACCOUNTS[paymentMethod].accountNumber}
//                       />

//                       {paymentMethod === "bank" && (
//                         <AccountRow
//                           label="IBAN"
//                           value={PAYMENT_ACCOUNTS.bank.iban}
//                         />
//                       )}

//                       <div className="flex justify-between gap-3 border-t border-[#B98E86]/25 pt-4">
//                         <span className="text-[#49372D]/60">
//                           Amount to transfer
//                         </span>
//                         <strong>{formatPrice(subtotal)}</strong>
//                       </div>
//                     </div>

//                     <p className="mt-4 text-xs leading-6 text-[#49372D]/65">
//                       Transfer the exact amount to the account above. After
//                       payment, enter your transaction ID and upload your payment
//                       screenshot.
//                     </p>

//                     {/* TRANSACTION ID */}

//                     <div className="mt-6">
//                       <label
//                         htmlFor="transactionId"
//                         className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em]"
//                       >
//                         Transaction ID *
//                       </label>

//                       <input
//                         id="transactionId"
//                         type="text"
//                         value={transactionId}
//                         onChange={(event) =>
//                           setTransactionId(event.target.value)
//                         }
//                         placeholder="Enter your transaction ID"
//                         required
//                         className="min-h-12 w-full border border-[#B98E86]/35 bg-[#FCFAF6] px-4 text-sm outline-none transition focus:border-[#49372D]"
//                       />
//                     </div>

//                     {/* SCREENSHOT */}

//                     <div className="mt-5">
//                       <label
//                         htmlFor="paymentScreenshot"
//                         className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em]"
//                       >
//                         Payment screenshot *
//                       </label>

//                       <label
//                         htmlFor="paymentScreenshot"
//                         className="flex min-h-32 cursor-pointer flex-col items-center justify-center border border-dashed border-[#B98E86]/50 bg-[#FCFAF6] p-5 text-center transition hover:border-[#49372D]"
//                       >
//                         <Upload
//                           size={24}
//                           strokeWidth={1.4}
//                           className="text-[#B98E86]"
//                         />

//                         <span className="mt-3 break-all text-sm font-medium">
//                           {paymentScreenshot
//                             ? paymentScreenshot.name
//                             : "Choose payment screenshot"}
//                         </span>

//                         <span className="mt-1 text-[11px] text-[#49372D]/50">
//                           JPG, PNG or WEBP · Maximum 5 MB
//                         </span>

//                         <input
//                           key={paymentScreenshot ? "selected" : "empty"}
//                           id="paymentScreenshot"
//                           type="file"
//                           accept="image/jpeg,image/png,image/webp"
//                           required
//                           onChange={handleScreenshotChange}
//                           className="sr-only"
//                         />
//                       </label>

//                       {paymentScreenshot && (
//                         <button
//                           type="button"
//                           onClick={() => setPaymentScreenshot(null)}
//                           className="mt-3 inline-flex items-center gap-2 text-xs text-[#B98E86] transition hover:text-[#49372D]"
//                         >
//                           <Trash2 size={13} />
//                           Remove screenshot
//                         </button>
//                       )}
//                     </div>

//                     <p className="mt-5 border-t border-[#B98E86]/25 pt-4 text-xs leading-6 text-[#49372D]/60">
//                       Payment will remain pending until our admin verifies your
//                       transaction.
//                     </p>
//                   </div>
//                 )}
//               </section>

//               {/* SUBMIT */}

//               <button
//                 type="submit"
//                 className="group flex min-h-[56px] w-full items-center justify-center gap-3 bg-[#49372D] px-6 text-[10px] font-semibold uppercase tracking-[0.17em] text-[#FCFAF6] transition-all duration-300 hover:bg-[#B98E86] sm:w-auto sm:min-w-[260px]"
//               >
//                 {isOnlinePayment
//                   ? "Submit payment for verification"
//                   : "Place COD order"}

//                 <ArrowRight
//                   size={17}
//                   className="transition-transform duration-300 group-hover:translate-x-1"
//                 />
//               </button>

//               <p className="text-[10px] leading-5 text-[#49372D]/50">
//                 By continuing, you confirm that your contact and delivery
//                 information is correct.
//               </p>
//             </form>
//           </motion.div>

//           {/* ORDER SUMMARY */}

//           <motion.aside
//             initial={{ opacity: 0, y: 25 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.7, delay: 0.15 }}
//             className="h-fit border border-[#B98E86]/30 bg-[#F5F0E8] p-5 sm:p-7 lg:sticky lg:top-24"
//           >
//             <div className="flex items-center justify-between gap-3">
//               <div>
//                 <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B98E86]">
//                   K.Collection
//                 </p>
//                 <h2 className="mt-2 font-serif text-3xl">Your order</h2>
//               </div>

//               <span className="grid h-11 w-11 place-items-center rounded-full bg-[#E8D5D0]">
//                 <ShoppingBag size={19} />
//               </span>
//             </div>

//             <p className="mt-3 text-xs text-[#49372D]/55">
//               {itemCount} {itemCount === 1 ? "item" : "items"} in your bag
//             </p>

//             <div className="mt-6 divide-y divide-[#B98E86]/25 border-y border-[#B98E86]/25">
//               {items.map(({ product, quantity }, index) => (
//                 <div
//                   key={`${product.id}-${product.selectedSize || ""}-${index}`}
//                   className="flex justify-between gap-4 py-4"
//                 >
//                   <div className="min-w-0">
//                     <p className="font-serif text-lg leading-snug">
//                       {product.name}
//                     </p>

//                     <p className="mt-1 text-[11px] text-[#49372D]/60">
//                       Qty: {quantity}
//                       {product.selectedSize &&
//                         ` · Size ${product.selectedSize}`}
//                     </p>
//                   </div>

//                   <p className="shrink-0 pt-1 text-sm font-medium tabular-nums">
//                     {formatPrice(Number(product.price) * quantity)}
//                   </p>
//                 </div>
//               ))}
//             </div>

//             <div className="mt-6 space-y-4 text-sm">
//               <div className="flex justify-between gap-3">
//                 <span className="text-[#49372D]/60">Subtotal</span>
//                 <span className="font-medium">{formatPrice(subtotal)}</span>
//               </div>

//               <div className="flex justify-between gap-3">
//                 <span className="text-[#49372D]/60">Shipping</span>
//                 <span className="text-xs text-[#49372D]/60">
//                   Confirmed separately
//                 </span>
//               </div>
//             </div>

//             <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#B98E86]/30 pt-5">
//               <span className="font-serif text-xl">Estimated total</span>
//               <span className="text-lg font-semibold tabular-nums">
//                 {formatPrice(subtotal)}
//               </span>
//             </div>

//             <p className="mt-3 text-[10px] leading-5 text-[#49372D]/50">
//               Shipping and applicable charges are not included.
//             </p>

//             <Link
//               href="/cart"
//               className="mt-6 flex min-h-11 items-center justify-center gap-2 border border-[#B98E86]/45 text-[10px] font-semibold uppercase tracking-[0.15em] transition hover:bg-[#E8D5D0]/50"
//             >
//               <ArrowLeft size={14} />
//               Edit your bag
//             </Link>

//             <div className="mt-6 flex items-center gap-3 border-t border-[#B98E86]/25 pt-5">
//               <Truck
//                 size={18}
//                 className="shrink-0 text-[#B98E86]"
//                 strokeWidth={1.5}
//               />
//               <p className="text-[10px] leading-5 text-[#49372D]/60">
//                 Delivery details will be reviewed with your order.
//               </p>
//             </div>
//           </motion.aside>
//         </div>
//       </section>
//     </main>
//   );
// }

// /* REUSABLE INPUT */

// function FormField({
//   label,
//   name,
//   type = "text",
//   placeholder,
//   icon: Icon,
//   required = false,
//   autoComplete,
// }) {
//   return (
//     <label className="grid min-w-0 gap-2">
//       <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">
//         {label}
//         {required && <span className="ml-1 text-[#B98E86]">*</span>}
//       </span>

//       <span className="flex min-h-[52px] items-center gap-3 border border-[#B98E86]/35 bg-[#F5F0E8] px-4 transition-all duration-300 focus-within:border-[#49372D]">
//         {Icon && (
//           <Icon
//             size={17}
//             strokeWidth={1.5}
//             className="shrink-0 text-[#B98E86]"
//           />
//         )}

//         <input
//           name={name}
//           type={type}
//           required={required}
//           autoComplete={autoComplete}
//           placeholder={placeholder}
//           className="h-full w-full min-w-0 bg-transparent py-3 text-sm text-[#49372D] outline-none placeholder:text-[#49372D]/35"
//         />
//       </span>
//     </label>
//   );
// }

// /* PAYMENT ACCOUNT ROW */

// function AccountRow({ label, value }) {
//   return (
//     <div className="flex flex-wrap justify-between gap-2">
//       <span className="text-[#49372D]/60">{label}</span>
//       <strong className="break-all text-right">{value}</strong>
//     </div>
//   );
// }

"use client";

import { useRef, useState } from "react";
import Link from "../lib/next-link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  MapPin,
  ShoppingBag,
  UserRound,
  Mail,
  Phone,
  Truck,
  AlertCircle,
} from "lucide-react";

import { useCart } from "../../context/CartContext";
import { formatPrice } from "../../lib/utils";
import PaymentSection from "./PaymentSection";
import { getOrderStatusLabel } from "../lib/order-update.mjs";

export default function CheckoutPage() {
  const { items, subtotal, removeFromCart } = useCart();

  const [order, setOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const idempotencyKey = useRef("");

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  function clearFieldError(fieldName) {
    setErrors((prev) => {
      if (!prev[fieldName]) return prev;
      const next = { ...prev };
      delete next[fieldName];
      return next;
    });
  }

  function validateForm(formData) {
    const nextErrors = {};

    const fullName = String(formData.get("fullName") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const address = String(formData.get("address") || "").trim();
    const city = String(formData.get("city") || "").trim();

    if (!fullName) {
      nextErrors.fullName = "Full name is required.";
    }

    if (!email) {
      nextErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!phone) {
      nextErrors.phone = "Phone number is required.";
    }

    if (!address) {
      nextErrors.address = "Complete delivery address is required.";
    }

    if (!city) {
      nextErrors.city = "City is required.";
    }

    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!items.length || isSubmitting) return;

    const formData = new FormData(event.currentTarget);
    const validationErrors = validateForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitError("");
    setIsSubmitting(true);

    try {
      if (!idempotencyKey.current) {
        idempotencyKey.current = window.crypto.randomUUID();
      }

      const payload = {
        customer: {
          fullName: String(formData.get("fullName") || "").trim(),
          email: String(formData.get("email") || "").trim(),
          phone: String(formData.get("phone") || "").trim(),
          address: String(formData.get("address") || "").trim(),
          city: String(formData.get("city") || "").trim(),
          postalCode: String(formData.get("postalCode") || "").trim(),
          notes: String(formData.get("notes") || "").trim(),
        },
        items: items.map(({ product, quantity }) => ({
          productId: product.id,
          quantity,
          size: product.selectedSize || "",
          color:
            typeof product.selectedColor === "string"
              ? product.selectedColor
              : product.selectedColor?.name || "",
        })),
        payment: { method: paymentMethod },
      };

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey.current,
        },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.order) {
        throw new Error(result.error || "Unable to submit your order.");
      }

      const savedOrder = result.order;
      const orderDetails = {
        ...savedOrder,
        reference: savedOrder.trackingId,
        orderStatus: savedOrder.status,
        subtotal: savedOrder.pricing.subtotal,
        payment: {
          ...savedOrder.payment,
          methodTitle: "Cash on Delivery",
        },
        items: savedOrder.items.map((item) => ({
          ...item,
          id: item.productId,
          price: item.unitPrice,
        })),
        pricing: {
          ...savedOrder.pricing,
          shippingNote: "Confirmed separately",
        },
      };

      setOrder(orderDetails);
      idempotencyKey.current = "";
      [...new Set(items.map(({ product }) => product.id))].forEach((id) =>
        removeFromCart(id),
      );
    } catch (error) {
      setSubmitError(error.message || "Unable to submit your order.");
    } finally {
      setIsSubmitting(false);
    }
  }

  /* ORDER CONFIRMATION */

  if (order) {
    return (
      <main className="min-h-screen overflow-x-clip bg-[#FCFAF6] px-4 py-14 text-[#49372D] sm:px-8 sm:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-2xl text-center"
        >
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#E8D5D0] text-[#49372D]">
            <CheckCircle2 size={38} strokeWidth={1.3} />
          </div>

          <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#B98E86]">
            K.Collection · Order Confirmation
          </p>

          <h1 className="mt-4 font-serif text-5xl tracking-tight sm:text-6xl">
            Thank you<span className="text-[#B98E86]">.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#49372D]/70">
            Your order has been saved. Keep your tracking ID to follow delivery
            progress.
          </p>

          <div className="mt-10 border border-[#B98E86]/35 bg-[#F5F0E8] p-5 text-left sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#B98E86]/25 pb-5">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#B98E86]">
                  Tracking ID
                </p>
                <p className="mt-1.5 font-serif text-2xl">{order.reference}</p>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#B98E86]">
                  Order Status
                </p>
                <span className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#49372D]">
                  <Check size={14} />
                  {getOrderStatusLabel(order.orderStatus)}
                </span>
              </div>
            </div>

            {/* Customer & Delivery Details */}
            <div className="mt-5 border border-[#B98E86]/25 bg-[#FCFAF6] p-4">
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#B98E86]">
                Customer & Delivery
              </p>
              <p className="mt-2 text-sm font-semibold">
                {order.customer.fullName}
              </p>
              <p className="mt-1 break-all text-xs text-[#49372D]/70">
                {order.customer.email} · {order.customer.phone}
              </p>
              <p className="mt-1.5 text-xs leading-5 text-[#49372D]/75">
                {order.customer.address}, {order.customer.city}
                {order.customer.postalCode
                  ? ` (${order.customer.postalCode})`
                  : ""}
              </p>
              {order.customer.notes && (
                <p className="mt-1.5 text-xs text-[#49372D]/60">
                  Note: {order.customer.notes}
                </p>
              )}
            </div>

            {/* Payment Status & Verification */}
            <div className="mt-4 border border-[#B98E86]/25 bg-[#FCFAF6] p-4">
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#B98E86]">
                Payment Details
              </p>

              <p className="mt-2 text-sm font-semibold">
                {order.payment.methodTitle}
              </p>

              <p className="mt-2 text-xs font-semibold text-[#B98E86]">
                Payment Status: Due on delivery
              </p>
            </div>

            {/* Ordered Items */}
            <div className="divide-y divide-[#B98E86]/25 py-5">
              {order.items.map((item, index) => (
                <div
                  key={`${item.id}-${item.size}-${index}`}
                  className="flex items-center justify-between gap-4 py-3.5 text-sm"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-14 w-12 shrink-0 border border-[#B98E86]/25 object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-medium">{item.name}</p>
                      <p className="mt-1 text-xs text-[#49372D]/60">
                        {item.size ? `Size: ${item.size} · ` : ""}
                        Qty: {item.quantity} · {formatPrice(item.price)} each
                      </p>
                    </div>
                  </div>

                  <p className="shrink-0 font-medium tabular-nums">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-[#B98E86]/25 pt-4 text-sm">
              <div className="flex justify-between gap-3 text-[#49372D]/70">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatPrice(order.subtotal)}
                </span>
              </div>
              <div className="flex justify-between gap-3 text-[#49372D]/70">
                <span>Shipping</span>
                <span>{order.pricing.shippingNote}</span>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-[#B98E86]/25 pt-4">
                <span className="font-serif text-xl">Total</span>
                <strong className="text-lg tabular-nums">
                  {formatPrice(order.total)}
                </strong>
              </div>
            </div>

            <div className="mt-6 border border-[#B98E86]/30 bg-[#FCFAF6] p-4">
              <p className="text-xs font-semibold text-[#49372D]">
                Order saved
              </p>
              <p className="mt-1.5 text-xs leading-6 text-[#49372D]/65">
                Your order has been recorded. Payment is due when your order is
                delivered.
              </p>
            </div>
          </div>

          <Link
            href={`/track-order?trackingId=${encodeURIComponent(order.reference)}`}
            className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 border border-[#49372D]/25 px-6 text-[10px] font-semibold uppercase tracking-[0.15em] transition hover:bg-[#E8D5D0]"
          >
            Track this order
            <Truck size={15} />
          </Link>

          <Link
            href="/shop"
            className="group mt-9 inline-flex min-h-13 items-center justify-center gap-4 bg-[#49372D] px-8 py-4 text-[10px] font-semibold uppercase tracking-[0.17em] text-[#FCFAF6] transition hover:bg-[#B98E86]"
          >
            Continue shopping
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </motion.div>
      </main>
    );
  }

  /* EMPTY CART */

  if (!items.length) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center overflow-x-clip bg-[#FCFAF6] px-4 py-20 text-center text-[#49372D]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-md"
        >
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#E8D5D0]/65">
            <ShoppingBag size={30} strokeWidth={1.3} />
          </div>

          <h1 className="mt-7 font-serif text-4xl">Your bag is empty.</h1>

          <p className="mt-4 text-sm leading-7 text-[#49372D]/65">
            Add pieces from K.Collection to your bag before checking out.
          </p>

          <Link
            href="/shop"
            className="mt-8 inline-flex min-h-12 items-center gap-3 bg-[#49372D] px-7 py-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FCFAF6] transition hover:bg-[#B98E86]"
          >
            Explore collection
            <ArrowRight size={16} />
          </Link>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="min-h-screen overflow-x-clip bg-[#FCFAF6] text-[#49372D]">
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-10 lg:pt-20">
        {/* HEADER */}

        <div className="mb-10 border-b border-[#B98E86]/25 pb-7 sm:mb-12 sm:pb-9">
          <Link
            href="/cart"
            className="group inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B98E86] transition hover:text-[#49372D]"
          >
            <ArrowLeft
              size={15}
              className="transition-transform group-hover:-translate-x-1"
            />
            Back to your bag
          </Link>

          <div className="mt-7">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#B98E86]">
              K.Collection · Luxury Checkout
            </p>

            <h1 className="font-serif text-5xl leading-none tracking-tight sm:text-6xl lg:text-7xl">
              Checkout<span className="text-[#B98E86]">.</span>
            </h1>

            <p className="mt-4 text-sm text-[#49372D]/65">
              Enter your contact information, delivery address, and payment
              details.
            </p>
          </div>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-[1fr_400px] lg:gap-12">
          {/* CHECKOUT FORM */}

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="min-w-0"
          >
            <form onSubmit={handleSubmit} noValidate className="space-y-10">
              {/* 1. CUSTOMER INFORMATION & DELIVERY */}

              <section aria-labelledby="customer-info-heading">
                <div className="mb-6 flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#E8D5D0]">
                    <UserRound size={18} strokeWidth={1.5} />
                  </span>

                  <div>
                    <h2
                      id="customer-info-heading"
                      className="font-serif text-2xl"
                    >
                      Customer information
                    </h2>
                    <p className="mt-1 text-xs text-[#49372D]/60">
                      Required for order updates and delivery dispatch.
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField
                    label="Full Name"
                    name="fullName"
                    placeholder="Enter your full name"
                    icon={UserRound}
                    required
                    autoComplete="name"
                    error={errors.fullName}
                    onChange={() => clearFieldError("fullName")}
                  />

                  <FormField
                    label="Email Address"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    icon={Mail}
                    required
                    autoComplete="email"
                    error={errors.email}
                    onChange={() => clearFieldError("email")}
                  />

                  <div className="sm:col-span-2">
                    <FormField
                      label="Phone Number"
                      name="phone"
                      type="tel"
                      placeholder="03XX XXXXXXX"
                      icon={Phone}
                      required
                      autoComplete="tel"
                      error={errors.phone}
                      onChange={() => clearFieldError("phone")}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <FormField
                      label="Complete Delivery Address"
                      name="address"
                      placeholder="House/apartment number, street, sector/area, and landmarks"
                      icon={MapPin}
                      required
                      autoComplete="street-address"
                      error={errors.address}
                      onChange={() => clearFieldError("address")}
                    />
                  </div>

                  <FormField
                    label="City"
                    name="city"
                    placeholder="Enter your city"
                    icon={MapPin}
                    required
                    autoComplete="address-level2"
                    error={errors.city}
                    onChange={() => clearFieldError("city")}
                  />

                  <FormField
                    label="Postal Code"
                    name="postalCode"
                    placeholder="Optional"
                    autoComplete="postal-code"
                  />

                  <div className="sm:col-span-2">
                    <label htmlFor="delivery-notes" className="grid gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">
                        Delivery Notes
                        <span className="ml-2 font-normal normal-case tracking-normal text-[#49372D]/50">
                          Optional
                        </span>
                      </span>

                      <textarea
                        id="delivery-notes"
                        name="notes"
                        rows={3}
                        placeholder="Any special delivery instructions"
                        className="w-full resize-y border border-[#B98E86]/35 bg-[#F5F0E8] px-4 py-3 text-sm text-[#49372D] outline-none transition placeholder:text-[#49372D]/40 focus:border-[#49372D]"
                      />
                    </label>
                  </div>
                </div>
              </section>

              {/* 2. PAYMENT METHODS */}

              <PaymentSection
                paymentMethod={paymentMethod}
                setPaymentMethod={setPaymentMethod}
              />

              {/* SUBMIT */}

              <div className="space-y-3 pt-1">
                {submitError && (
                  <p
                    role="alert"
                    className="border border-red-300 bg-red-50 px-4 py-3 text-xs leading-5 text-red-900"
                  >
                    {submitError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group flex min-h-14 w-full items-center justify-center gap-3 bg-[#49372D] px-6 text-[10px] font-semibold uppercase tracking-[0.17em] text-[#FCFAF6] transition-all duration-300 hover:bg-[#B98E86] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-[280px]"
                >
                  {isSubmitting
                    ? "Submitting order…"
                    : "Place Cash on Delivery Order"}

                  <ArrowRight
                    size={17}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </button>

                <p className="text-[11px] leading-5 text-[#49372D]/60">
                  Your order is saved in K.Collection and receives a private,
                  unpredictable tracking ID.
                </p>
              </div>
            </form>
          </motion.div>

          {/* 5. ORDER SUMMARY */}

          <motion.aside
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            aria-label="Order summary"
            className="h-fit min-w-0 border border-[#B98E86]/35 bg-[#F5F0E8] p-5 sm:p-7 lg:sticky lg:top-24"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B98E86]">
                  K.Collection
                </p>
                <h2 className="mt-1.5 font-serif text-3xl">Order summary</h2>
              </div>

              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#E8D5D0]">
                <ShoppingBag size={19} />
              </span>
            </div>

            <p className="mt-3 text-xs text-[#49372D]/60">
              {itemCount} {itemCount === 1 ? "item" : "items"} in your bag
            </p>

            <div className="mt-6 divide-y divide-[#B98E86]/25 border-y border-[#B98E86]/25">
              {items.map(({ product, quantity }, index) => {
                const unitPrice = Number(product.price);
                const lineTotal = unitPrice * quantity;
                const productImage = product.image || product.images?.[0] || "";

                return (
                  <div
                    key={`${product.id}-${product.selectedSize || ""}-${index}`}
                    className="flex items-start justify-between gap-3.5 py-4"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      {productImage ? (
                        <img
                          src={productImage}
                          alt={product.name}
                          className="h-16 w-14 shrink-0 border border-[#B98E86]/25 object-cover"
                        />
                      ) : (
                        <div className="grid h-16 w-14 shrink-0 place-items-center border border-[#B98E86]/25 bg-[#FCFAF6] text-[10px] text-[#49372D]/45">
                          No img
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="font-serif text-lg leading-snug">
                          {product.name}
                        </p>

                        <p className="mt-1 text-xs text-[#49372D]/65">
                          Size: {product.selectedSize || "Standard"}
                        </p>

                        <p className="mt-0.5 text-xs text-[#49372D]/65">
                          Qty: {quantity} × {formatPrice(unitPrice)}
                        </p>
                      </div>
                    </div>

                    <p className="shrink-0 pt-0.5 text-sm font-semibold tabular-nums">
                      {formatPrice(lineTotal)}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 space-y-3.5 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-[#49372D]/65">Subtotal</span>
                <span className="font-medium tabular-nums">
                  {formatPrice(subtotal)}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-[#49372D]/65">Shipping</span>
                <span className="text-right text-xs text-[#49372D]/70">
                  Confirmed separately
                </span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#B98E86]/30 pt-5">
              <span className="font-serif text-xl">Total</span>
              <span className="text-lg font-semibold tabular-nums">
                {formatPrice(subtotal)}
              </span>
            </div>

            <p className="mt-3 text-[11px] leading-5 text-[#49372D]/55">
              Final delivery charges are confirmed with your order details.
            </p>

            <Link
              href="/cart"
              className="mt-6 flex min-h-11 items-center justify-center gap-2 border border-[#B98E86]/45 text-[10px] font-semibold uppercase tracking-[0.15em] transition hover:bg-[#E8D5D0]/50"
            >
              <ArrowLeft size={14} />
              Edit your bag
            </Link>

            <div className="mt-6 flex items-center gap-3 border-t border-[#B98E86]/25 pt-5">
              <Truck
                size={18}
                className="shrink-0 text-[#B98E86]"
                strokeWidth={1.5}
              />
              <p className="text-[11px] leading-5 text-[#49372D]/65">
                Standard dispatch across supported cities after order
                confirmation.
              </p>
            </div>
          </motion.aside>
        </div>
      </section>
    </main>
  );
}

/* REUSABLE FORM FIELD */

function FormField({
  label,
  name,
  type = "text",
  placeholder,
  icon: Icon,
  required = false,
  autoComplete,
  error,
  onChange,
}) {
  const inputId = `field-${name}`;
  const errorId = `${inputId}-error`;

  return (
    <div className="grid min-w-0 gap-2">
      <label
        htmlFor={inputId}
        className="text-[10px] font-semibold uppercase tracking-[0.16em]"
      >
        {label}
        {required && <span className="ml-1 text-[#B98E86]">*</span>}
      </label>

      <div
        className={`flex min-h-[52px] items-center gap-3 border bg-[#F5F0E8] px-4 transition-all duration-200 ${
          error
            ? "border-red-700"
            : "border-[#B98E86]/35 focus-within:border-[#49372D]"
        }`}
      >
        {Icon && (
          <Icon
            size={17}
            strokeWidth={1.5}
            className="shrink-0 text-[#B98E86]"
          />
        )}

        <input
          id={inputId}
          name={name}
          type={type}
          required={required}
          autoComplete={autoComplete}
          placeholder={placeholder}
          onChange={onChange}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="h-full w-full min-w-0 bg-transparent py-3 text-sm text-[#49372D] outline-none placeholder:text-[#49372D]/40"
        />
      </div>

      {error && <FieldError id={errorId} message={error} />}
    </div>
  );
}

/* VALIDATION ERROR MESSAGE */

function FieldError({ id, message }) {
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700"
    >
      <AlertCircle size={14} className="shrink-0" />
      <span>{message}</span>
    </p>
  );
}

