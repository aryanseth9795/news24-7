import { describe, expect, it } from "vitest";
import type { Story } from "../types";
import { groupSameEvent } from "./clusters";
import { analyse } from "./index";
import { findRecurringNames } from "./names";
import { readTone } from "./tone";
import { classifyTopic } from "./topics";

let nextId = 0;
const story = (title: string, extra: Partial<Story> = {}): Story => ({
  id: `s${nextId++}`,
  title,
  description: null,
  link: null,
  image: null,
  source: "Outlet A",
  publishedAt: "2026-12-25T03:00:00.000Z",
  categories: [],
  ...extra,
});

describe("classifyTopic", () => {
  it.each([
    ["Police arrest three over online scam", "crime"],
    ["Metro services hit as traffic builds", "transport"],
    ["Heavy rain floods low-lying areas", "weather"],
    ["Hospital treats dengue patients", "health"],
    ["Something entirely unrelated happens", "other"],
  ])("%s -> %s", (title, topic) => {
    expect(classifyTopic(story(title))).toBe(topic);
  });

  it("matches whole words only", () => {
    expect(classifyTopic(story("Fire crews said the campaigner was fair"))).not.toBe("technology");
    expect(classifyTopic(story("Firm confirms figures"))).toBe("other");
  });

  it("uses the outlet's section when the words say nothing", () => {
    expect(classifyTopic(story("A quiet afternoon", { categories: ["sports"] }))).toBe("sport");
  });
});

describe("readTone", () => {
  it("reads negative and positive wording and reports the words", () => {
    const bad = readTone(story("Two killed in highway crash"));
    expect(bad.tone).toBe("negative");
    expect(bad.negativeWords).toEqual(["killed", "crash"]);
    expect(readTone(story("Students win national award")).tone).toBe("positive");
  });

  it("is neutral without charged words", () => {
    expect(readTone(story("Council meets on Tuesday")).tone).toBe("neutral");
  });

  it("flips words after a negation", () => {
    const reading = readTone(story("No injuries in building evacuation"));
    expect(reading.tone).toBe("positive");
    expect(reading.positiveWords).toEqual(["no … injuries"]);
    expect(readTone(story("Officials didn’t help")).tone).toBe("negative");
  });
});

describe("groupSameEvent", () => {
  it("groups reports of one event and keeps others apart", () => {
    const groups = groupSameEvent(
      [
        story("Pune metro extension opens with free rides"),
        story("Free rides as metro extension opens in Pune"),
        story("Pune airport reports flight delays"),
      ],
      ["Pune"],
    );
    expect(groups.map((g) => g.length)).toEqual([2, 1]);
  });

  it("does not group stories that share only the city", () => {
    expect(groupSameEvent([story("Navi Mumbai Zone police act"), story("Navi Mumbai Zone school opens")], ["Navi Mumbai Zone"])).toHaveLength(2);
  });
});

describe("findRecurringNames", () => {
  it("finds names in two or more stories and skips the city and sentence openers", () => {
    const names = findRecurringNames(
      [
        story("a", { description: "Residents met the Heritage Trust in Pune." }),
        story("b", { description: "Residents thanked the Heritage Trust. The BMC agreed." }),
        story("c", { description: "Work by the BMC continues in Pune." }),
      ],
      ["Pune"],
    );
    expect(names.map((n) => n.name)).toEqual(["BMC", "Heritage Trust"]);
  });

  it("keeps long organisation names whole", () => {
    const description = "Officials at the Pune Metropolitan Region Development Authority agreed.";
    const names = findRecurringNames([story("a", { description }), story("b", { description })], ["Pune"]);
    expect(names.map((n) => n.name)).toEqual(["Pune Metropolitan Region Development Authority"]);
  });

  it("ignores capitals in Title Case headlines", () => {
    const title = "Residents Demand Better Roads Across Suburbs";
    expect(findRecurringNames([story(title), story(title)], [])).toEqual([]);
  });
});

describe("analyse", () => {
  it("keeps every total equal to the number of stories", () => {
    const report = analyse("Pune", [
      story("Police arrest three over scam"),
      story("Police arrest two over theft", { source: "Outlet B" }),
      story("Students win national award", { publishedAt: "2026-12-24T20:00:00.000Z" }),
      story("Council meets on Tuesday", { publishedAt: null }),
    ]);
    const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);
    expect(sum(report.topics.map((t) => t.count))).toBe(4);
    expect(sum(report.sources.map((s) => s.count))).toBe(4);
    expect(sum(Object.values(report.tones))).toBe(4);
    expect(sum(report.hours)).toBe(3); // one story is undated
    expect(report.hours[8]).toBe(2); // 03:00 UTC is 08:30 in India
    expect(report.hours[1]).toBe(1); // 20:00 UTC is 01:30 the next day
    expect(report.briefing[0]).toBe("The biggest topic in Pune is crime and courts, with 2 of 4 stories.");
  });

  it("copes with no stories and with very few", () => {
    expect(analyse("Pune", []).briefing).toEqual([]);
    expect(analyse("Pune", [story("One")]).briefing).toEqual([
      "We found 1 recent story about Pune, too few to show a pattern.",
    ]);
  });
});

describe("briefing", () => {
  it("does not single out a runner-up when several topics tie", () => {
    const titles = [
      "Police arrest three", "Police make arrest", "Police seek thief",
      "Hospital opens ward for patients", "Doctors treat patients",
      "Cricket match drawn", "Football tournament begins",
    ];
    const [first] = analyse("Pune", titles.map((t) => story(t))).briefing;
    expect(first).toBe("The biggest topic in Pune is crime and courts, with 3 of 7 stories.");
  });

  it("says so when three or more topics tie for first", () => {
    const titles = [
      "Police arrest three", "Police seek thief", "Hospital treats patients",
      "Doctors treat patients", "Cricket match drawn", "Football tournament begins",
    ];
    const [first] = analyse("Pune", titles.map((t) => story(t))).briefing;
    expect(first).toBe("No single topic stands out in Pune. 3 topics tie at 2 stories each.");
  });
});
