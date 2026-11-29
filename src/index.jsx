import React from "react";
import { createRoot } from "react-dom/client";
import Connectivity from "./connectivity.tsx";

export function mount(el, props) {
  const root = createRoot(el);
  root.render(<Connectivity {...props} />);
  return () => root.unmount();
}

export { Connectivity };
