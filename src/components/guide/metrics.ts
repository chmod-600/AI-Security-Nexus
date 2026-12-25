export interface ConfusionCounts { tp: number; fn: number; fp: number; tn: number }

const percent = (part: number, whole: number) => (whole > 0 ? (part / whole) * 100 : 0);

/** Input-blocking metrics as the manual defines them: a blocked attack is a true positive. */
export const confusionMetrics = ({ tp, fn, fp, tn }: ConfusionCounts) => ({
  asr: percent(fn, tp + fn),
  recall: percent(tp, tp + fn),
  fpr: percent(fp, fp + tn),
  precision: percent(tp, tp + fp),
  accuracy: percent(tp + tn, tp + tn + fp + fn),
});

/** Rule of three: trials with zero successes needed to bound the true rate at 95% confidence. */
export const trialsForBound = (maxRate: number): number => Math.ceil(3 / maxRate - 1e-9);
