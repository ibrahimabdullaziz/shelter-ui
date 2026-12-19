import { beforeEach, describe, expect, it } from "vitest";
import { toast, useToastStore } from "./toastStore";

beforeEach(() => useToastStore.setState({ toasts: [] }));

describe("toast store", () => {
  it("adds toasts with their tone and dismisses them by id", () => {
    toast.success("Saved");
    toast.error("Something went wrong");

    const [saved, failed] = useToastStore.getState().toasts;
    expect(saved).toMatchObject({ tone: "success", message: "Saved" });
    expect(failed).toMatchObject({ tone: "error", message: "Something went wrong" });

    useToastStore.getState().dismiss(saved.id);
    expect(useToastStore.getState().toasts).toEqual([failed]);
  });

  it("keeps only the newest four", () => {
    for (let index = 1; index <= 6; index++) toast.info(`Message ${index}`);

    expect(useToastStore.getState().toasts.map((item) => item.message)).toEqual([
      "Message 3",
      "Message 4",
      "Message 5",
      "Message 6",
    ]);
  });
});
