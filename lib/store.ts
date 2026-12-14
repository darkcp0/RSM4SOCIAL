import type { MediaItem } from './adapters';

export type JobStatus = 'queued' | 'downloading' | 'done' | 'error';

export interface Job {
  id: string;
  itemId: string;
  title: string;
  platform: string;
  kind: MediaItem['kind'];
  quality: string;
  format: string;
  progress: number;
  status: JobStatus;
  createdAt: number;
  gradient: string;
}

const QUEUE = 'rsm4social:queue:v1';
const HISTORY = 'rsm4social:history:v1';
const EVENT = 'rsm4social:change';

function read<T>(key: string): T[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, items: T[]) {
  try {
    localStorage.setItem(key, JSON.stringify(items.slice(0, 60)));
  } catch {
    /* storage blocked: keep going without persistence */
  }
  window.dispatchEvent(new Event(EVENT));
}

export const getQueue = (): Job[] => (typeof window === 'undefined' ? [] : read<Job>(QUEUE));
export const getHistory = (): Job[] => (typeof window === 'undefined' ? [] : read<Job>(HISTORY));

export function addJob(job: Job) {
  write(QUEUE, [job, ...read<Job>(QUEUE)]);
}

export function updateJob(id: string, patch: Partial<Job>) {
  write(QUEUE, read<Job>(QUEUE).map((j) => (j.id === id ? { ...j, ...patch } : j)));
}

export function removeJob(id: string) {
  write(QUEUE, read<Job>(QUEUE).filter((j) => j.id !== id));
}

export function archiveJob(job: Job) {
  write(QUEUE, read<Job>(QUEUE).filter((j) => j.id !== job.id));
  write(HISTORY, [{ ...job, status: 'done', progress: 100 }, ...read<Job>(HISTORY).filter((h) => h.id !== job.id)]);
}

export function clearHistory() {
  write(HISTORY, []);
}

export function onStoreChange(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}
