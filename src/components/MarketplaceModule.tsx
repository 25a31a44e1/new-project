import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Leaf,
  Minus,
  PackageCheck,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { useEcoLoop } from '../context/EcoLoopContext';
import { MarketplaceOrder, OrderStatus, ProductCategory } from '../types/ecoloop';
import { SafeImage, StatusText } from './StatusIndicator';

const CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Planters',
  'Outdoor Furniture',
  'Storage',
  'Architectural Tiles',
  'Home Decor',
];

const ORDER_STATUSES: OrderStatus[] = [
  'Order Confirmed',
  'Preparing Dispatch',
  'In Transit',
  'Delivered',
];

export const MarketplaceModule: React.FC<{
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
}> = ({ cartOpen, setCartOpen }) => {
  const {
    role,
    currentUser,
    products,
    cart,
    orders,
    walletSummary,
    storeCreditDollars,
    addToCart,
    updateCartQty,
    placeOrder,
    updateOrderStatus,
    setActiveModule,
  } = useEcoLoop();

  const [viewMode, setViewMode] = useState<'catalog' | 'orders'>('catalog');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [tokensToApply, setTokensToApply] = useState<number>(0);
  const [customerName, setCustomerName] = useState<string>(currentUser.name);
  const [shippingAddress, setShippingAddress] = useState<string>(
    '418 Willow Terrace, Greenbelt District'
  );
  const [confirmedOrder, setConfirmedOrder] = useState<MarketplaceOrder | null>(null);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.polymerSource.toLowerCase().includes(q)
      );
    });
  }, [products, search, selectedCategory]);

  const cartDetails = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return { ...item, product };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart, products]);

  const subtotal = cartDetails.reduce((s, item) => s + item.product.price * item.quantity, 0);
  const maxTokenDiscountDollars = Math.floor(subtotal * 0.4);
  const maxUsableTokens = Math.min(walletSummary.availableTokens, maxTokenDiscountDollars * 10);
  const appliedTokens = Math.min(tokensToApply, maxUsableTokens);
  const tokenDiscountDollars = Math.floor(appliedTokens / 10);
  const creditApplied = Math.min(storeCreditDollars, Math.max(0, subtotal - tokenDiscountDollars));
  const totalDue = Math.max(0, subtotal - tokenDiscountDollars - creditApplied);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const order = placeOrder({
      customerName: customerName.trim() || currentUser.name,
      shippingAddress: shippingAddress.trim() || 'Metro Greenbelt Pickup Point',
      tokensToApply: appliedTokens,
    });
    if (order) {
      setConfirmedOrder(order);
      setTokensToApply(0);
    }
  };

  return (
    <div className="space-y-6">
      {/* Store Header & Filter Controls */}
      <div className="bg-white rounded-xl border border-[#E1EAE5] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F241B]">
              Recycled Products Marketplace
            </h2>
            <p className="text-xs text-[#526B5E] mt-0.5">
              Every product is manufactured directly from plastic waste recovered through EcoLoop AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-[#F2F6F4] rounded-lg">
              <button
                onClick={() => setViewMode('catalog')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  viewMode === 'catalog'
                    ? 'bg-white text-[#0F241B] shadow-xs'
                    : 'text-[#526B5E] hover:text-[#0F241B]'
                }`}
              >
                Product Catalog ({products.length})
              </button>
              <button
                onClick={() => setViewMode('orders')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  viewMode === 'orders'
                    ? 'bg-white text-[#0F241B] shadow-xs'
                    : 'text-[#526B5E] hover:text-[#0F241B]'
                }`}
              >
                {role === 'admin' ? `Manage Orders (${orders.length})` : `Order History (${orders.length})`}
              </button>
            </div>

            {role === 'admin' && (
              <button
                onClick={() => setActiveModule('studio')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0D281E] text-white text-xs font-semibold hover:bg-[#163D2E]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Product</span>
              </button>
            )}
          </div>
        </div>

        {viewMode === 'catalog' && (
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-[#EDF2EF]">
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#15803D] text-white'
                      : 'bg-[#F4F7F5] text-[#4C6659] hover:bg-[#E7EFEA]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-64">
              <Search className="w-4 h-4 text-[#6B8578] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products or resin..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#D7E4DD] text-xs text-[#0F241B] focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
            </div>
          </div>
        )}
      </div>

      {/* Product Grid */}
      {viewMode === 'catalog' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const outOfStock = product.stock <= 0;
            return (
              <div
                key={product.id}
                className="bg-white rounded-xl border border-[#E1EAE5] overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
              >
                <div>
                  <div className="aspect-[4/3] bg-[#F3F6F4] overflow-hidden">
                    <SafeImage
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#526B5E]">
                      <span>{product.category}</span>
                      <span className="inline-flex items-center gap-1 text-[#15803D] font-medium">
                        <Leaf className="w-3 h-3" />
                        <span>
                          {product.plasticDivertedKg} kg {product.polymerSource}
                        </span>
                      </span>
                    </div>

                    <h3 className="font-display text-base font-bold text-[#0F241B]">
                      {product.name}
                    </h3>

                    <p className="text-xs text-[#526B5E] leading-relaxed line-clamp-2">
                      {product.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-[#EDF2EF] space-y-3">
                  <div className="flex items-baseline justify-between">
                    <span className="font-display text-lg font-bold text-[#0F241B] tabular-nums">
                      ${product.price}
                    </span>
                    <span
                      className={`text-xs font-medium tabular-nums ${
                        outOfStock ? 'text-[#B91C1C]' : 'text-[#526B5E]'
                      }`}
                    >
                      {outOfStock ? 'Out of Stock' : `${product.stock} available`}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => addToCart(product.id, 1)}
                      className="py-2 px-3 rounded-lg border border-[#D7E4DD] hover:bg-[#F3F8F5] disabled:opacity-50 text-xs font-semibold text-[#153024] transition-colors"
                    >
                      Add to Cart
                    </button>
                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => {
                        addToCart(product.id, 1);
                        setCartOpen(true);
                      }}
                      className="py-2 px-3 rounded-lg bg-[#15803D] hover:bg-[#166534] disabled:bg-[#9BB5A8] text-white text-xs font-semibold transition-colors"
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredProducts.length === 0 && (
            <div className="col-span-full bg-white rounded-xl border border-[#E1EAE5] p-12 text-center text-xs text-[#526B5E]">
              <ShoppingBag className="w-7 h-7 mx-auto mb-2 opacity-40" />
              No recycled products match your search criteria.
            </div>
          )}
        </div>
      )}

      {/* Orders & Admin Order Management */}
      {viewMode === 'orders' && (
        <div className="bg-white rounded-xl border border-[#E1EAE5] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#0F241B]">
                {role === 'admin' ? 'Marketplace Order Fulfillment Console' : 'Your Recycled Product Orders'}
              </h3>
              <p className="text-xs text-[#526B5E]">
                Simulated orders placed using EcoLoop Marketplace &amp; EcoToken discounts.
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#EDF2EF]">
            {orders.map((order) => (
              <div
                key={order.id}
                className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-[#0F241B]">{order.id}</span>
                    <StatusText status={order.status} />
                  </div>
                  <div className="text-sm font-medium text-[#153024]">
                    {order.items.map((i) => `${i.quantity}x ${i.productName}`).join(', ')}
                  </div>
                  <div className="text-xs text-[#526B5E]">
                    {order.customerName} · {order.shippingAddress} ·{' '}
                    {new Date(order.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="text-right text-xs">
                    <div className="font-mono font-bold text-sm text-[#0F241B] tabular-nums">
                      ${order.totalPaid}
                    </div>
                    {order.tokenDiscount > 0 && (
                      <div className="text-[#15803D] font-mono text-[11px] tabular-nums">
                        Saved ${order.tokenDiscount} ({order.tokensUsed} pts)
                      </div>
                    )}
                  </div>

                  {role === 'admin' && (
                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateOrderStatus(order.id, e.target.value as OrderStatus)
                      }
                      className="px-3 py-1.5 rounded-lg border border-[#D7E4DD] bg-[#F7FAF8] text-xs font-medium text-[#0F241B]"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Slide-Over Shopping Cart & Simulated Checkout Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setCartOpen(false)}
          />
          <div className="relative w-full max-w-md bg-white h-full z-10 flex flex-col border-l border-[#E1EAE5] shadow-2xl">
            <div className="px-6 py-4 border-b border-[#E1EAE5] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-[#15803D]" />
                <h3 className="font-display text-base font-bold text-[#0F241B]">
                  Your EcoLoop Cart
                </h3>
              </div>
              <button
                onClick={() => {
                  setCartOpen(false);
                  setConfirmedOrder(null);
                }}
                className="p-1.5 rounded-lg hover:bg-[#F3F8F5] text-[#526B5E]"
                aria-label="Close cart drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {confirmedOrder ? (
                <div className="p-5 rounded-xl bg-[#ECFDF3] border border-[#BBF7D0] space-y-3">
                  <div className="flex items-center gap-2 text-[#15803D]">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="font-display font-bold text-base">
                      Order {confirmedOrder.id} Confirmed
                    </span>
                  </div>
                  <p className="text-xs text-[#2D523F] leading-relaxed">
                    Simulated order placed successfully. You can track delivery progress in Marketplace Orders and My Activity.
                  </p>
                  <div className="pt-2 border-t border-[#BBF7D0] text-xs space-y-1">
                    <div className="flex justify-between">
                      <span>Total Paid (Simulated)</span>
                      <strong className="font-mono tabular-nums">${confirmedOrder.totalPaid}</strong>
                    </div>
                    {confirmedOrder.tokenDiscount > 0 && (
                      <div className="flex justify-between text-[#15803D]">
                        <span>EcoToken / Credit Discount</span>
                        <strong className="font-mono tabular-nums">
                          -${confirmedOrder.tokenDiscount}
                        </strong>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      setConfirmedOrder(null);
                      setCartOpen(false);
                      setViewMode('orders');
                    }}
                    className="w-full py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold"
                  >
                    View Order Tracking
                  </button>
                </div>
              ) : cartDetails.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <PackageCheck className="w-8 h-8 text-[#9BB5A8] mx-auto" />
                  <div className="text-sm font-semibold text-[#0F241B]">Your cart is empty</div>
                  <p className="text-xs text-[#526B5E]">
                    Add recycled planters, benches, or storage sets from the marketplace.
                  </p>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-[#EDF2EF]">
                    {cartDetails.map(({ product, quantity }) => (
                      <div key={product.id} className="py-3.5 first:pt-0 flex items-center gap-3">
                        <SafeImage
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-16 h-14 rounded-lg object-cover border border-[#E1EAE5] shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-[#0F241B] truncate">
                            {product.name}
                          </div>
                          <div className="text-xs text-[#526B5E] font-mono tabular-nums">
                            ${product.price} each
                          </div>
                          <div className="flex items-center gap-2 mt-1.5">
                            <button
                              onClick={() => updateCartQty(product.id, quantity - 1)}
                              className="p-1 rounded border border-[#D7E4DD] hover:bg-[#F3F8F5]"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-mono text-xs font-semibold tabular-nums w-5 text-center">
                              {quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateCartQty(product.id, Math.min(product.stock, quantity + 1))
                              }
                              className="p-1 rounded border border-[#D7E4DD] hover:bg-[#F3F8F5]"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => updateCartQty(product.id, 0)}
                              className="ml-auto p-1 text-[#849B8F] hover:text-[#B91C1C]"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* EcoTokens Discount Control */}
                  <div className="p-4 rounded-xl bg-[#F6FAF8] border border-[#DCE8E1] space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0F241B] flex items-center gap-1.5">
                        <Coins className="w-3.5 h-3.5 text-[#15803D]" />
                        <span>Apply EcoTokens (10 pts = $1)</span>
                      </span>
                      <span className="font-mono text-[#15803D] font-bold tabular-nums">
                        {appliedTokens} / {maxUsableTokens} pts
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={maxUsableTokens}
                      step="10"
                      value={appliedTokens}
                      onChange={(e) => setTokensToApply(Number(e.target.value))}
                      className="w-full accent-[#15803D]"
                    />
                    <div className="flex justify-between text-[11px] text-[#526B5E]">
                      <span>Available wallet: {walletSummary.availableTokens} pts</span>
                      <span>Discount: -${tokenDiscountDollars}</span>
                    </div>
                  </div>

                  {/* Simulated Checkout Form */}
                  <form id="checkout-form" onSubmit={handleCheckout} className="space-y-3">
                    <div className="text-xs font-semibold text-[#0F241B]">
                      Delivery Details (Simulated Checkout)
                    </div>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Recipient full name"
                      className="w-full px-3 py-2 rounded-lg border border-[#D7E4DD] text-xs"
                    />
                    <input
                      type="text"
                      required
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="Delivery street address"
                      className="w-full px-3 py-2 rounded-lg border border-[#D7E4DD] text-xs"
                    />
                    <p className="text-[11px] text-[#526B5E]">
                      Prototype mode: No payment card details or real money are collected.
                    </p>
                  </form>
                </>
              )}
            </div>

            {cartDetails.length > 0 && !confirmedOrder && (
              <div className="p-6 border-t border-[#E1EAE5] bg-[#FAFCFB] space-y-3">
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-[#526B5E]">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">${subtotal}</span>
                  </div>
                  {tokenDiscountDollars > 0 && (
                    <div className="flex justify-between text-[#15803D]">
                      <span>EcoTokens Discount ({appliedTokens} pts)</span>
                      <span className="font-mono tabular-nums">-${tokenDiscountDollars}</span>
                    </div>
                  )}
                  {creditApplied > 0 && (
                    <div className="flex justify-between text-[#15803D]">
                      <span>Redeemed Store Credit</span>
                      <span className="font-mono tabular-nums">-${creditApplied}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold text-[#0F241B] pt-1.5 border-t border-[#E1EAE5]">
                    <span>Order Total</span>
                    <span className="font-mono tabular-nums">${totalDue}</span>
                  </div>
                </div>
                <button
                  type="submit"
                  form="checkout-form"
                  className="w-full py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors"
                >
                  Confirm Simulated Order
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
