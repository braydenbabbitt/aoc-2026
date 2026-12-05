import { PART_1_BARCODES } from "./fixtures.ts";

interface Sequence {
  str: string;
  index: number;
}

const getLongestSequencesFromLine = (line: string): Sequence[] | undefined => {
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

const replaceCharAtIndex = (str: string, index: number, newChar: string) => {
  if (index < 0 || index >= str.length)
    throw new Error("Invalid index for character replacement");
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

const validateLine = (line1: string, line2: string): boolean => {
  if (line1.length !== line2.length)
    throw new Error("Line lengths do not match for validation");

  for (let i = 0; i < line1.length; i++) {
    if (
      line1.charAt(i) !== "?" &&
      line2.charAt(i) !== "?" &&
      line1.charAt(i) !== line2.charAt(i)
    ) {
      return false;
    }
  }

  return true;
};

const getCharFromDistance = (str: string, distance: number) => {
  const mod = Math.abs(distance) % str.length;
  return str.charAt(distance < 0 ? mod * -1 : mod);
};

const writeChar = (line: string, sequence: Sequence, distance: number) => {
  let index = sequence.index + distance;
  let willWrap = false;
  // if (distance > 0) {
  // if (sequence.index + sequence.str.length + distance > line.length) {
  // willWrap = true;
  // index = sequence.
  //     }
  //   } else {
  //     if (sequence.index + distance < 0) willWrap = true;
  //   }
  //   return replaceCharAtIndex(
  //     line,
  //     ,
  //     getCharFromDistance(sequence.str, distance),
  //   );
};

const newExpandSequenceAsNeeded = (
  line: string,
  sequence: Sequence,
  startDirection: "before" | "after" = "before",
): string => {
  if (!sequence.str.length) return "?";

  let afterWriteCount = 0;
  let beforeWriteCount = 0;
  let testStr = line;
  let direction = startDirection;

  if (sequence.str.length === line.length) {
    if (sequence.index === 0) return sequence.str;
    while (beforeWriteCount < sequence.index) {
      testStr = writeChar(testStr, sequence, beforeWriteCount * -1 - 1);
      beforeWriteCount++;
    }
    return testStr;
  }

  const getTotalWriteLength = () => {
    return afterWriteCount + beforeWriteCount + sequence.str.length;
  };

  while (getTotalWriteLength() < line.length) {
    const distance =
      direction === "before"
        ? (beforeWriteCount + 1) * -1
        : afterWriteCount + 1;
    const writeResult = writeChar(line, sequence, distance);
    if (!validateLine(line, testStr)) {
    }

    switch (direction) {
      case "before":
        beforeWriteCount++;
        direction = "after";
        break;
      case "after":
        afterWriteCount++;
        direction = "before";
        break;
    }
  }
  return testStr.slice(0, sequence.str.length);
};

const expandSequenceAsNeeded = (line: string, sequence: Sequence): string => {
  // console.log(`EXPANDING: ${JSON.stringify({ line, sequence }, undefined, 2)}`)
  if (!sequence.str.length) return "?";
  const lineLength = line.length;

  const sequenceChars = sequence.str.split("");

  let testStr = line;
  let afterWriteCount = 0;

  // write after
  const afterStartIndex = sequence.index + sequence.str.length;
  const getWriteIndex = () => afterStartIndex + afterWriteCount;
  while (afterStartIndex + afterWriteCount < lineLength) {
    const charToWrite = sequenceChars.at(
      afterWriteCount % sequenceChars.length,
    );
    if (charToWrite === undefined)
      throw new Error(
        `Could not get charToWrite\n${JSON.stringify({ writeCount: afterWriteCount, sequenceChars, sequenceLength: sequenceChars.length, line }, undefined, 2)}`,
      );
    testStr = replaceCharAtIndex(testStr, getWriteIndex(), charToWrite);
    // console.log(`WRITING AFTER: ${JSON.stringify({ testStr, afterWriteCount, writeIndex: getWriteIndex(), sequence, charToWrite }, undefined, 2)}`)

    if (!validateLine(testStr, line)) {
      // console.log(`WRITE INVALID, RECURSING: ${JSON.stringify({ testStr, line, writeIndex: getWriteIndex(), sequence }, undefined, 2)}`)
      return expandSequenceAsNeeded(line, {
        ...sequence,
        str: line.slice(
          sequence.index,
          sequence.index + sequence.str.length + afterWriteCount + 1,
        ),
      });
    }
    // console.log(`WRITE VALID: ${JSON.stringify({ testStr, line, writeIndex: getWriteIndex(), sequence }, undefined, 2)}`)
    afterWriteCount++;
  }

  // write before
  let beforeWriteCount = 0;
  while (beforeWriteCount < sequence.index) {
    const reverseSequenceStr = sequence.str.split("").reverse().join("");
    const charToWrite = reverseSequenceStr.charAt(
      beforeWriteCount % sequenceChars.length,
    );
    if (charToWrite === undefined) throw new Error("Could not get charToWrite");
    const indexToWrite = sequence.index - beforeWriteCount - 1;
    testStr = replaceCharAtIndex(testStr, indexToWrite, charToWrite);
    // console.log(`WRITING BEFORE: ${JSON.stringify({ testStr, line, writeIndex: indexToWrite, sequence, charToWrite, reverseSequenceStr }, undefined, 2)}`)

    if (!validateLine(testStr, line)) {
      const newStr = line.slice(
        indexToWrite,
        indexToWrite + sequence.str.length + beforeWriteCount,
      );
      // console.log(`WRITE INVALID, RECURSING: ${JSON.stringify({ testStr, line, writeIndex: indexToWrite, sequence, charToWrite, reverseSequenceStr, newStr }, undefined, 2)}`)
      return expandSequenceAsNeeded(line, {
        ...sequence,
        index: indexToWrite,
        str: newStr,
      });
    }
    // console.log(`WRITE VALID: ${JSON.stringify({ testStr, line, writeIndex: indexToWrite, sequence, charToWrite, reverseSequenceStr, }, undefined, 2)}`)
    beforeWriteCount++;
  }

  // console.log(`EXPANSION FINISHED: ${JSON.stringify({ testStr, sequence, line })}`)
  return testStr.slice(0, sequence.str.length);
};

console.log("--- TEST ---");
const TEST_CASES = [
  // "???r",
  // "yr?o",
  // "ogy?y?y",
  // "vg",
  // "????",
  "?y????yv",
  // "????",
  // "rgg?o",
  // "??????o?",
  // "?vb?gv?",
  // "??vy",
  // "?g",
  // "??y",
  // "rry",
];
const TEST_SEQUENCES = TEST_CASES.map(
  (line) => getLongestSequencesFromLine(line)?.[0] ?? { str: "?", index: 0 },
);
const writeSequence = (line: string, i: number) => {
  console.log(`${line} -> ${JSON.stringify(TEST_SEQUENCES[i])}`);
};
TEST_CASES.forEach((line, i) => writeSequence(line, i));
const TEST_SOLUTIONS = TEST_CASES.map((line, i) =>
  expandSequenceAsNeeded(line, TEST_SEQUENCES[i]),
);

const writeSolution = (line: string, i: number) => {
  console.log(`${line} -> ${TEST_SOLUTIONS[i]}`);
};
TEST_CASES.forEach(writeSolution);
