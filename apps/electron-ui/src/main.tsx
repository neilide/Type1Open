import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import GeometryPreviewApp from "./GeometryPreviewApp";
import "./styles.css";

const isGeometryPreview =
  window.location.pathname.replace(/\\/g, "/").includes("/preview/geometry");

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>{isGeometryPreview ? <GeometryPreviewApp /> : <App />}</React.StrictMode>
);
