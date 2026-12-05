interface Sequence {
  str: string;
  index: number;
}

const resolveWrappedIndex = (str: string, index: number) => {
  if (index < 0) {
    const mod = index % str.length;
    return str.length + (mod === str.length ? -1 * str.length : mod);
  } else if (index >= str.length) {
    return index % str.length;
  }
  return index;
};

const getLongestSequencesFromLine = (line: string): Sequence[] => {
  const chars = line.split("");
  const longestSequences = chars.reduce<Sequence[]>((acc, curr, i) => {
    const isNewSequence = i === 0 || (curr !== "?" && chars.at(i - 1) === "?");

    if (!isNewSequence) return acc;
    const str = chars.slice(i).join("").replaceAll(/\?.*/gm, "");
    const currentMaxLength = acc.at(0)?.str.length ?? 0;
    if (str.length > currentMaxLength) return [{ str, index: i }];
    if (str.length === currentMaxLength) {
      acc.push({ str, index: i });
    }
    return acc;
  }, []);

  return longestSequences;
};

const replaceCharAtIndex = (
  str: string,
  providedIndex: number,
  newChar: string,
) => {
  const index = resolveWrappedIndex(str, providedIndex);
  if (index < 0 || index >= str.length)
    throw new Error(
      "Invalid index for character replacement" +
        `\nstr: ${str}\tindex: ${index}`,
    );
  const before = str.slice(0, index);
  const after = str.slice(index + 1);
  try {
    return [...before, newChar, ...after].join("");
  } catch (e) {
    // console.log(
    //   JSON.stringify({ before, newChar, after, index, str }, undefined, 2),
    // );
    throw e;
  }
};

const getCharAtIndex = (str: string, providedIndex: number): string => {
  const index = resolveWrappedIndex(str, providedIndex);
  const chars = str.split("");
  const result = chars.at(index % str.length);
  if (result === undefined) {
    throw new Error(
      "Invalid index provided to getCharAtIndex\t" + String(index),
    );
  }
  return result;
};

const getCharFromDistance = (str: string, index: number, distance: number) => {
  const indexOfChar = index + distance;
  if (indexOfChar >= str.length) {
    return getCharAtIndex(str, indexOfChar % str.length);
  }
  return getCharAtIndex(str, indexOfChar);
};

const getSubstringFromDistance = (
  str: string,
  index: number,
  distance: number,
): { substring: string; newIndex: number } => {
  if (distance === 0)
    throw new Error("Invalid distance 0 provided to getSubstringFromDistance");
  let result = getCharAtIndex(str, index);
  let writeCount = 0;

  while (writeCount !== Math.abs(distance)) {
    writeCount++;
    result += getCharFromDistance(
      str,
      index,
      writeCount * (distance > 0 ? 1 : -1),
    );
  }

  return {
    substring: result,
    newIndex: distance < 0 ? Math.max(0, index + distance) : index,
  };
};

const getIndexFromDistance = (
  str: string,
  startIndex: number,
  distance: number,
): number => {
  return (startIndex + distance) % str.length;
};

const replaceCharAtDistance = (
  str: string,
  index: number,
  distance: number,
  newChar: string,
) =>
  replaceCharAtIndex(str, getIndexFromDistance(str, index, distance), newChar);

const validateStrings = (str1: string, str2: string): boolean => {
  if (str1.length !== str2.length)
    throw new Error(
      `Line lengths do not match for validation:\nstr1: ${str1}\nstr2: ${str2}`,
    );

  for (let i = 0; i < str1.length; i++) {
    if (
      str1.charAt(i) !== "?" &&
      str2.charAt(i) !== "?" &&
      str1.charAt(i) !== str2.charAt(i)
    ) {
      return false;
    }
  }

  return true;
};

const findDistanceToNearestMismatch = (
  str: string,
  sequence: Sequence,
  startDirection: "before" | "after" = "after",
): {
  distance: number | undefined;
  lastDirection: "before" | "after";
  lastTestStr: string;
} => {
  let afterWriteCount = 0;
  let beforeWriteCount = 0;
  let direction = startDirection;

  let testStr = str;
  const getTotalWriteLength = () => {
    return sequence.str.length + afterWriteCount + beforeWriteCount;
  };

  while (getTotalWriteLength() < str.length) {
    if (beforeWriteCount === sequence.index) direction = "after";
    switch (direction) {
      case "before": {
        const charToWrite = getCharFromDistance(
          sequence.str,
          0,
          beforeWriteCount * -1,
        );
        beforeWriteCount++;
        testStr = replaceCharAtDistance(
          str,
          sequence.index,
          beforeWriteCount * -1,
          charToWrite,
        );
        break;
      }
      case "after":
        {
          const charToWrite = getCharFromDistance(
            sequence.str,
            0,
            afterWriteCount,
          );
          afterWriteCount++;
          testStr = replaceCharAtDistance(
            str,
            sequence.index + sequence.str.length - 1,
            afterWriteCount,
            charToWrite,
          );
        }
        break;
    }

    if (!validateStrings(testStr, str)) {
      return {
        distance:
          direction === "before" ? beforeWriteCount * -1 : afterWriteCount,
        lastDirection: direction,
        lastTestStr: testStr,
      };
    }

    direction = direction === "before" ? "after" : "before";
  }

  return {
    distance: undefined,
    lastDirection: direction,
    lastTestStr: testStr,
  };
};

const solveBarcode = (
  barcode: string,
  sequence: Sequence | undefined = getLongestSequencesFromLine(barcode)?.at(0),
): string => {
  if (sequence === undefined || !sequence.str) {
    return "?";
  }

  const { distance, lastDirection, lastTestStr } =
    findDistanceToNearestMismatch(barcode, sequence);

  if (distance === undefined) return lastTestStr.slice(0, sequence.str.length);

  const { substring, newIndex } = getSubstringFromDistance(
    barcode,
    sequence.index,
    distance + (distance > 0 ? sequence.str.length : 0),
  );
  return solveBarcode(barcode, { index: newIndex, str: substring });
};

console.log("--- TEST ---");
const TEST_CASES = [
  "???r",
  "yr?o",
  "ogy?y?y",
  "vg",
  "????",
  "?y????yv",
  "????",
  "rgg?o",
  "??????o?",
  "?vb?gv?",
  "??vy",
  "?g",
  "??y",
  "rry",
];
const TEST_SEQUENCES = TEST_CASES.map(
  (line) => getLongestSequencesFromLine(line)?.[0] ?? { str: "?", index: 0 },
);
const writeSequence = (line: string, i: number) => {
  console.log(`${line} -> ${JSON.stringify(TEST_SEQUENCES[i])}`);
};

const writeSolution = (line: string, i: number) => {
  console.log(`${line} -> ${solveBarcode(line)}`);
};
TEST_CASES.forEach(writeSolution);
