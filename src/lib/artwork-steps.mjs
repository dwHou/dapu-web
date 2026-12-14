/** Fixed illustration coordinates, shared by generated images and decorative scenes. */
const stones = [[170, 260], [330, 260], [170, 420], [330, 420], [250, 340], [250, 260]];
export const conceptSteps = Object.freeze(stones.map(([x, y], index) => Object.freeze({
  number: index + 1, x, y, rowY: 206 + index * 34,
  path: `M${x} ${y}C380 ${y} 365 340 448 340C495 340 490 ${219 + index * 34} 532 ${219 + index * 34}`,
  targetX: 503, targetY: 206 + index * 34, targetWidth: 714, targetHeight: 32,
})));

export const replaySteps = Object.freeze([
  { number: 1, x: 635, y: 530, rowY: 405, path: 'M220 370C365 350 430 500 635 530C820 558 968 390 1130 405L1180 424' },
  { number: 2, x: 737, y: 530, rowY: 481, path: 'M300 590C430 624 544 526 737 530C920 535 1005 464 1130 483L1180 500' },
  { number: 3, x: 835, y: 530, rowY: 558, path: 'M420 490C555 468 635 533 835 530C970 529 1020 548 1130 561L1180 577' },
  { number: 4, x: 740, y: 612, rowY: 637, path: 'M220 650C403 738 556 646 740 612C908 579 1010 640 1130 645L1180 656' },
].map(step => Object.freeze({ ...step, targetX: 1168, targetY: step.rowY, targetWidth: 254, targetHeight: 42 })));

export function conceptStep(number) {
  if (!Number.isInteger(number) || number < 1 || number > 6) throw new Error('Concept step must be an integer from 1 to 6');
  return conceptSteps[number - 1];
}
