/**
 * Full years elapsed since `careerStart` ("YYYY-MM"), floored.
 */
export function getYearsOfExperience(careerStart: string, now: Date = new Date()): number {
  const [y, m] = careerStart.split("-").map(Number);
  let years = now.getFullYear() - y;
  if (now.getMonth() + 1 < m) years -= 1;
  return Math.max(0, years);
}
