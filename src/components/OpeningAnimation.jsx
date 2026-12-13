
import React, { useEffect } from "react";
import "./OpeningAnimation.css";

export default function OpeningAnimation({ onComplete }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete?.();
    }, 1900);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="opening-screen">
      <div className="opening-content">
        <div className="opening-logo-wrap">
          <img
            src="/docs_logo.png"
            alt="Doc's Coffee + Kitchen"
            className="opening-logo"
          />
        </div>

        <div className="opening-text">
          <h1>DOC'S COFFEE + KITCHEN</h1>
          <p>COFFEE, FOOD & GOOD MOMENTS</p>
        </div>

        <div className="opening-loader">
          <span />
          <span />
          <span />
        </div>
      </div>

      <span className="opening-decoration opening-decoration-one">✦</span>
      <span className="opening-decoration opening-decoration-two">✧</span>
      <span className="opening-decoration opening-decoration-three">✦</span>
    </div>
  );
}
