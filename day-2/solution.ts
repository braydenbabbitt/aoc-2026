import { PUZZLE_2_PATTERN, PUZZLE_2_PROGRAM } from "./fixtures.ts";

export const getDistanceToNextWaypoint = (
  currentPos: string,
  nextWaypoint: string,
  pattern: string = PUZZLE_2_PATTERN,
): number => {
  const patternLength = pattern.length;
  const patternArray = pattern.split("");
  const currentPosIndex = patternArray.findIndex((char) => char === currentPos);
  const nextPosIndex = patternArray.findIndex((char) => char === nextWaypoint);
  const shouldWrap = currentPosIndex >= nextPosIndex;
  if (!shouldWrap) return nextPosIndex - currentPosIndex;

  const distance = currentPosIndex - nextPosIndex;
  return patternLength - distance;
};

const cache: Record<string, number> = {};
const getCacheKey = <T extends (...args: any) => any>(
  args: Parameters<T>,
): string => {
  return args.reduce((acc, arg) => `${acc}|${JSON.stringify(arg)}`);
};

const getDistanceToNextWaypointWithCache = (
  currentPos: string,
  nextWaypoint: string,
  pattern: string = PUZZLE_2_PATTERN,
): number => {
  const cacheKey = getCacheKey<typeof getDistanceToNextWaypoint>([
    currentPos,
    nextWaypoint,
    pattern,
  ]);
  const cachedResult = cache[cacheKey];
  if (cachedResult !== undefined) {
    // console.log(
    //   `CURR: ${currentPos}\nNEXT: ${nextWaypoint}\nDIST: ${cachedResult}\t(CACHED)`,
    // );
    // console.log(JSON.stringify(cache, undefined, 2));
    return cachedResult;
  }

  const newResult = getDistanceToNextWaypoint(
    currentPos,
    nextWaypoint,
    pattern,
  );
  // console.log(`CURR: ${currentPos}\nNEXT: ${nextWaypoint}\nDIST: ${newResult}`);
  cache[cacheKey] = newResult;
  return newResult;
};

const getDistanceFromProgram = (
  program: string = PUZZLE_2_PROGRAM,
  pattern: string = PUZZLE_2_PATTERN,
): number => {
  const programWaypoints = program.split("");

  const result = programWaypoints.reduce<{
    currentPos: string;
    distanceTraveled: number;
  }>(
    (acc, curr) => {
      acc.distanceTraveled += getDistanceToNextWaypointWithCache(
        acc.currentPos,
        curr,
        pattern,
      );
      acc.currentPos = curr;
      return acc;
    },
    { currentPos: pattern.charAt(0), distanceTraveled: 0 },
  );

  return result.distanceTraveled;
};

console.log("--- PART 1 ---");
console.log(getDistanceFromProgram());

const getInstructionCounts = (
  program: string = PUZZLE_2_PROGRAM,
): Record<string, number> => {
  return program.split("").reduce<Record<string, number>>((acc, curr) => {
    const currentVal = acc[curr] ?? 0;
    acc[curr] = currentVal + 1;
    return acc;
  }, {});
};

const getRearrangedProgramWithMaxDistance = (
  program: string = PUZZLE_2_PROGRAM,
  pattern: string = PUZZLE_2_PATTERN,
): string => {
  const counts = getInstructionCounts(program);
  if (
    Object.values(counts).reduce((acc, curr) => acc + curr, 0) !==
    program.length
  ) {
    throw new Error(`Counts mismatch length`);
  }
  const patternArray = pattern.split("");
  const splitIndex = patternArray.findIndex((val) => val === pattern.charAt(0));
  const end = patternArray.slice(splitIndex + 1);
  const start = patternArray.slice(0, splitIndex + 1);

  const optimizedPattern = [...end, ...start].reverse();
  // console.log(
  //   JSON.stringify(
  //     { pattern, optimizedPattern, counts, program },
  //     undefined,
  //     2,
  //   ),
  // );
  const result = optimizedPattern
    .reduce<string[]>((acc, char) => {
      return [...acc, ...Array<string>(counts[char] ?? 0).fill(char)];
    }, [])
    .join("");

  if (result.length !== program.length) {
    throw new Error(
      `Program length mismatch of ${program.length - result.length}`,
    );
  }

  return result;
};

const part2Program = getRearrangedProgramWithMaxDistance(
  PUZZLE_2_PROGRAM,
  PUZZLE_2_PATTERN,
);

console.log("--- PART 2 ---");
console.log(getDistanceFromProgram(part2Program));
