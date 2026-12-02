import { describe, expect, it } from "vitest";
import { Trie } from "../shared/dsa/trie";
import { BinaryHeap, kWayMerge } from "../shared/dsa/heap";

describe("Trie", () => {
  const build = (keys: string[]) => {
    const t = new Trie();
    keys.forEach((k) => t.insert(k));
    return t;
  };

  it("ignores case and does not count a repeated key twice", () => {
    const t = build(["b-1024", "B-1024", "B-1025"]);
    expect(t.has("B-1024")).toBe(true);
    expect(t.has("b-1025")).toBe(true);
    expect(t.search("B").total).toBe(2);
  });

  it("does not treat a prefix of a key as a key", () => {
    const t = build(["B-1024"]);
    expect(t.has("B-10")).toBe(false);
    expect(t.has("B-10245")).toBe(false);
  });

  it("returns keys in sorted order and keeps the full total when the limit cuts the list", () => {
    const t = build(["B-3", "B-1", "B-2", "B-5", "B-4"]);
    const r = t.search("b-", 3);
    expect(r.keys).toEqual(["B-1", "B-2", "B-3"]);
    expect(r.total).toBe(5);
    expect(r.path).toEqual(["B", "-"]);
  });

  it("lists every key for an empty prefix and nothing for an unknown one", () => {
    const t = build(["A-1", "B-1"]);
    expect(t.search("").keys).toEqual(["A-1", "B-1"]);
    expect(t.search("Z")).toEqual({ total: 0, keys: [], path: [] });
  });

  it("draws a subtree to the asked depth and returns null for an unknown prefix", () => {
    const t = build(["B-10", "B-11", "B-20"]);
    const s = t.subtree("b-", 1);
    expect(s.label).toBe("B-");
    expect(s.count).toBe(3);
    expect(s.children.map((c: any) => [c.label, c.count])).toEqual([["1", 2], ["2", 1]]);
    expect(s.children.every((c: any) => c.children.length === 0)).toBe(true);
    expect(t.subtree("X")).toBeNull();
    expect(t.subtree("").label).toBe("root");
  });
});

describe("BinaryHeap", () => {
  it("returns undefined from an empty heap", () => {
    const h = new BinaryHeap<number>((a, b) => a < b);
    expect(h.size).toBe(0);
    expect(h.peek()).toBeUndefined();
    expect(h.pop()).toBeUndefined();
  });

  it("keeps the heap property in the stored array and drains in order", () => {
    const h = new BinaryHeap<number>((a, b) => a < b);
    const xs = [7, 3, 9, 1, 8, 2, 6, 4, 5, 0, 3];
    xs.forEach((x) => h.push(x));
    const a = h.toArray();
    for (let i = 1; i < a.length; i++) expect(a[(i - 1) >> 1]).toBeLessThanOrEqual(a[i]);
    expect(h.peek()).toBe(0);
    const out: number[] = [];
    while (h.size) out.push(h.pop()!);
    expect(out).toEqual([...xs].sort((x, y) => x - y));
  });

  it("toArray returns a copy", () => {
    const h = new BinaryHeap<number>((a, b) => a < b);
    h.push(1);
    h.toArray().push(99);
    expect(h.size).toBe(1);
  });
});

describe("kWayMerge", () => {
  it("handles no lists and empty lists", () => {
    expect(kWayMerge<number>([], (x) => x)).toEqual([]);
    expect(kWayMerge<number>([[], [], []], (x) => x)).toEqual([]);
    expect(kWayMerge([[], [2, 4], []], (x) => x)).toEqual([2, 4]);
  });

  it("merges records by a key and keeps duplicates", () => {
    const a = [{ ts: 1, s: "a" }, { ts: 5, s: "a" }];
    const b = [{ ts: 1, s: "b" }, { ts: 3, s: "b" }];
    const out = kWayMerge([a, b], (e) => e.ts);
    expect(out.map((e) => e.ts)).toEqual([1, 1, 3, 5]);
    expect(out).toHaveLength(4);
  });
});
