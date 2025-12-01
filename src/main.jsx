import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { App } from "./app.jsx";
import { AuthProvider } from "./auth/auth.jsx";

const root = createRoot(document.getElementById("app"));
root.render(
  <AuthProvider>
    <App />
  </AuthProvider>
);
