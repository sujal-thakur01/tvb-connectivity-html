import React from "react";
import { createRoot } from "react-dom/client";
import Connectivity from "./connectivity.tsx";
import ConnectivityMatrix from "./connectivity_matrix.tsx";

export function mount(el, props) {
  const root = createRoot(el);
  root.render(<Connectivity {...props} />);
  return () => root.unmount();
}

export function mountMatrix(el, props) {
  const root = createRoot(el);
  root.render(<ConnectivityMatrix {...props} />);
  return () => root.unmount();
}

export { Connectivity, ConnectivityMatrix };
