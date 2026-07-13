import React from "react";
import ReactDOM from "react-dom/client";
import GeometryPreviewApp from "./GeometryPreviewApp";
import ModelingStudioEntry from "./modeling-studio/ModelingStudioEntry";
import "./styles.css";

const pathname = window.location.pathname.replace(/\\/g, "/");
const isGeometryPreview = pathname.includes("/preview/geometry");

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    {isGeometryPreview ? <GeometryPreviewApp /> : <ModelingStudioEntry />}
  </React.StrictMode>
);
