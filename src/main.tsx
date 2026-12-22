import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { sampleActions, sampleOpportunities } from "./data/sample";
import "./styles.css";

// The Swedish locale writes dates as 2026-12-22, here in the visitor's time zone.
const today = new Date().toLocaleDateString("sv-SE");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App
      initialOpportunities={sampleOpportunities(today)}
      initialActions={sampleActions(today)}
      today={today}
    />
  </StrictMode>,
);
