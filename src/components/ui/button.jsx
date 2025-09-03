import React from "react";

export function Button({ children, className = "", variant = "default", ...props }) {
  const styles = {
    default: "bg-blue-600 text-white hover:bg-blue-700",
    outline: "border border-gray-400 bg-white hover:bg-gray-100",
    destructive: "bg-red-600 text-white hover:bg-red-700",
  };
  const base = "px-4 py-2 rounded-2xl shadow font-medium transition";
  const variantClass = styles[variant] || styles.default;
  return (
    <button className={`${base} ${variantClass} ${className}`} {...props}>
      {children}
    </button>
  );
}
