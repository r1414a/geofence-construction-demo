// In-memory mutable store with React subscription. No backend.
import { useSyncExternalStore } from "react";
import {
  workers as initialWorkers,
  organizations as initialOrganizations,
  sites as initialSites,
  devices as initialDevices,
  alerts as initialAlerts,
  notifications as initialNotifications,
} from "./mock-data";

type Listener = () => void;

function makeCollection<T extends { id: string }>(seed: T[]) {
  let items: T[] = [...seed];
  const listeners = new Set<Listener>();
  const emit = () => listeners.forEach((l) => l());
  return {
    getAll: () => items,
    subscribe: (fn: Listener) => {
      listeners.add(fn);
      return () => { listeners.delete(fn); };
    },
    add: (item: T) => { items = [item, ...items]; emit(); },
    update: (id: string, patch: Partial<T>) => {
      items = items.map((it) => (it.id === id ? { ...it, ...patch } : it));
      emit();
    },
    remove: (id: string) => {
      items = items.filter((it) => it.id !== id);
      emit();
    },
  };
}

export const workersStore = makeCollection(initialWorkers);
export const organizationsStore = makeCollection(initialOrganizations);
export const sitesStore = makeCollection(initialSites);
export const devicesStore = makeCollection(initialDevices);
export const alertsStore = makeCollection(initialAlerts);
export const notificationsStore = makeCollection(initialNotifications);

export function useCollection<T extends { id: string }>(store: ReturnType<typeof makeCollection<T>>) {
  return useSyncExternalStore(store.subscribe, store.getAll, store.getAll);
}

export function nextId(prefix: string, existing: { id: string }[]) {
  const nums = existing
    .map((e) => parseInt(e.id.replace(/[^0-9]/g, ""), 10))
    .filter((n) => !Number.isNaN(n));
  const max = nums.length ? Math.max(...nums) : 1000;
  return `${prefix}-${max + 1}`;
}
