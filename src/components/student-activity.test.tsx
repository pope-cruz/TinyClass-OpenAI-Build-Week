import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { StudentActivity } from "@/components/student-activity";
import { samples } from "@/lib/samples";

describe("student interaction accessibility", () => {
  it("reaches and activates a rank movement control from the keyboard", async () => {
    const activity = samples[1];
    if (activity.type !== "rank") throw new Error("Expected rank sample");
    const user = userEvent.setup();
    const { container } = render(<StudentActivity activity={activity} />);

    await user.tab();
    expect(document.activeElement).toHaveAccessibleName(
      "Move An anonymous short video saying the air looks cleaner this year down",
    );
    await user.keyboard("{Enter}");

    const rankedItems = Array.from(
      container.querySelectorAll(".rank-list li > span:nth-child(2)"),
    ).map((element) => element.textContent);
    expect(rankedItems[0]).toContain("filter company blog post");
    expect(rankedItems[1]).toContain("anonymous short video");
  });

  it("exposes sort movement as named buttons without requiring drag and drop", () => {
    const activity = samples[0];
    if (activity.type !== "sort") throw new Error("Expected sort sample");
    render(<StudentActivity activity={activity} />);
    expect(
      screen.getAllByRole("button", { name: "Move to Correlation only" }),
    ).toHaveLength(activity.items.length);
    expect(
      screen.getAllByRole("button", { name: "Move to Evidence of causation" }),
    ).toHaveLength(activity.items.length);
  });
});
