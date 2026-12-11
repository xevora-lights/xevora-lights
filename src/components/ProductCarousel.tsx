"use client";

import { useState } from "react";
import ProductCard from "./ProductCard";
import { getFirstProductImageUrl, getProductImageUrls } from "@/utils/product";

interface Product {
  id: any;
  name: string;
  description: string | null;
  basePrice: number;
  imageUrl: string | null;
  salePrice?: number | null;
  images?: string | null;
  colors?: string | null;
  category?: string | null;
  style?: string | null;
  neckStyle?: string | null;
  keyWords?: string | null;
  avgRating?: number | string | null;
  numReviews?: number | string | null;
}

interface ProductCarouselProps {
  title: string;
  products: Product[];
}

export default function ProductCarousel({ title, products }: ProductCarouselProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 20;

  if (products.length === 0) return null;

  const totalPages = Math.ceil(products.length / productsPerPage);
  const startIndex = (currentPage - 1) * productsPerPage;
  const paginatedProducts = products.slice(startIndex, startIndex + productsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <section className="py-6 border-b border-white/5 last:border-0">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl md:text-3xl font-playfair font-bold text-white tracking-tight">{title}</h2>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 animate-in fade-in duration-300">
        {paginatedProducts.map((product: any) => {
          const parsedImages = getProductImageUrls(product.images, product.colors);
          const firstImage = getFirstProductImageUrl(product.images, product.colors);

          return (
            <ProductCard 
              key={product.id}
              product={{
                id: product.id.toString(),
                name: product.name,
                description: product.description || "",
                price: product.salePrice || product.basePrice || 0,
                basePrice: product.basePrice,
                salePrice: product.salePrice,
                imageUrl: firstImage,
                images: parsedImages,
                categorySlug: product.category || "",
                style: product.style,
                neckStyle: product.neckStyle,
                keyWords: product.keyWords,
                avgRating: product.avgRating,
                numReviews: product.numReviews,
              }} 
            />
          );
        })}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2.5 mt-12 pt-8 border-t border-white/5">
          <button
            onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              currentPage === 1
                ? "bg-white/5 text-white/40 border border-white/5 cursor-not-allowed opacity-60"
                : "bg-white/5 text-white border border-white/10 hover:bg-white/10 cursor-pointer active:scale-95"
            }`}
          >
            Prev
          </button>
          
          {Array.from({ length: totalPages }).map((_, i) => {
            const pageNum = i + 1;
            const isCurrent = pageNum === currentPage;
            return (
              <button
                key={pageNum}
                onClick={() => handlePageChange(pageNum)}
                className={`w-10 h-10 rounded-2xl text-xs font-bold transition-all ${
                  isCurrent
                    ? "bg-primary-container text-primary shadow-md scale-105"
                    : "bg-white/5 text-white border border-white/10 hover:bg-white/10 cursor-pointer active:scale-95"
                }`}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              currentPage === totalPages
                ? "bg-white/5 text-white/40 border border-white/5 cursor-not-allowed opacity-60"
                : "bg-white/5 text-white border border-white/10 hover:bg-white/10 cursor-pointer active:scale-95"
            }`}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}
