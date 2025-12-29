import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ProductSection from "../components/ProductSection";
import PromoPanel from "../components/PromoPanel";

const Home = () => {
  const [phones, setPhones] = useState([]);
  const [laptops, setLaptops] = useState([]);
  const [monitors, setMonitors] = useState([]);
  const [accessories, setAccessories] = useState([]);
  const [hotDeals, setHotDeals] = useState([]);
  const [newProducts, setNewProducts] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // --- SỬA LẠI HÀM NÀY CHO KHỚP VỚI HEADER ---
  const handleViewAll = (sectionId) => {
    // Map từ ID/Title của Section sang từ khóa category dùng để search
    const categoryMap = {
      "Hot deals": "hot-deal", // Nếu backend mày dùng key khác thì sửa ở đây
      "Sản phẩm mới": "new-arrival",
      "Sản phẩm bán chạy": "best-seller",
      "Điện thoại": "phone",
      "Laptops": "laptop",
      "Màn hình": "monitor",
      "Phụ kiện": "accessory"
    };

    const key = categoryMap[sectionId] || "";
    
    // Chuyển hướng sang trang ProductListPage (/search) kèm tham số category
    navigate(`/search?category=${key}`);
  };

  // 🔥 Lấy danh sách sản phẩm từ backend khi load trang
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const resPhone = await axios.get("http://localhost:3000/api/products?category=phone");
        const resLaptop = await axios.get("http://localhost:3000/api/products?category=laptop");
        const resAccessory = await axios.get("http://localhost:3000/api/products?category=accessory");
        const resMonitor = await axios.get("http://localhost:3000/api/products?category=monitor");
        const resHotDeals = await axios.get("http://localhost:3000/api/products?isHotDeal=true");
        // API cho sản phẩm mới và bán chạy (cần backend hỗ trợ sort hoặc filter)
        const resNew = await axios.get("http://localhost:3000/api/products?sort=-createdAt&limit=8");
        const resBestSellers = await axios.get("http://localhost:3000/api/products?sort=-sold&limit=8");

        setPhones(resPhone.data.products || []);
        setLaptops(resLaptop.data.products || []);
        setAccessories(resAccessory.data.products || []);
        setMonitors(resMonitor.data.products || []);
        setHotDeals(resHotDeals.data.products || []);
        setNewProducts(resNew.data.products || []);
        setBestSellers(resBestSellers.data.products || []); 
        setLoading(false);

      } catch (error) {
        console.error("Error:", error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <p className="text-center mt-5">Đang tải sản phẩm...</p>;

  return (
    <>
      <Header />

      {/* --- SỬA LẠI LAYOUT: Bỏ các thẻ main thừa, chỉ giữ 1 cái --- */}
      <main className="p-3" style={{ backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
        
        {/* Dùng w-full để full màn hình */}
        <div className="w-full">

          {/* Banner quảng cáo */}
          <div className="mb-5">
            <PromoPanel />
          </div>

          {/* KHỐI 1: Hot deals */}
          <ProductSection
            id="Hot deals"
            title="Hot deals"
            products={hotDeals}
            onViewAll={() => handleViewAll("Hot deals")}
          />

          {/* KHỐI 2: SẢN PHẨM MỚI */}
          <ProductSection
            id="Sản phẩm mới"
            title="Sản phẩm mới"
            products={newProducts}
            onViewAll={() => handleViewAll("Sản phẩm mới")}
          />

          {/* KHỐI 3: SẢN PHẨM BÁN CHẠY */}
          <ProductSection
            id="Sản phẩm bán chạy"
            title="Sản phẩm bán chạy"
            products={bestSellers}
            onViewAll={() => handleViewAll("Sản phẩm bán chạy")}
          />

          {/* KHỐI 4: ĐIỆN THOẠI */}
          <ProductSection
            id="Điện thoại"
            title="Điện thoại"
            products={phones}
            onViewAll={() => handleViewAll("Điện thoại")}
          />

          {/* KHỐI 5: LAPTOPS */}
          <ProductSection
            id="Laptops"
            title="Laptops"
            products={laptops}
            onViewAll={() => handleViewAll("Laptops")}
          />

          {/* KHỐI 6: MÀN HÌNH */}
          <ProductSection
            id="Màn hình"
            title="Màn hình"
            products={monitors}
            onViewAll={() => handleViewAll("Màn hình")}
          />

          {/* KHỐI 7: PHỤ KIỆN */}
          <ProductSection
            id="Phụ kiện"
            title="Phụ kiện"
            products={accessories}
            onViewAll={() => handleViewAll("Phụ kiện")}
          />
        </div>
      </main>

      <Footer />
    </>
  );
};

export default Home;