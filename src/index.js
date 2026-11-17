import React, { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import Portfolio from "./a5/Portfolio";
import reportWebVitals from "./reportWebVitals";
import "./style/global.css";

// The previous design pulls in MUI, slick and react-icons; load it only when /legacy is opened.
const App = lazy(() => import("./App"));
const Home = lazy(() => import("src/pages/Home"));
const Contact = lazy(() => import("./components/Contact"));

const router = createBrowserRouter([
  // New A5 design (React + TypeScript + framer-motion). It carries its own nav and footer.
  { path: "/", element: <Portfolio /> },
  // Previous design, kept reachable for comparison.
  {
    element: (
      <Suspense fallback={null}>
        <App />
      </Suspense>
    ),
    children: [
      { path: "/legacy", element: <Home /> },
      { path: "/contact", element: <Contact /> },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" />,
  },
]);

const root = createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);

reportWebVitals();
