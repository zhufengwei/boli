import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import { __setMockPathname } from "./mocks/next-navigation";

afterEach(() => {
  if (typeof window === "undefined") return;
  cleanup();
  window.localStorage.clear();
  window.history.replaceState({}, "", "/");
  __setMockPathname("/");
  document.documentElement.lang = "en";
});
