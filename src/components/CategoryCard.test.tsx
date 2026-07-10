import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CategoryCard from "./CategoryCard";

describe("CategoryCard", () => {
  it("renders the title and description", () => {
    render(
      <CategoryCard
        title="Patience"
        description="Sermons about sabr"
        onClick={() => {}}
        index={0}
      />
    );

    expect(screen.getByText("Patience")).toBeInTheDocument();
    expect(screen.getByText("Sermons about sabr")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /explore/i })
    ).toBeInTheDocument();
  });

  it("invokes onClick when the Explore button is pressed", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <CategoryCard
        title="Gratitude"
        description="Sermons about shukr"
        onClick={onClick}
        index={1}
      />
    );

    await user.click(screen.getByRole("button", { name: /explore/i }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("staggers the animation delay based on the index", () => {
    const { container } = render(
      <CategoryCard
        title="Mercy"
        description="Sermons about rahma"
        onClick={() => {}}
        index={3}
      />
    );

    const card = container.firstElementChild as HTMLElement;
    expect(card.style.animationDelay).toBe("300ms");
  });

  it("renders a provided icon node", () => {
    render(
      <CategoryCard
        title="Hope"
        description="Sermons about hope"
        onClick={() => {}}
        index={0}
        icon={<span data-testid="cat-icon">*</span>}
      />
    );

    expect(screen.getByTestId("cat-icon")).toBeInTheDocument();
  });
});
