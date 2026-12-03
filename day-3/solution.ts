import { PART_1_SQUARES } from "./fixtures.ts";

type Corners2dArray = CornerCoordsWithKey[][];
type CornersList = Set<IndexKey>;
type IndexKey = `${number}-${number}`;
interface CornerCoords {
  x: number;
  y: number;
}
interface CornerCoordsWithKey extends CornerCoords {
  indexKey: IndexKey;
}
interface Square {
  topLeft: CornerCoords;
  topRight: CornerCoords;
  bottomLeft: CornerCoords;
  bottomRight: CornerCoords;
}

const getIndexKey = (coords: CornerCoords): IndexKey =>
  `${coords.x}-${coords.y}`;

const convertTextToCorners2dArrayAndList = (
  text: string,
): { arr: Corners2dArray; list: CornersList } => {
  const rows = text.split("\n");
  const result = rows.reduce<{ arr: Corners2dArray; list: CornersList }>(
    (acc, row, y) => {
      const cols = row.split("");
      acc.arr.push(
        cols.reduce<CornerCoordsWithKey[]>((acc2, curr, x) => {
          if (curr === "#") {
            const indexKey = getIndexKey({ x, y });
            acc2.push({ x, y, indexKey });
            acc.list.add(indexKey);
          }
          return acc2;
        }, []),
      );

      return acc;
    },
    { arr: [], list: new Set<IndexKey>() },
  );

  return result;
};

const findSquaresFromTopLeft = (
  topLeftIndex: { x: number; y: number },
  corners: { arr: Corners2dArray; list: CornersList },
  allowRotation: boolean = false,
): Square[] => {
  const possibleOffsets = corners.arr
    .slice(topLeftIndex.y, allowRotation ? undefined : topLeftIndex.y + 1)
    .reduce<{ horizontal: number; vertical: number }[]>((acc, row) => {
      acc.push(
        ...row
          .filter(
            (corner) => corner.x > topLeftIndex.x && corner.y >= topLeftIndex.y,
          )
          .map((corner) => ({
            horizontal: corner.x - topLeftIndex.x,
            vertical: corner.y - topLeftIndex.y,
          })),
      );
      return acc;
    }, []);

  const squares = possibleOffsets.reduce<Square[]>((acc, offset) => {
    const topRightIndex = {
      x: topLeftIndex.x + offset.horizontal,
      y: topLeftIndex.y + offset.vertical,
    };
    const bottomRightIndex = {
      x: topRightIndex.x - offset.vertical,
      y: topRightIndex.y + offset.horizontal,
    };
    const bottomRightIsCorner = corners.list.has(getIndexKey(bottomRightIndex));
    if (!bottomRightIsCorner) return acc;

    const bottomLeftIndex = {
      x: bottomRightIndex.x - offset.horizontal,
      y: bottomRightIndex.y - offset.vertical,
    };
    const bottomLeftIsCorner = corners.list.has(getIndexKey(bottomLeftIndex));
    if (!bottomLeftIsCorner) return acc;

    acc.push({
      topLeft: topLeftIndex,
      topRight: topRightIndex,
      bottomRight: bottomRightIndex,
      bottomLeft: bottomLeftIndex,
    });
    return acc;
  }, []);

  return squares;
};

const data = convertTextToCorners2dArrayAndList(PART_1_SQUARES);
const getAllSquares = (allowRotation: boolean = false) =>
  data.arr.reduce<Square[]>((acc, row) => {
    const rowSquares = row.reduce<Square[]>((rowAcc, corner) => {
      const newSquares = findSquaresFromTopLeft(corner, data, allowRotation);
      rowAcc.push(...newSquares);
      return rowAcc;
    }, []);
    acc.push(...rowSquares);
    return acc;
  }, []);

const squares = getAllSquares();

console.log("--- PART 1 ---");
console.log(`Square count: ${squares.length}`);

const squaresWithRotation = getAllSquares(true);
console.log("--- PART 2 ---");
console.log(`Square count: ${squaresWithRotation.length}`);
