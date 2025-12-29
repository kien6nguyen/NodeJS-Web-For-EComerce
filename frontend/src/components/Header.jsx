import React, { useEffect, useMemo, useState, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Badge } from "primereact/badge";
import { Button } from "primereact/button";
import { OverlayPanel } from "primereact/overlaypanel";
import { fetchCart } from "../utils/cartUtils";

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [category, setCategory] = useState("All");
  const [keyword, setKeyword] = useState("");
  const [wishlist, setWishlist] = useState([]);
  const [cartItems, setCartItems] = useState([]);

  const wishlistPanel = useRef(null);
  const cartPanel = useRef(null);

  // Hàm xử lý dữ liệu wishlist (chung cho cả API và LocalStorage)
  const processWishlistData = (wishlistData) => {
    if (wishlistData && Array.isArray(wishlistData)) {
      return wishlistData.map((item) => {
        // Nếu item là object (đã populate)
        if (typeof item === "object" && item !== null) {
          return {
            id: item._id || item.id,
            name: item.name,
            price: item.price,
            img: item.img || (item.images && item.images[0]) || "/img/default.png",
            brand: item.brand,
          };
        }
        return null;
      }).filter(Boolean);
    }
    return [];
  };
  // --- MAP CATEGORY (CẬP NHẬT MỚI) ---
  const categoryMap = {
    "All": "",
    "Sản phẩm mới": "new-arrival",     // Từ khóa cho API/Filter
    "Sản phẩm bán chạy": "best-seller", // Từ khóa cho API/Filter
    "Điện thoại": "phone",
    "Laptops": "laptop",
    "Màn hình": "monitor",
    "Phụ kiện": "accessory"
  };

  useEffect(() => {
    const u = localStorage.getItem("user");
    if (u) setUser(JSON.parse(u));
  }, []);

  const loadUserData = async () => {
    const token = localStorage.getItem("token");

    if (token) {
      const localWishlist = JSON.parse(localStorage.getItem("wishlist"));
      if (localWishlist && localWishlist.length > 0) {
        try {
          const wishlistIds = localWishlist.map(item => item.id || item);
          await fetch("http://localhost:3000/api/user/me/wishlist/sync", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ wishlist: wishlistIds })
          });
          localStorage.removeItem("wishlist");

        } catch (err) {
          console.error("Lỗi đồng bộ wishlist:", err);
        }
      }
      try {
        const res = await fetch("http://localhost:3000/api/user/me", {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (data.success) {
          const userData = data.data;
          setUser(userData);
          localStorage.setItem("user", JSON.stringify(userData));
          const mappedWishlist = processWishlistData(userData.wishlist);
          setWishlist(mappedWishlist);
        }
      } catch (err) {
        console.error("Lỗi load user data:", err);
        const localUser = localStorage.getItem("user");
        if (localUser) {
          const u = JSON.parse(localUser);
          setUser(u);
          setWishlist(processWishlistData(u.wishlist));
        }
      }
    } else {
      setUser(null);
      const wl = localStorage.getItem("wishlist");
      setWishlist(wl ? JSON.parse(wl) : []);
    }
  };

  const loadCart = async () => {
    try {
      const items = await fetchCart();
      setCartItems(items);
    } catch (err) {
      console.error("Error loading cart:", err);
      setCartItems([]);
    }
  };

  // useEffect: Chạy mỗi khi mount hoặc đổi trang
  useEffect(() => {
    loadUserData();
    loadCart();

    const handleWishlistUpdate = () => {
      const token = localStorage.getItem("token");
      if (token) {
        loadUserData();
      } else {
        const wl = localStorage.getItem("wishlist");
        setWishlist(wl ? JSON.parse(wl) : []);
      }
    };

    window.addEventListener("wishlistUpdated", handleWishlistUpdate);
    window.addEventListener("cartUpdated", loadCart);

    return () => {
      window.removeEventListener("wishlistUpdated", handleWishlistUpdate);
      window.removeEventListener("cartUpdated", loadCart);
    };
  }, [location.pathname]);
  const logout = async () => {
    try {
      await fetch("http://localhost:3000/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      console.warn("Logout request failed:", err);
    }

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setWishlist([]);
    setCartItems([]);

    window.dispatchEvent(new Event("cartUpdated"));
    window.dispatchEvent(new Event("wishlistUpdated"));

    window.location.href = "/";

  };

  // --- HÀM XỬ LÝ TÌM KIẾM ---
  const handleSearch = () => {
    const catKey = categoryMap[category] || "";
    const params = new URLSearchParams();

    if (keyword.trim()) params.append("q", keyword);
    if (catKey) params.append("category", catKey);

    navigate(`/search?${params.toString()}`);
  };

  // --- MENU ITEMS (ĐÃ CẬP NHẬT MENU MỚI) ---
  const menuItems = useMemo(
    () => [
      { label: "Home", path: "/", icon: "pi pi-home" },
      { label: "Sản phẩm mới", path: "/search?category=new-arrival", icon: "pi pi-star" },
      { label: "Sản phẩm bán chạy", path: "/search?category=best-seller", icon: "pi pi-bolt" },
      { label: "Điện thoại", path: "/search?category=phone", icon: "pi pi-th-large" },
      { label: "Laptops", path: "/search?category=laptop", icon: "pi pi-desktop" },
      { label: "Màn hình", path: "/search?category=monitor", icon: "pi pi-mobile" },
      { label: "Phụ kiện", path: "/search?category=accessory", icon: "pi pi-camera" },
    ],
    []
  );

  const totalCartCount = cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0);

  const totalCartPrice = cartItems.reduce((sum, item) => {
    const itemPrice = item.price || 0;
    return sum + itemPrice;
  }, 0);

  return (
    <header>
      {/* Top Bar */}
      <div className="surface-0 text-sm hidden md:block">
        {/* Top Bar - Full Width */}
        <div className="flex justify-content-between align-items-center py-2 px-4 w-full">
          <div className="flex gap-4 align-items-center text-700">
            <span className="flex align-items-center gap-2">
              <i className="pi pi-phone"></i>
              <span>+021-95-51-84</span>
            </span>
            <span className="flex align-items-center gap-2">
              <i className="pi pi-envelope"></i>
              <span>email@email.com</span>
            </span>
            <span className="flex align-items-center gap-2">
              <i className="pi pi-map-marker"></i>
              <span>1734 Stonecoal Road</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="surface-0 border-bottom-1 border-200">
        {/* Main Header - Full Width */}
        <div className="flex justify-content-between align-items-center py-3 px-4 w-full relative">

          <div className="flex-1 flex justify-content-center">
            <div
              className="flex"
              style={{
                boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                borderRadius: "12px",
                overflow: "hidden",
                border: "1px solid #e5e7eb",
                maxWidth: "700px",
                width: "100%"
              }}
            >
              <Dropdown
                value={category}
                onChange={(e) => {
                  setCategory(e.value);

                  // Logic Scroll hoặc Chuyển trang
                  if (location.pathname === "/") {
                    const targetId = e.value;
                    const section = document.getElementById(targetId);

                    if (section) {
                      section.scrollIntoView({ behavior: "smooth", block: "start" });
                    }
                  } else {
                    const catKey = categoryMap[e.value] || "";
                    navigate(`/search?category=${catKey}`);
                  }
                }}
                // --- OPTION DROPDOWN CẬP NHẬT ---
                options={[
                  "All",
                  "Sản phẩm mới",
                  "Sản phẩm bán chạy",
                  "Điện thoại",
                  "Laptops",
                  "Màn hình",
                  "Phụ kiện",
                ]}
                placeholder="All Categories"
                className="hidden md:flex"
                style={{
                  width: "180px",
                  border: "none",
                  borderRight: "1px solid #e5e7eb",
                }}
                panelClassName="border-round-lg"
              />

              <span className="p-input-icon-left flex-1">
                <i className="pi pi-search" style={{ left: "1rem" }} />
                <InputText
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Search products..."
                  className="w-full"
                  style={{
                    height: "46px",
                    border: "none",
                    boxShadow: "none",
                    paddingLeft: "2.5rem",
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                />
              </span>

              <Button
                label="Search"
                onClick={handleSearch}
                style={{
                  height: "46px",
                  minWidth: "110px",
                  border: "none",
                  borderRadius: "0",
                  background: "linear-gradient(90deg, #0047ab, #00aaff)",
                  color: "white",
                }}
              />
            </div>
          </div>

          {/* Right Actions - Fixed width - Đã sửa lỗi bị đè */}

          {/* Icons Right */}

          <div
            className="flex gap-4 align-items-center flex-shrink-0 ml-3"
          // Đã xóa style position absolute ở đây
          >


            {/* Wishlist */}

            {/* Wishlist Icon */}

            <div
              onClick={(e) => wishlistPanel.current?.toggle(e)}
              className="flex flex-column align-items-center cursor-pointer transition-colors transition-duration-200"
              style={{ minWidth: "60px", color: "#0047ab" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#00aaff")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#0047ab")}
            >
              <div className="relative">
                <i className="pi pi-heart text-2xl"></i>
                {wishlist.length > 0 && (
                  <Badge
                    value={wishlist.length}
                    severity="info"
                    style={{
                      position: "absolute",
                      top: "-8px",
                      right: "-8px",
                      background: "linear-gradient(90deg, #0047ab, #00aaff)",
                    }}
                  ></Badge>
                )}
              </div>
              <small className="text-xs mt-1">Wishlist</small>
            </div>

            {/* Wishlist Overlay */}
            <OverlayPanel ref={wishlistPanel} dismissable>
              <div className="w-20rem max-h-30rem overflow-y-auto">
                {wishlist.length === 0 ? (
                  <p className="p-3 text-center text-500">
                    Chưa có sản phẩm yêu thích
                  </p>
                ) : (
                  <>
                    {wishlist.map((p) => (
                      <div
                        key={p.id}
                        className="flex gap-2 p-2 cursor-pointer hover:surface-100 border-round"
                        onClick={() => navigate(`/products/${p.id}`)}
                      >
                        <div
                          className="flex align-items-center justify-content-center border-1 surface-border border-round"
                          style={{ width: 60, height: 60, minWidth: 60 }}
                        >
                          <img
                            src={p.img}
                            alt={p.name}
                            style={{
                              maxWidth: "100%",
                              maxHeight: "100%",
                              objectFit: "contain",
                            }}
                          />
                        </div>
                        <div className="flex flex-column flex-1 overflow-hidden">
                          <span className="text-sm font-medium text-900 white-space-nowrap overflow-hidden text-overflow-ellipsis">
                            {p.name}
                          </span>
                          <span className="text-sm font-bold" style={{ color: "#0047ab" }}>
                            {Number(p.price).toLocaleString("vi-VN")}₫
                          </span>
                        </div>
                      </div>
                    ))}
                    <Button
                      label="Xem tất cả"
                      className="w-full mt-2"
                      style={{
                        background: "linear-gradient(90deg, #0047ab, #00aaff)",
                        border: "none",
                      }}
                      onClick={() => navigate("/wishlist")}
                    />
                  </>
                )}
              </div>
            </OverlayPanel>


            {/* Cart */}

            {/* Cart Icon */}

            <div
              onClick={(e) => cartPanel.current?.toggle(e)}
              className="flex flex-column align-items-center cursor-pointer transition-colors transition-duration-200"
              style={{ minWidth: "60px", color: "#0047ab" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#00aaff")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#0047ab")}
            >
              <div className="relative">
                <i className="pi pi-shopping-cart text-2xl"></i>
                {totalCartCount > 0 && (
                  <Badge
                    value={totalCartCount}
                    severity="info"
                    style={{
                      position: "absolute",
                      top: "-8px",
                      right: "-8px",
                      background: "linear-gradient(90deg, #0047ab, #00aaff)",
                    }}
                  ></Badge>
                )}
              </div>
              <small className="text-xs mt-1">Cart</small>
            </div>

            {/* Cart Overlay */}
            <OverlayPanel ref={cartPanel} dismissable>
              <div className="w-20rem max-h-30rem overflow-y-auto">
                {cartItems.length === 0 ? (
                  <p className="p-3 text-center text-500">Giỏ hàng trống</p>
                ) : (
                  <>
                    {cartItems.map((item) => {
                      const product = item.product;
                      const productId = product._id || product.id || product;
                      const productImg =
                        product.images && product.images[0]
                          ? product.images[0]
                          : "/img/default.png";
                      const productName = product.name || "Sản phẩm";
                      const itemPrice = item.price || 0;

                      return (
                        <div
                          key={item._id || productId}
                          className="flex gap-2 p-2 cursor-pointer hover:surface-100 border-round"
                          onClick={() => navigate(`/products/${productId}`)}
                        >
                          <div
                            className="flex align-items-center justify-content-center border-1 surface-border border-round"
                            style={{ width: 60, height: 60, minWidth: 60 }}
                          >
                            <img
                              src={productImg}
                              alt={productName}
                              style={{
                                maxWidth: "100%",
                                maxHeight: "100%",
                                objectFit: "contain",
                              }}
                            />
                          </div>
                          <div className="flex flex-column flex-1 overflow-hidden">
                            <span className="text-sm font-medium text-900 white-space-nowrap overflow-hidden text-overflow-ellipsis">
                              {productName}
                            </span>
                            <span className="text-xs text-500">
                              Số lượng: {item.quantity}
                            </span>
                            <span
                              className="text-sm font-bold"
                              style={{ color: "#0047ab" }}
                            >
                              {itemPrice.toLocaleString("vi-VN")}₫
                            </span>
                          </div>
                        </div>
                      );
                    })}
                    <div className="flex justify-content-between p-2 font-bold border-top-1 surface-border mt-2 pt-2">
                      <span>Tổng ({totalCartCount})</span>
                      <span style={{ color: "#0047ab" }}>
                        {totalCartPrice.toLocaleString("vi-VN")}₫
                      </span>
                    </div>
                    <Button
                      label="Xem giỏ hàng"
                      className="w-full mt-2"
                      style={{
                        background: "linear-gradient(90deg, #0047ab, #00aaff)",
                        border: "none",
                      }}
                      onClick={() => navigate("/cart")}
                    />
                  </>
                )}
              </div>
            </OverlayPanel>


            {/* User - Login Button với bo tròn mượt mà */}

            {/* User Icon / Login */}

            {user ? (
              <div className="flex align-items-center gap-3">
                <div
                  className="flex align-items-center gap-2 cursor-pointer"
                  onClick={() => navigate("/profile")}
                  style={{ color: "#0047ab" }}
                >
                  <i className="pi pi-user text-2xl" />
                  <span className="font-semibold text-sm">
                    {user.fullname || user.email}
                  </span>
                </div>

                <Button
                  label="Logout"
                  text
                  size="small"
                  className="p-0 text-sm"
                  style={{ color: "#0047ab" }}
                  onClick={logout}
                />
              </div>
            ) : (
              <Button
                label="Login"
                icon="pi pi-user"
                outlined
                size="small"
                style={{
                  borderRadius: "12px",
                  padding: "10px 24px",
                  fontWeight: "600",
                  borderWidth: "2px",
                  borderColor: "#0047ab",
                  color: "#0047ab",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background =
                    "linear-gradient(90deg, #0047ab, #00aaff)";
                  e.currentTarget.style.color = "white";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "#0047ab";
                }}
                onClick={() => navigate("/login")}
              />
            )}
          </div>
        </div>
      </div>


      {/* ==== NAVBAR - Giữ nguyên như cũ ==== */}

      {/* Navigation Bar - Full Width */}

      <nav className="surface-0 border-bottom-1 border-200">
        <div className="px-4 w-full">
          <ul className="flex justify-content-between p-0 m-0 list-none overflow-x-auto">
            {menuItems.map((it) => {
              // --- LOGIC CHECK ACTIVE MỚI ---
              const currentPath = location.pathname + location.search;
              const isActive = currentPath === it.path;

              return (
                <li key={it.path} className="flex-1 text-center">
                  <Link
                    to={it.path}
                    className={`no-underline flex align-items-center justify-content-center gap-2 py-3 px-2 transition-all transition-duration-200 
                      ${isActive
                        ? "font-bold bg-blue-50 border-round-top-xl text-blue-700 border-bottom-3 border-blue-700" // Style khi đang chọn (Nổi bật)
                        : "text-600 hover:text-blue-600 hover:bg-gray-50" // Style bình thường
                      }`}
                  >
                    <i className={`${it.icon} ${isActive ? "text-blue-700" : ""}`}></i>
                    <span>{it.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </header>
  );
}

export default Header;