import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";
import { DemoProvider } from "./lib/demo-store";
import { App } from "./app/App";
import "./styles.css";
import "./app/app.css";

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <MotionConfig reducedMotion="user">
      <DemoProvider>
        <App />
        <Toaster position="top-center" />
      </DemoProvider>
    </MotionConfig>
  </BrowserRouter>,
);
