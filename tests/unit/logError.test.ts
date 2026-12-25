import { afterEach, expect, it, vi } from "vitest";
import { logError } from "@/utils/logError";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

it("logs errors outside production", () => {
  vi.stubEnv("PROD", false);
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

  logError("Example", "failure");

  expect(consoleError).toHaveBeenCalledWith("[DEBUG] Example - failure ");
});

it("does not log errors in production", () => {
  vi.stubEnv("PROD", true);
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

  logError("Example", "failure");

  expect(consoleError).not.toHaveBeenCalled();
});
