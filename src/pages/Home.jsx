import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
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
import ProductImage from "../components/ProductImage";
import {
  askPriceWhatsappUrl,
  asksPriceOnWhatsapp,
  productShareUrl,
  withCustomerName,
} from "../utils/productPrice";

const WHATSAPP_NUMBER = "923247201988";

export default function Home() {
  const { theme } = useTheme();
  const { company } = useCompany();
  const isDark = theme === "dark";
  const [featuredProducts, setFeaturedProducts] = useState(() =>
    getLocalProducts(),
  );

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
              const orderMessage = withCustomerName(
                `Hi! I would like to order the ${product.name} (${product.price}).`
              )
              return (
              <div
                key={product.id}
                className={`group border transition-all duration-300 flex flex-col justify-between ${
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
                        className="inline-flex items-center gap-1.5 text-[#25D366] font-semibold text-sm mt-2 hover:underline"
                      >
                        <MessageCircle size={14} />
                        Ask price on WhatsApp
                      </a>
                    ) : (
                      <div className="text-[#d4a017] font-semibold text-base mt-2 font-mono">
                        {product.price}
                      </div>
                    )}

                    <p
                      className={`text-xs mt-2 line-clamp-2 leading-relaxed ${isDark ? "text-neutral-400" : "text-neutral-600"}`}
                    >
                      {product.description}
                    </p>
                  </div>
                </div>

                <div
                  className={`p-5 pt-0 border-t ${isDark ? "border-[#b8860b]/10" : "border-[#b8860b]/15"} mt-3 flex items-center gap-2`}
                >
                  <Link
                    to="/products"
                    className="flex-1 py-2.5 text-xs border border-[#b8860b]/30 text-[#d4a017] hover:bg-[#b8860b]/10 transition-colors uppercase font-semibold tracking-wider text-center"
                  >
                    View Details
                  </Link>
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
                    className="flex-1 py-2.5 text-xs bg-[#b8860b] hover:bg-[#d4a017] text-white transition-colors uppercase font-semibold tracking-wider text-center"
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

      {/* ── 4. Products Navigation CTA ── */}
      <section className="py-14 md:py-20 relative">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-3 mb-3">
            <div className="h-px w-8 bg-[#b8860b]" />
            <span className="text-[#b8860b] text-xs tracking-[0.3em] uppercase font-semibold">
              Our Catalog
            </span>
            <div className="h-px w-8 bg-[#b8860b]" />
          </div>
          <h2
            className={`font-serif text-3xl sm:text-4xl font-bold mb-4 ${isDark ? "text-white" : "text-neutral-900"}`}
          >
            Explore Our <span className="gradient-text">Products</span>
          </h2>
          <p
            className={`text-sm max-w-xl mx-auto mb-8 ${isDark ? "text-neutral-400" : "text-neutral-600"}`}
          >
            Browse our full selection of bespoke formal, traditional, and casual
            garments crafted for distinction.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2.5 px-8 py-4 bg-gradient-to-r from-[#b8860b] to-[#d4a017] text-white text-xs font-bold uppercase tracking-[0.2em] hover:shadow-lg hover:shadow-[#b8860b]/25 transition-all duration-300 group"
          >
            <ShoppingBag size={16} />
            <span>Show Products</span>
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </section>
    </div>
  );
}
