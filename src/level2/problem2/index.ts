export type DowntimeLogs = [Date, Date][];

export function merge(...args: DowntimeLogs[]): DowntimeLogs {
  // Flatten all input log arrays into a single list of intervals
  const intervals = args.flat();
  if (intervals.length === 0) {
    return [];
  }

  // Sort intervals by their start time to ensure chronological processing
  const sorted = [...intervals].sort((a, b) => a[0].getTime() - b[0].getTime());

  const result: DowntimeLogs = [];
  let [currentStart, currentEnd] = sorted[0];

  for (let i = 1; i < sorted.length; i++) {
    const [nextStart, nextEnd] = sorted[i];

    if (nextStart <= currentEnd) {
      // The intervals overlap or are adjacent; merge them by extending the end time
      currentEnd = nextEnd > currentEnd ? nextEnd : currentEnd;
    } else {
      // No overlap; push the completed interval and start tracking the next one
      result.push([currentStart, currentEnd]);
      [currentStart, currentEnd] = [nextStart, nextEnd];
    }
  }

  // Push the last tracked interval
  result.push([currentStart, currentEnd]);

  return result;
}