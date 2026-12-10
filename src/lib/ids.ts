import { randomInt } from "crypto";

// Example: GP-FR-20261210-4837
export function generateApplicationId(prefix: "FR" | "EN" = "FR"): string {
  const now = new Date();
  const datePart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const randomPart = String(randomInt(0, 10000)).padStart(4, "0");
  return `GP-${prefix}-${datePart}-${randomPart}`;
}
