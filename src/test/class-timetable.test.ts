import { describe, expect, it } from "vitest";
import { schoolDayIndex } from "@/components/class-timetable";

describe("schoolDayIndex", () => {
  it("Saturday is day 0", () => expect(schoolDayIndex("2026-11-14")).toBe(0));
  it("Wednesday is day 4", () => expect(schoolDayIndex("2026-11-18")).toBe(4));
  it("Thursday and Friday have no lessons", () => {
    expect(schoolDayIndex("2026-11-19")).toBeNull();
    expect(schoolDayIndex("2026-11-20")).toBeNull();
  });
});

import { currentPeriodNumber } from "@/lib/attendance-time";
describe("currentPeriodNumber", () => {
  const t = (h: number, m: number) => h * 3600 + m * 60;
  it("08:00 is period 1", () => expect(currentPeriodNumber(t(8, 0))).toBe(1));
  it("11:00 is period 3", () => expect(currentPeriodNumber(t(11, 0))).toBe(3));
  it("break and after school have none", () => {
    expect(currentPeriodNumber(t(9, 10))).toBeNull();
    expect(currentPeriodNumber(t(15, 0))).toBeNull();
  });
});
