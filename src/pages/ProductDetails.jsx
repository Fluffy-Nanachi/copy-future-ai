import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import supabase from "../supabase-client";
import Navbar from "../components/Navbar";
import { useCart } from "../context/CartContext";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [showImageModal, setShowImageModal] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const { addToCart } = useCart();

  // Shuffle array utility
  const shuffleArray = (arr) => {
    return arr
      .map((a) => ({ sort: Math.random(), value: a }))
      .sort((a, b) => a.sort - b.sort)
      .map((a) => a.value);
  };

  useEffect(() => {
    const fetchProduct = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single();
      if (!error) setProduct(data);
    };

    const fetchSimilarProducts = async () => {
      const { data } = await supabase
        .from("products")
        .select("*")
        .neq("id", id)
        .limit(6);

      if (data) setSimilarProducts(shuffleArray(data));
    };

    fetchProduct();
    fetchSimilarProducts();
  }, [id]);

  if (!product)
    return (
      <p className="text-center mt-10 text-lg font-medium">
        Loading product...
      </p>
    );

  const handleAddToCart = () => {
    addToCart(product, quantity);
  };

  const isLongDescription = product.description.length > 200;
  const descriptionText = showFullDescription
    ? product.description
    : product.description.slice(0, 200) + (isLongDescription ? "..." : "");

  return (
    <div className="min-h-screen relative bg-base-100 pb-20">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-10 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
          {/* IMAGE */}
          <div className="relative group cursor-pointer rounded-2xl overflow-hidden shadow-xl">
            <div className="w-full h-[400px] sm:h-[500px] md:h-[550px] overflow-hidden rounded-2xl">
              <img
                src={product.image}
                alt={product.name}
                onClick={() => setShowImageModal(true)}
                className="w-full h-full object-cover object-top transform transition duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <span className="absolute bottom-3 right-3 bg-black/60 text-white text-xs sm:text-sm px-2 py-1 rounded-lg shadow-md">
              Click to zoom
            </span>
          </div>

          {/* PRODUCT INFO */}
          <div className="flex flex-col justify-between">
            <h1 className="text-3xl sm:text-4xl font-extrabold drop-shadow-md">
              {product.name}
            </h1>

            <p className="text-2xl sm:text-3xl mt-3 font-bold text-gradient bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent">
              ₱{product.price.toLocaleString()}
            </p>

            <p className="mt-1 text-sm">Stock: {product.stock}</p>

            <p className="mt-5 leading-relaxed text-sm sm:text-base">
              {descriptionText}
              {isLongDescription && (
                <button
                  className="ml-2 text-pink-500 font-semibold hover:underline"
                  onClick={() => setShowFullDescription(!showFullDescription)}
                >
                  {showFullDescription ? "See Less" : "See More"}
                </button>
              )}
            </p>

            {/* Qty + Button */}
            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
              <input
                type="number"
                min="1"
                max={product.stock}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-20 border border-pink-300 rounded-lg p-2 text-center focus:ring-2 focus:ring-pink-400 transition"
              />

              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className={`px-6 py-3 rounded-full text-white font-semibold bg-gradient-to-r from-pink-500 to-purple-500 shadow-lg hover:scale-105 transition transform ${
                  product.stock === 0 ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
              </button>
            </div>
          </div>
        </div>

        {/* SIMILAR PRODUCTS */}
        <div className="mt-20">
          <h2 className="text-2xl sm:text-3xl font-bold mb-6">
            You may also like ✨
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
            {similarProducts.map((s) => (
              <div
                key={s.id}
                onClick={() => navigate(`/products/${s.id}`)}
                className="cursor-pointer border border-base-200 dark:border-gray-700 rounded-xl shadow hover:shadow-xl transition p-3 group bg-base-200"
              >
                <div className="h-28 sm:h-32 w-full overflow-hidden rounded-lg">
                  <img
                    src={s.image}
                    alt={s.name}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <p className="mt-2 text-sm sm:text-base font-semibold line-clamp-2">
                  {s.name}
                </p>
                <p className="text-pink-600 font-bold mt-1 text-sm sm:text-base">
                  ₱{s.price}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* IMAGE ZOOM MODAL */}
      {showImageModal && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
          onClick={() => setShowImageModal(false)}
        >
          <img
            src={product.image}
            className="max-h-[90vh] max-w-[90vw] rounded-xl shadow-2xl object-top"
          />
        </div>
      )}
    </div>
  );
}
