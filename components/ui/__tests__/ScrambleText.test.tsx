import { describe, it, expect } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { ScrambleText } from "@/components/ui/ScrambleText";

describe("ScrambleText", () => {
  it("eventually renders the final text", async () => {
    render(<ScrambleText text="ROUTING" durationMs={50} />);
    await waitFor(
      () => expect(screen.getByText("ROUTING")).toBeInTheDocument(),
      { timeout: 1000 },
    );
  });
});
