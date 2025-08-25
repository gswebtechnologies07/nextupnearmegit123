import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { PerformanceMonitor } from "@/hooks/use-core-web-vitals";

createRoot(document.getElementById("root")!).render(
  <PerformanceMonitor>
    <App />
  </PerformanceMonitor>
);
