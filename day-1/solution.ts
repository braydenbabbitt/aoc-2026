import { PUZZLE_1_NUMS } from "./puzzle-1.fixture.ts";

const getCounts = (nums: number[]): Record<number, number> =>
  nums.reduce<Record<number, number>>((acc, curr) => {
    const currentCount = acc[curr] ?? 0;
    acc[curr] = currentCount + 1;
    return acc;
  }, {});

const getSortedCounts = (
  nums: number[],
  limit: number = 3,
  order: "high" | "low" = "high",
): number[] => {
  const counts = getCounts(nums);
  const entries = Object.entries(counts) as unknown as [number, number][];
  const sortedEntries = [...entries].sort((a, b) =>
    order === "high" ? b[1] - a[1] : a[1] - b[1],
  );
  const topEntries = sortedEntries.slice(0, limit);
  const topNumbers = topEntries.map(([num]) => num);
  return topNumbers;
};

console.log("--- PART 1 ---");
console.log(
  getSortedCounts(PUZZLE_1_NUMS).reduce((acc, curr) => acc * curr, 1),
);

console.log("--- PART 2 ---");
console.log(
  [...getSortedCounts(PUZZLE_1_NUMS, 3, "low")].reduce(
    (acc, curr) => acc * curr,
    1,
  ),
);
