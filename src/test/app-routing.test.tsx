import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "../app/App";
import { createSeedData, DemoProvider } from "../lib/demo-store";

function renderRoute(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <DemoProvider>
        <App />
      </DemoProvider>
    </MemoryRouter>,
  );
}

describe("App routing", () => {
  beforeEach(() => window.localStorage.clear());

  it("renders the storefront at the home route", () => {
    renderRoute("/");
    expect(
      screen.getByRole("heading", { level: 1, name: "Made in the wok. Made for you." }),
    ).toBeInTheDocument();
  });

  it("filters the Chinese menu and finds a dish", () => {
    renderRoute("/menu/chinese");
    fireEvent.change(screen.getByRole("textbox", { name: "Search dishes" }), {
      target: { value: "Hakka" },
    });
    expect(screen.getByRole("heading", { name: "Chicken Hakka Noodles" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Chicken Dum Biryani" })).toBeNull();
  });

  it("requires a demo role for CRM routes", async () => {
    renderRoute("/admin");
    expect(
      await screen.findByRole("heading", { name: "Choose your demo access" }, { timeout: 5000 }),
    ).toBeInTheDocument();
  });

  it("seeds twenty dishes with distinct photos and one hundred orders", () => {
    const data = createSeedData();
    expect(data.products).toHaveLength(20);
    expect(new Set(data.products.map((item) => item.image)).size).toBe(20);
    expect(data.orders).toHaveLength(100);
    expect(data.customers).toHaveLength(50);
    expect(data.outlets).toHaveLength(5);
  });
});
