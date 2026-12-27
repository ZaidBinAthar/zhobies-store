import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Scissors,
  Award,
  Truck,
  Shield,
  Star,
  Sparkles,
  ChevronRight,
  ShoppingBag,
  MessageCircle,
} from "lucide-react";
import { useTheme } from "../hooks/useTheme";
import { useCompany } from "../hooks/useCompany";
import { fetchProducts, getLocalProducts, getStockLabel } from "../utils/productsStore";
import Hero from "../components/Hero";
import PromoBanner from "../components/PromoBanner";
import ProductImage from "../components/ProductImage";
import DigitalIdCard from "../components/DigitalIdCard";
import {
  askPriceWhatsappUrl,
  asksPriceOnWhatsapp,
  productShareUrl,
  withCustomerName,
} from "../utils/productPrice";
import {
  fetchActivePromotions,
  getBestProductDiscount,
  formatPKR,
} from "../utils/promotionsStore";

const WHATSAPP_NUMBER = "923247201988";

export default function Home() {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { company } = useCompany();
  const isDark = theme === "dark";
  const [featuredProducts, setFeaturedProducts] = useState(() =>
    getLocalProducts(),
  );
  const [activePromotions, setActivePromotions] = useState([]);

  useEffect(() => {
    const loadPromos = () => fetchActivePromotions().then(setActivePromotions);
    loadPromos();
    window.addEventListener("promotionsUpdated", loadPromos);
    return () => window.removeEventListener("promotionsUpdated", loadPromos);
  }, []);

  useEffect(() => {
    fetchProducts().then((data) => {
      if (data && data.length > 0) {
        setFeaturedProducts(data);
      }
    });
    const onUpdate = () => {
      setFeaturedProducts(getLocalProducts())
    };
    window.addEventListener("products_updated", onUpdate);
    return () => window.removeEventListener("products_updated", onUpdate);
  }, []);

  const companyName = company?.name || "BinAfzal Wears";

  return (
    <div className="overflow-hidden">
      {/* ── 1. Hero Grand Entryway ── */}
      <PromoBanner className="mt-20" />
      <Hero />

      {/* ── 2. Minimalist Trust Strip ── */}
      <section
        className={`py-6 border-y transition-colors duration-300 ${
          isDark
            ? "border-[#b8860b]/15 bg-[#0a0806]"
            : "border-[#b8860b]/20 bg-[#f7f3ec]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="flex items-center justify-center gap-3">
            <div className="w-10 h-10 border border-[#b8860b]/30 flex items-center justify-center text-[#d4a017] shrink-0 bg-[#b8860b]/5">
              <Scissors size={18} />
            </div>
            <div className="text-left">
              <div
                className={`text-xs font-serif font-bold tracking-wide ${isDark ? "text-white" : "text-neutral-900"}`}
              >
                Bespoke Craft
              </div>
              <div className="text-[11px] text-neutral-500">
                Hand-finished custom fit
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <div className="w-10 h-10 border border-[#b8860b]/30 flex items-center justify-center text-[#d4a017] shrink-0 bg-[#b8860b]/5">
              <Award size={18} />
            </div>
            <div className="text-left">
              <div
                className={`text-xs font-serif font-bold tracking-wide ${isDark ? "text-white" : "text-neutral-900"}`}
              >
                Pure Textiles
              </div>
              <div className="text-[11px] text-neutral-500">
                Wool, silk & Giza cotton
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <div className="w-10 h-10 border border-[#b8860b]/30 flex items-center justify-center text-[#d4a017] shrink-0 bg-[#b8860b]/5">
              <Truck size={18} />
            </div>
            <div className="text-left">
              <div
                className={`text-xs font-serif font-bold tracking-wide ${isDark ? "text-white" : "text-neutral-900"}`}
              >
                Doorstep Delivery
              </div>
              <div className="text-[11px] text-neutral-500">
                Nationwide & Worldwide
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <div className="w-10 h-10 border border-[#b8860b]/30 flex items-center justify-center text-[#d4a017] shrink-0 bg-[#b8860b]/5">
              <Shield size={18} />
            </div>
            <div className="text-left">
              <div
                className={`text-xs font-serif font-bold tracking-wide ${isDark ? "text-white" : "text-neutral-900"}`}
              >
                Fit Insurance
              </div>
              <div className="text-[11px] text-neutral-500">
                Free 14-day adjustments
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. Curated Bestsellers Showcase ── */}
      <section
        className={`py-20 md:py-24 border-y transition-colors duration-300 ${
          isDark
            ? "border-[#b8860b]/15 bg-[#0f0c09]"
            : "border-[#b8860b]/15 bg-[#fbf8f2]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <div className="flex items-center gap-3 mb-2.5">
                <div className="h-px w-10 bg-[#b8860b]" />
                <span className="text-[#b8860b] text-xs tracking-[0.3em] uppercase font-semibold">
                  Client Favorites
                </span>
              </div>
              <h2
                className={`font-serif text-3xl sm:text-4xl lg:text-5xl font-bold ${isDark ? "text-white" : "text-neutral-900"}`}
              >
                Featured <span className="gradient-text">Bestsellers</span>
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#d4a017] hover:text-[#b8860b] transition-colors group"
            >
              <span>View Full Catalog</span>
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => {
              const shareLink = productShareUrl(product)
              const stockInfo = getStockLabel(product)
              const disc = getBestProductDiscount(product, activePromotions)
              const effectivePrice = disc.hasDiscount ? formatPKR(disc.discountedPrice) : product.price
              const orderMessage = withCustomerName(
                `Hi! I would like to order the ${product.name} (${effectivePrice}).`
              )
              return (
              <div
                key={product.id}
                onClick={() => navigate(`/products/${product.id}`)}
                className={`group cursor-pointer border rounded-2xl overflow-hidden transition-all duration-300 flex flex-col justify-between ${
                  isDark
                    ? "border-[#b8860b]/20 bg-[#14110d] hover:border-[#b8860b]/50 shadow-xl"
                    : "border-[#b8860b]/20 bg-white hover:border-[#b8860b]/50 shadow-md"
                }`}
              >
                <div>
                  <div className={`relative h-52 overflow-hidden ${isDark ? "bg-neutral-900" : "bg-neutral-100"}`}>
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                      {product.badge && (
                        <span className="px-2.5 py-0.5 text-[9px] uppercase tracking-wider font-bold bg-[#b8860b] text-white">
                          {product.badge}
                        </span>
                      )}
                      {stockInfo && (
                        <span
                          className={`self-start px-2.5 py-0.5 text-[9px] uppercase tracking-wider font-semibold border ${
                            stockInfo.tone === "ok"
                              ? "bg-green-950/80 text-green-300 border-green-700/60"
                              : stockInfo.tone === "low"
                                ? "bg-amber-950/80 text-amber-300 border-amber-700/60"
                                : "bg-red-950/80 text-red-300 border-red-700/60"
                          }`}
                        >
                          {stockInfo.label}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-[#b8860b] uppercase tracking-wider font-medium text-[10px]">
                        {product.category}
                      </span>
                      <div className="flex items-center gap-1 text-[#d4a017]">
                        <Star size={12} className="fill-[#d4a017]" />
                        <span className="text-xs font-semibold">
                          {product.rating || 5}.0
                        </span>
                      </div>
                    </div>

                    <h3
                      className={`font-serif font-bold text-lg line-clamp-1 group-hover:text-[#d4a017] transition-colors ${
                        isDark ? "text-white" : "text-neutral-900"
                      }`}
                    >
                      {product.name}
                    </h3>

                    {asksPriceOnWhatsapp(product) ? (
                      <a
                        href={askPriceWhatsappUrl(product.name, shareLink)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 text-[#25D366] font-semibold text-sm mt-2 hover:underline"
                      >
                        <MessageCircle size={14} />
                        Ask price on WhatsApp
                      </a>
                    ) : disc.hasDiscount ? (
                      <div className="mt-2 flex items-center gap-2 flex-wrap">
                        <span className="text-[#d4a017] font-semibold text-base font-mono">
                          {formatPKR(disc.discountedPrice)}
                        </span>
                        <span className="text-neutral-500 line-through text-xs font-mono">
                          {product.price}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 text-[10px] font-bold uppercase tracking-wider">
                          {disc.discountLabel}
                        </span>
                      </div>
                    ) : (
                      <div className="text-[#d4a017] font-semibold text-base mt-2 font-mono">
                        {product.price}
                      </div>
                    )}
                  </div>
                </div>

                <div
                  className={`p-5 pt-0 border-t ${isDark ? "border-[#b8860b]/10" : "border-[#b8860b]/15"} mt-3 flex items-center`}
                >
                  <a
                    href={
                      asksPriceOnWhatsapp(product)
                        ? askPriceWhatsappUrl(product.name, shareLink)
                        : `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                            shareLink ? `${orderMessage}\n${shareLink}` : orderMessage
                          )}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 text-sm bg-[#b8860b] hover:bg-[#d4a017] text-white transition-colors uppercase font-semibold tracking-wider text-center rounded-full"
                  >
                    {asksPriceOnWhatsapp(product) ? "Ask Price" : "Order Fast"}
                  </a>
                </div>
              </div>
              )
            })}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/products"
              className="inline-flex items-center gap-3 px-8 py-3.5 bg-gradient-to-r from-[#b8860b] to-[#d4a017] text-[#0d0b09] text-xs uppercase tracking-widest font-semibold transition-all hover:brightness-110 shadow-lg shadow-[#b8860b]/20"
            >
              <ShoppingBag size={15} />
              <span>Browse All Ready-to-Wear Products</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Digital Identity Card ── */}
      <DigitalIdCard className="px-6 py-16" />
    </div>
  );
}
