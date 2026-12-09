
import React from "react";

export default function BrandMark({ size = 44, className = "" }) {
  return (
    <div
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-1 shadow-sm transition-transform duration-300 ${className}`}
      aria-hidden="true"
    >
      <img
        src="/docs_logo.png"
        alt=""
        className="h-full w-full rounded-full object-contain"
      />
    </div>
  );
}
