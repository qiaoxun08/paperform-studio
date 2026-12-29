import type { RecognitionResult } from './types';

export interface BatchEntry {
  result: RecognitionResult;
  sourceImages: string[];
}

export interface BatchState {
  saved: BatchEntry[];
  activeEntry: BatchEntry | null;
}

export function createBatchEntry(result: RecognitionResult, sourceImages: string[]): BatchEntry {
  return {
    result,
    sourceImages: [...sourceImages],
  };
}

export function saveActiveEntry(saved: BatchEntry[], activeEntry: BatchEntry | null): BatchState {
  if (!activeEntry) {
    return { saved, activeEntry: null };
  }
  return {
    saved: [...saved, activeEntry],
    activeEntry: null,
  };
}

export function editSavedEntry(
  saved: BatchEntry[],
  activeEntry: BatchEntry | null,
  index: number,
): BatchState {
  const target = saved[index];
  if (!target) {
    return { saved, activeEntry };
  }
  const remaining = saved.filter((_, i) => i !== index);
  return {
    saved: activeEntry ? [...remaining, activeEntry] : remaining,
    activeEntry: target,
  };
}

export function removeSavedEntry(saved: BatchEntry[], index: number): BatchEntry[] {
  return saved.filter((_, i) => i !== index);
}

export function getDisplayedImages(
  activeEntry: BatchEntry | null,
  stagedImages: string[],
): string[] {
  return activeEntry ? activeEntry.sourceImages : stagedImages;
}

export function shouldShowHighlight(
  activeEntry: BatchEntry | null,
  displayedImages: string[],
): boolean {
  return activeEntry !== null && displayedImages.length > 0;
}
