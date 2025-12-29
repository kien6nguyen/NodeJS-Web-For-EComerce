import React from "react";
import { Divider } from "primereact/divider";

function Footer() {
  return (
    <footer className="mt-6">
      {/* Đường gạch xanh phân biệt */}
      <div style={{ 
        height: "4px", 
        background: "linear-gradient(90deg, #0047ab, #00aaff)",
        width: "100%" 
      }}></div>

      {/* Main Footer Content - Nền tối */}
      <div style={{ backgroundColor: "#1a1a2e", color: "#e0e0e0", paddingTop: "3rem", paddingBottom: "2rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", paddingLeft: "2rem", paddingRight: "2rem" }}>
          <div className="grid">
            {/* About Us */}
            <div className="col-12 md:col-3">
              <h5 className="text-white font-bold mb-4" style={{ fontSize: "1.1rem", textTransform: "uppercase", letterSpacing: "1px" }}>
                About Us
              </h5>
              <p className="mb-4 line-height-3" style={{ fontSize: "0.9rem", color: "#b0b0b0" }}>
                Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do
                eiusmod tempor incididunt ut.
              </p>
              <ul className="list-none p-0 m-0">
                <li className="mb-3 flex align-items-start gap-2">
                  <i className="pi pi-map-marker mt-1" style={{ color: "#0047ab", fontSize: "1rem" }}></i>
                  <span style={{ fontSize: "0.9rem" }}>1734 Stonecoal Road</span>
                </li>
                <li className="mb-3 flex align-items-center gap-2">
                  <i className="pi pi-phone" style={{ color: "#0047ab", fontSize: "1rem" }}></i>
                  <span style={{ fontSize: "0.9rem" }}>+021-95-51-84</span>
                </li>
                <li className="flex align-items-center gap-2">
                  <i className="pi pi-envelope" style={{ color: "#0047ab", fontSize: "1rem" }}></i>
                  <span style={{ fontSize: "0.9rem" }}>email@email.com</span>
                </li>
              </ul>
            </div>

            {/* Categories */}
            <div className="col-12 md:col-3">
              <h5 className="text-white font-bold mb-4" style={{ fontSize: "1.1rem", textTransform: "uppercase", letterSpacing: "1px" }}>
                Categories
              </h5>
              <ul className="list-none p-0 m-0">
                {["Hot deals", "Laptops", "Smartphones", "Cameras", "Accessories"].map(x => (
                  <li key={x} className="mb-3">
                    <a 
                      href="#" 
                      className="no-underline transition-colors transition-duration-200"
                      style={{ fontSize: "0.9rem", color: "#b0b0b0" }}
                      onMouseEnter={(e) => e.currentTarget.style.color = "#00aaff"}
                      onMouseLeave={(e) => e.currentTarget.style.color = "#b0b0b0"}
                    >
                      {x}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Information */}
            <div className="col-12 md:col-3">
              <h5 className="text-white font-bold mb-4" style={{ fontSize: "1.1rem", textTransform: "uppercase", letterSpacing: "1px" }}>
                Information
              </h5>
              <ul className="list-none p-0 m-0">
                {["About Us", "Contact Us", "Privacy Policy", "Orders & Returns", "Terms & Conditions"].map(x => (
                  <li key={x} className="mb-3">
                    <a 
                      href="#" 
                      className="no-underline transition-colors transition-duration-200"
                      style={{ fontSize: "0.9rem", color: "#b0b0b0" }}
                      onMouseEnter={(e) => e.currentTarget.style.color = "#00aaff"}
                      onMouseLeave={(e) => e.currentTarget.style.color = "#b0b0b0"}
                    >
                      {x}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Service */}
            <div className="col-12 md:col-3">
              <h5 className="text-white font-bold mb-4" style={{ fontSize: "1.1rem", textTransform: "uppercase", letterSpacing: "1px" }}>
                Service
              </h5>
              <ul className="list-none p-0 m-0">
                {["My Account", "View Cart", "Wishlist", "Track Order", "Help"].map(x => (
                  <li key={x} className="mb-3">
                    <a 
                      href="#" 
                      className="no-underline transition-colors transition-duration-200"
                      style={{ fontSize: "0.9rem", color: "#b0b0b0" }}
                      onMouseEnter={(e) => e.currentTarget.style.color = "#00aaff"}
                      onMouseLeave={(e) => e.currentTarget.style.color = "#b0b0b0"}
                    >
                      {x}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer - Nền đậm hơn */}
      <div style={{ backgroundColor: "#0f0f1e", paddingTop: "1.5rem", paddingBottom: "1.5rem" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", paddingLeft: "2rem", paddingRight: "2rem" }}>
          <div className="flex flex-column md:flex-row justify-content-between align-items-center gap-3">
            {/* Payment Icons */}
            <div className="flex align-items-center gap-3">
              <i className="pi pi-credit-card text-2xl" style={{ color: "#00aaff" }}></i>
              <i className="pi pi-paypal text-2xl" style={{ color: "#00aaff" }}></i>
              <i className="pi pi-cc-mastercard text-2xl" style={{ color: "#00aaff" }}></i>
              <i className="pi pi-cc-visa text-2xl" style={{ color: "#00aaff" }}></i>
            </div>

            {/* Copyright */}
            <div className="text-center">
              <small style={{ color: "#b0b0b0", fontSize: "0.85rem" }}>
                Copyright © {new Date().getFullYear()} All rights reserved · Made with{" "}
                <i className="pi pi-heart mx-1" style={{ color: "#ef4444" }}></i> by Colorlib
              </small>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;