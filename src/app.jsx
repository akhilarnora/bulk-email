import { useState } from "preact/hooks";
import preactLogo from "./assets/preact.svg";
import viteLogo from "/vite.svg";
import "primereact/resources/themes/lara-light-blue/theme.css"; // Theme
import "primereact/resources/primereact.min.css"; // Core CSS
import "primeicons/primeicons.css"; // Icons
import { RouterProvider } from "react-router-dom";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ConfirmDialog } from "primereact/confirmdialog";
import { router } from "./routes";

export function App() {
  return (
    <div>
      <ConfirmDialog />

      <RouterProvider router={router} />
      <ToastContainer position='top-right' autoClose={3000} />
    </div>
  );
}
