import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import supabase from "../supabase-client";
import Navbar from "../components/Navbar";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      const { data, error } = await supabase.from("products").select("*");
      if (error) console.error(error);
      else setProducts(data);
      setLoading(false);
    };
    fetchProducts();
  }, []);

  if (loading)
    return (
      <p className="text-center mt-10 text-lg font-medium">
        Loading products...
      </p>
    );

  const isNewProduct = (created_at) => {
    if (!created_at) return false;
    const productDate = new Date(created_at);
    const today = new Date();
    productDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    return productDate >= today;
  };

  const sortedProducts = [...products].sort((a, b) => {
    const aIsNew = isNewProduct(a.created_at) ? 1 : 0;
    const bIsNew = isNewProduct(b.created_at) ? 1 : 0;
    return bIsNew - aIsNew;
  });

  return (
    <div className="min-h-screen bg-base-100 relative">
      <Navbar />

      <div className="max-w-5xl mx-auto px-2 sm:px-4 lg:px-8 py-6">
        {/* HEADER */}
        <div className="mb-6 text-center">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent drop-shadow-lg mb-1">
            ✨ Anime Merchandise ✨
          </h1>
          <p className="text-xs sm:text-sm md:text-base drop-shadow-sm">
            Discover Genuine and Authentic Anime Merchandise!
          </p>
        </div>

        {/* PRODUCT GRID */}
        <div
          className="grid gap-3 sm:gap-4"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
          }}
        >
          {sortedProducts.map((product) => (
            <div
              key={product.id}
              className="flex flex-col w-full cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 border border-base-200 dark:border-gray-700 rounded-lg overflow-hidden group bg-base-200"
              onClick={() => navigate(`/products/${product.id}`)}
            >
              {/* IMAGE */}
              <div className="relative h-36 sm:h-44 md:h-48 overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover object-top transform group-hover:scale-105 transition-transform duration-500"
                />
                {isNewProduct(product.created_at) && (
                  <span className="absolute top-1 left-1 bg-pink-500 text-white text-xs font-semibold px-1 py-0.5 rounded-full shadow-sm">
                    NEW
                  </span>
                )}
              </div>

              {/* CONTENT */}
              <div className="flex flex-col justify-between flex-grow p-2 sm:p-3">
                <div>
                  <h3 className="font-semibold text-xs sm:text-sm md:text-sm mb-1 line-clamp-2 hover:text-pink-500 transition-colors">
                    {product.name}
                  </h3>
                  <p className="font-bold text-xs sm:text-sm md:text-base">
                    ₱{product.price}
                  </p>
                  <p className="text-[10px] sm:text-xs">
                    Stock: {product.stock}
                  </p>
                </div>

                <button
                  className={`mt-1 sm:mt-2 font-semibold py-1 sm:py-1.5 rounded-lg transition-all text-[10px] sm:text-xs ${
                    product.stock === 0
                      ? "bg-gray-400 text-white cursor-not-allowed opacity-70"
                      : "bg-gradient-to-r from-pink-500 to-purple-500 text-white hover:scale-105"
                  }`}
                >
                  {product.stock === 0 ? "Out of Stock" : "View Details ✨"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
