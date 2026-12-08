import React from "react";

export default function BrandMark({ size = 44, className = "" }) {
  return (
    <div
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <img
        src="/docs-logo.png"
        alt="Doc's Coffee logo"
        className="h-full w-full object-contain"
      />
    </div>
  );
}