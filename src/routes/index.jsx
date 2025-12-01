import React from "react";  // ⬅ Required for JSX
import { createBrowserRouter } from "react-router-dom";
import Layout from "../components/Layout";
import { EmailCompose } from "../components/EmailCompose";
import { TemplateManager } from "../components/TemplateManager";
import { ReportsDashboard } from "../components/ReportsDashboard";

export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <div>
        <Layout />
      </div>
    ),
    children: [
      {
        path: "/",
        element: (
          <div>
            <EmailCompose />
          </div>
        ),
      },
      {
        path: "/templates",
        element: (
          <div>
            <TemplateManager />
          </div>
        ),
      },
      {
        path: "/reports",
        element: (
          <div>
            <ReportsDashboard />
          </div>
        ),
      },
    ],
  },
]);
