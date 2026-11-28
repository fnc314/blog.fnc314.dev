// https://vitepress.dev/guide/custom-theme
import { type Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";
import Layout from "./Layout.vue";
import "./overrides.css";
import "./styles.css";
import "./tokens.css";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

async function renderMermaidCharts() {
  if (typeof window === "undefined") return;
  const mermaidBlocks = document.querySelectorAll<HTMLElement>("div.language-mermaid pre.shiki > code, div.language-mermaid pre > code, .mermaid");
  if (!mermaidBlocks.length) return;

  const mermaid = (await import("mermaid")).default;
  mermaid.initialize({
    startOnLoad: false,
    theme: document.documentElement.classList.contains("dark") ? "dark" : "default",
    securityLevel: "loose",
  });

  for (let i = 0; i < mermaidBlocks.length; i++) {
    const block = mermaidBlocks[i];
    const container = block.closest("div.language-mermaid") || block.parentElement;
    if (!container || container.getAttribute("data-processed")) continue;

    const code = block.textContent || "";
    const id = `mermaid-chart-${Date.now()}-${i}`;
    try {
      const { svg } = await mermaid.render(id, code);
      const figure = document.createElement("figure");
      figure.className = "mermaid-chart-figure";
      figure.setAttribute("role", "figure");
      figure.setAttribute("aria-label", "Evaluation Lifecycle and Chicken-and-Egg Dilemma Architecture Diagram");
      figure.style.display = "flex";
      figure.style.flexDirection = "column";
      figure.style.alignItems = "center";
      figure.style.justifyContent = "center";
      figure.style.margin = "2rem 0";
      figure.style.gap = "0.75rem";

      const chartDiv = document.createElement("div");
      chartDiv.className = "mermaid-chart-svg";
      chartDiv.style.width = "100%";
      chartDiv.style.display = "flex";
      chartDiv.style.justifyContent = "center";
      chartDiv.innerHTML = svg;

      // Enhance SVG a11y
      const svgElement = chartDiv.querySelector("svg");
      if (svgElement) {
        svgElement.setAttribute("role", "img");
        svgElement.setAttribute("aria-label", "Diagram illustrating the circular dependency dilemma between settings.gradle.kts and composite builds");
      }

      const figcaption = document.createElement("figcaption");
      figcaption.className = "mermaid-chart-caption";
      figcaption.style.fontSize = "0.95rem";
      figcaption.style.fontStyle = "italic";
      figcaption.style.color = "var(--vp-c-text-2, #666)";
      figcaption.style.textAlign = "center";
      figcaption.textContent = "Figure 1: The Chicken-and-Egg Dilemma between settings.gradle.kts and composite tool builds.";

      figure.appendChild(chartDiv);
      figure.appendChild(figcaption);

      container.setAttribute("data-processed", "true");
      container.parentElement?.replaceChild(figure, container);
    } catch (err) {
      console.error("Mermaid render error:", err);
    }
  }
}

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app, router, siteData }) {
    if (typeof window !== "undefined") {
      // Trigger mermaid on initial route and subsequent transitions
      router.onAfterRouteChange = (to) => {
        if (typeof window.gtag === "function") {
          window.gtag("event", "page_view", {
            page_path: to,
            page_location: window.location.href,
            page_title: document.title,
          });
        }
        setTimeout(renderMermaidCharts, 100);
      };

      // Also render on first mount
      window.addEventListener("DOMContentLoaded", () => {
        setTimeout(renderMermaidCharts, 150);
      });
      setTimeout(renderMermaidCharts, 200);

      // Re-render if dark mode changes
      const observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          if (mutation.attributeName === "class") {
            const containers = document.querySelectorAll(".mermaid-chart-container");
            if (containers.length) {
              // Reload page or re-render if needed
            }
          }
        }
      });
      observer.observe(document.documentElement, { attributes: true });

      // Delegated listener for tracking back-clicks to portfolio
      window.addEventListener("click", (event) => {
        const target = (event.target as HTMLElement)?.closest("a");
        if (!target) return;
        const href = target.getAttribute("href") || "";
        if (href.includes("fnc314.dev") && !href.includes("blog.fnc314.dev")) {
          if (typeof window.gtag === "function") {
            window.gtag("event", "click_outbound", {
              category: "navigation",
              label: "Return to Portfolio",
              destination: href,
              platform: "www.fnc314.dev",
            });
          }
        }
      });
    }
  },
} satisfies Theme;
