import React from "react";

export default function BrandMark({ size = 44, className = "" }) {
  return (
    <div
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-[#426680] bg-[#FFFFFF] p-1.5 shadow-xs transition-transform duration-300 ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        {/* Subtle inner circular ring in Ice Sky Blue */}
        <circle
          cx="24"
          cy="24"
          r="21"
          stroke="#A8CBE0"
          strokeWidth="1"
          strokeDasharray="2 2"
        />

        {/* Delicate rising steam / pulse curve */}
        <path
          d="M20 11.5C20 9.8 22 9.2 22 7.5M26 11.5C26 9.8 28 9.2 28 7.5"
          stroke="#7A5036"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Specialty Coffee Cup */}
        <path
          d="M14 16H31V23.5C31 28.1944 27.1944 32 22.5 32C17.8056 32 14 28.1944 14 23.5V16Z"
          stroke="#2B1608"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />

        {/* Cup Handle */}
        <path
          d="M31 18.5H33.5C35.433 18.5 37 20.067 37 22C37 23.933 35.433 25.5 33.5 25.5H31"
          stroke="#2B1608"
          strokeWidth="1.75"
          strokeLinecap="round"
        />

        {/* Stethoscope Tubing Flowing Beneath Cup into Chestpiece */}
        <path
          d="M22.5 32V35.5C22.5 38.2614 24.7386 40.5 27.5 40.5H32.5"
          stroke="#0F5278"
          strokeWidth="1.75"
          strokeLinecap="round"
        />

        {/* Stethoscope Chestpiece */}
        <circle
          cx="35"
          cy="40.5"
          r="2.75"
          fill="#FFFFFF"
          stroke="#0F5278"
          strokeWidth="1.75"
        />
        <circle cx="35" cy="40.5" r="0.9" fill="#426680" />
      </svg>
    </div>
  );
}