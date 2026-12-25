import React, { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Portfolio from "./a5/Portfolio";
import DowhatCase from "./a5/DowhatCase";
import DowhatDS from "./a5/DowhatDS";
import { CaseIndex, EpisodeRoute } from "./a5/episodes/EpisodeRoute";
import reportWebVitals from "./reportWebVitals";
import "./style/global.css";

// The previous design pulls in MUI, slick and react-icons; load it only when /legacy is opened.
const App = lazy(() => import("./App"));
const Home = lazy(() => import("src/pages/Home"));
const Contact = lazy(() => import("./components/Contact"));

const router = createBrowserRouter([
  // New A5 design (React + TypeScript + framer-motion). It carries its own nav and footer.
  // One route for the TV page, so going between / and /work/<slug> (a project opened on the
  // same screen; Tv reads the address itself) never remounts it. /legacy and /contact rank higher.
  // Dowhat is one project: /case/dowhat is its hub (an episode), and its chapters live under it.
  // Old chapter addresses (/case/admin …) are sent on to /case/dowhat/<slug> by EpisodeRoute.
  { path: "/case/dowhat/design-system", element: <DowhatCase /> },
  { path: "/case/dowhat/ds", element: <DowhatDS /> },
  { path: "/case", element: <CaseIndex /> },
  { path: "/case/dowhat/:slug", element: <EpisodeRoute /> },
  { path: "/case/:slug", element: <EpisodeRoute /> },
  { path: "/*", element: <Portfolio /> },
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
]);

const root = createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);

reportWebVitals();
