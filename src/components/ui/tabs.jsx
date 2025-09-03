import * as React from "react";

export function Tabs({ children, value, onValueChange }) {
  return (
    <div>
      {React.Children.map(children, (child) =>
        React.cloneElement(child, { active: value, onValueChange })
      )}
    </div>
  );
}

export function TabsList({ children }) {
  return <div className="flex gap-2 mb-6">{children}</div>;
}

export function TabsTrigger({ children, value, onValueChange }) {
  return (
    <button
      onClick={() => onValueChange(value)}
      className={`px-4 py-2 rounded-2xl shadow font-medium transition
        data-[active=true]:bg-blue-600 data-[active=true]:text-white
        bg-white`}
      data-active={undefined}
    >
      {children}
    </button>
  );
}

export function TabsContent({ children, value, active }) {
  if (value !== active) return null;
  return <div>{children}</div>;
}
