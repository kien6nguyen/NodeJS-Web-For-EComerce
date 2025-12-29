import React from "react";
import { Carousel } from "primereact/carousel";
import ProductCard from "./ProductCard";
import { Button } from "primereact/button";

const ProductSection = ({ id, title, products, onViewAll }) => {
  const productTemplate = (p) => (
    <div className="p-2">
      <ProductCard
        key={p._id}
        id={p._id}
        brand={p.brand}
        name={p.name}
        price={p.price}
        rating={p.averageRating}
        img={p.images?.[0] || "/no-img.png"}
      />
    </div>
  );

  return (
    <div
      id={id}
      className="border-round-lg shadow-2 mb-5"
      style={{ background: "linear-gradient(90deg,#0047ab,#00aaff)", padding: "8px" }}
    >
      <div
        className="surface-0 border-round-lg p-3"
        style={{ background: "transparent" }}
      >
        {/* Header */}
        <div
          className="flex justify-content-between align-items-center mb-3 pb-2"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.5)" }}
        >
          <h3 className="m-0 text-white">{title}</h3>
          <Button
            label="Xem tất cả"
            className="p-button-text p-0 text-white"
            onClick={onViewAll}
          />
        </div>

        {/* Carousel */}
        <Carousel
          value={products}
          numVisible={5}
          numScroll={1}
          responsiveOptions={[
            { breakpoint: '1400px', numVisible: 4, numScroll: 1 },
            { breakpoint: '1199px', numVisible: 3, numScroll: 1 },
            { breakpoint: '767px', numVisible: 2, numScroll: 1 },
            { breakpoint: '575px', numVisible: 1, numScroll: 1 }
          ]}
          itemTemplate={productTemplate}
          circular
          showIndicators={false}
          showNavigators
        />
      </div>
    </div>
  );
};

export default ProductSection;
