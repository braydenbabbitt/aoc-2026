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
): Square[] => {
  const topRightXs = corners.arr[topLeftIndex.y]
    .filter((corner) => corner.x > topLeftIndex.x)
    .map((corner) => ({ corner, distance: corner.x - topLeftIndex.x }));

  const squares = topRightXs.reduce<Square[]>((acc, topRightX) => {
    const bottomLeftCoords = {
      x: topLeftIndex.x,
      y: topLeftIndex.y + topRightX.distance,
    };
    const hasBottomLeft = corners.list.has(getIndexKey(bottomLeftCoords));
    if (!hasBottomLeft) return acc;

    const bottomRightCoords = {
      x: topLeftIndex.x + topRightX.distance,
      y: topLeftIndex.y + topRightX.distance,
    };
    const hasBottomRight = corners.list.has(getIndexKey(bottomRightCoords));
    if (!hasBottomRight) return acc;

    const topRightCoords = { x: topRightX.corner.x, y: topRightX.corner.y };
    acc.push({
      topLeft: topLeftIndex,
      topRight: topRightCoords,
      bottomLeft: bottomLeftCoords,
      bottomRight: bottomRightCoords,
    });

    return acc;
  }, []);

  return squares;
};

const data = convertTextToCorners2dArrayAndList(PART_1_SQUARES);
const squares = data.arr.reduce<Square[]>((acc, row) => {
  const rowSquares = row.reduce<Square[]>((rowAcc, corner) => {
    const newSquares = findSquaresFromTopLeft(corner, data);
    rowAcc.push(...newSquares);
    return rowAcc;
  }, []);
  acc.push(...rowSquares);
  return acc;
}, []);

console.log("--- PART 1 ---");
console.log(`Square count: ${squares.length}`);
