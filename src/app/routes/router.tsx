import { createBrowserRouter } from "react-router-dom";
import PortfolioHomePage from "@/modules/portfolio/pages/PortfolioHomePage.tsx";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <PortfolioHomePage />,
  },
]);
