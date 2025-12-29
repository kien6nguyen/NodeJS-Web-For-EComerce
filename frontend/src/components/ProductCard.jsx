import React, { useEffect, useState } from "react";
import { Button } from "primereact/button";
import { useNavigate } from "react-router-dom";
import { fetchCart, addOrUpdateCartItem, updateCartItemQuantity, removeCartItem } from "../utils/cartUtils";

function ProductCard({
  id,
  brand = "Brand",
  name,
  price,
  oldPrice,
  img,
  rating = 4.5,
  variants = [],
  colors = [],
}) {
  const navigate = useNavigate();
  const [inCart, setInCart] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [quantity, setQuantity] = useState(0);

  const getDefaultVariant = () => variants.length > 0 ? (variants[0]._id || variants[0].name || variants[0]) : null;
  const getDefaultColor = () => colors.length > 0 ? colors[0] : null;

  useEffect(() => {
    const checkState = async () => {
      try {
        const cartItems = await fetchCart();

        const variant = getDefaultVariant();
        const color = getDefaultColor();
        const token = localStorage.getItem("token");
        const userStr = localStorage.getItem("user");

        const item = cartItems.find(i => {
          const itemProduct = i.product._id || i.product;
          return String(itemProduct) === String(id) &&
            String(i.variant || "") === String(variant || "") &&
            String(i.color || "") === String(color || "");
        });

        setInCart(!!item);
        setQuantity(item ? item.quantity : 0);

        if (token && userStr) {
          const user = JSON.parse(userStr);
          if (user.wishlist) {
            const isLiked = user.wishlist.some(p => (p._id || p) === id);
            setInWishlist(isLiked);
          }
        } else {
          const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
          setInWishlist(wishlist.some((p) => p.id === id));
        }
      } catch (err) {
        console.error("Error checking cart state:", err);
      }
    };

    checkState();

    window.addEventListener("wishlistUpdated", checkState);
    window.addEventListener("cartUpdated", checkState);

    return () => {
      window.removeEventListener("wishlistUpdated", checkState);
      window.removeEventListener("cartUpdated", checkState);
    };
  }, [id, variants, colors]);

  const toggleWishlist = async () => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const res = await fetch("http://localhost:3000/api/user/me/wishlist", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({ productId: id })
        });
        const data = await res.json();
        if (data.success) {
          const currentUser = JSON.parse(localStorage.getItem("user")) || {};
          currentUser.wishlist = data.wishlist;
          localStorage.setItem("user", JSON.stringify(currentUser));
          setInWishlist(!inWishlist);
          window.dispatchEvent(new Event("wishlistUpdated"));
        }
      } catch (err) {
        console.error("Lỗi cập nhật wishlist:", err);
      }
    } else {
      let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
      if (inWishlist) {
        wishlist = wishlist.filter((p) => p.id !== id);
        setInWishlist(false);
      } else {
        wishlist.push({ id, brand, name, price, oldPrice, img });
        setInWishlist(true);
      }
      localStorage.setItem("wishlist", JSON.stringify(wishlist));
      window.dispatchEvent(new Event("wishlistUpdated"));
    }
  };

  const addToCart = async (e) => {
    e?.stopPropagation();

    try {
      const variant = getDefaultVariant();
      const color = getDefaultColor();

      await addOrUpdateCartItem({
        productId: id,
        quantity: 1,
        variant,
        color
      });

      setInCart(true);
      setQuantity(prev => prev + 1);
    } catch (err) {
      console.error("Error adding to cart:", err);
      alert(err.message || "Có lỗi khi thêm vào giỏ hàng!");
    }
  };

  const increaseQty = async (e) => {
    e?.stopPropagation();

    try {
      const variant = getDefaultVariant();
      const color = getDefaultColor();

      await updateCartItemQuantity({
        productId: id,
        quantity: quantity + 1,
        variant,
        color
      });

      setQuantity(prev => prev + 1);
    } catch (err) {
      console.error("Error increasing quantity:", err);
      alert(err.message || "Không thể tăng số lượng!");
    }
  };

  const decreaseQty = async (e) => {
    e?.stopPropagation();

    try {
      const variant = getDefaultVariant();
      const color = getDefaultColor();

      if (quantity > 1) {
        await updateCartItemQuantity({
          productId: id,
          quantity: quantity - 1,
          variant,
          color
        });
        setQuantity(prev => prev - 1);
      } else {
        await removeCartItem(id, variant, color);
        setQuantity(0);
        setInCart(false);
      }
    } catch (err) {
      console.error("Error decreasing quantity:", err);
      alert(err.message || "Không thể giảm số lượng!");
    }
  };

  return (
    <div
      className="border-1 surface-border border-round-lg p-3 flex flex-column h-full cursor-pointer w-full"
      style={{
        backgroundColor: "#fff",
        boxShadow: isHovered
          ? "0 12px 24px rgba(0, 71, 171, 0.15)"
          : "0 2px 8px rgba(0, 0, 0, 0.1)",
        transform: isHovered ? "translateY(-8px)" : "translateY(0)",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        border: isHovered ? "1px solid #00aaff" : "1px solid #e5e7eb",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() =>
        navigate(`/api/products/${id}`)
      }
    >
      <div
        className="relative w-full flex justify-content-center mb-3"
        style={{ height: "180px" }}
      >
        <img
          src={img}
          alt={name}
          className="max-h-full max-w-full object-contain"
          style={{
            transform: isHovered ? "scale(1.05)" : "scale(1)",
            transition: "transform 0.3s ease",
          }}
        />
        <i
          className={`pi ${inWishlist ? "pi-heart-fill" : "pi-heart"
            } text-lg absolute top-0 right-0 p-2 cursor-pointer`}
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist();
          }}
          style={{
            color: inWishlist ? "#ef4444" : "#6b7280",
            transition: "all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55)",
            transform: inWishlist ? "scale(1.2)" : "scale(1)",
            filter: inWishlist
              ? "drop-shadow(0 2px 4px rgba(239, 68, 68, 0.3))"
              : "none",
          }}
          onMouseEnter={(e) => {
            if (!inWishlist) {
              e.currentTarget.style.color = "#ef4444";
              e.currentTarget.style.transform = "scale(1.15)";
            }
          }}
          onMouseLeave={(e) => {
            if (!inWishlist) {
              e.currentTarget.style.color = "#6b7280";
              e.currentTarget.style.transform = "scale(1)";
            }
          }}
        ></i>
      </div>

      <div className="flex flex-column flex-grow-1">
        <span className="text-sm text-500" style={{ marginBottom: "4px" }}>
          {brand}
        </span>
        <span
          className="font-medium text-900 line-height-3"
          style={{ minHeight: "40px", marginBottom: "6px" }}
        >
          {name}
        </span>

        <div className="flex align-items-center gap-1" style={{ marginBottom: "8px" }}>
          {[1, 2, 3, 4, 5].map((star) => {
            const isFullStar = star <= Math.floor(rating);
            const isHalfStar = !isFullStar && star === Math.ceil(rating);
            return (
              <div key={star} style={{ position: "relative", display: "inline-block" }}>
                {isHalfStar ? (
                  <>
                    <i className="pi pi-star-fill" style={{ color: "#d1d5db", fontSize: "0.9rem" }}></i>
                    <i
                      className="pi pi-star-fill"
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        color: "#fbbf24",
                        fontSize: "0.9rem",
                        clipPath: "inset(0 50% 0 0)",
                      }}
                    ></i>
                  </>
                ) : (
                  <i
                    className="pi pi-star-fill"
                    style={{
                      color: isFullStar ? "#fbbf24" : "#d1d5db",
                      fontSize: "0.9rem",
                    }}
                  ></i>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex align-items-center gap-2" style={{ marginBottom: "8px" }}>
          <span
            className="font-bold"
            style={{
              color: "#0047ab",
              fontSize: isHovered ? "1.1rem" : "1rem",
              transition: "font-size 0.3s ease",
            }}
          >
            {Number(price).toLocaleString("vi-VN")}₫
          </span>
          {oldPrice && (
            <span className="line-through text-500 opacity-70 text-sm">
              {Number(oldPrice).toLocaleString("vi-VN")}₫
            </span>
          )}
        </div>
      </div>

      {!inCart ? (
        <Button
          label="Thêm vào giỏ"
          icon="pi pi-shopping-cart"
          className="mt-3 w-full"
          outlined
          style={{
            borderColor: "#0047ab",
            background: isHovered
              ? "linear-gradient(90deg, #0047ab, #00aaff)"
              : "transparent",
            color: isHovered ? "white" : "#0047ab",
            transition: "all 0.3s ease",
            borderRadius: "8px",
          }}
          onClick={addToCart}
        />
      ) : (
        <div
          className="flex justify-content-between align-items-center border-1 border-round mt-3 w-full"
          style={{
            height: "40px",
            padding: "0 8px",
            borderColor: "#0047ab",
            borderRadius: "8px",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            icon="pi pi-minus"
            text
            className="p-0"
            onClick={decreaseQty}
            style={{ color: "#0047ab" }}
          />
          <span className="font-bold" style={{ color: "#0047ab" }}>
            {quantity}
          </span>
          <Button
            icon="pi pi-plus"
            text
            className="p-0"
            onClick={increaseQty}
            style={{ color: "#0047ab" }}
          />
        </div>
      )}
    </div>
  );
}

export default ProductCard;