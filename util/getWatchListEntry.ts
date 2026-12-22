// util/getWatchListEntry.ts
// Loads the watch list entry linked to an operation (operation.watch_list_id),
// including its sightings when the API returns them for this user.

export type Sighting = {
  id: number;
  latitude: number | string;
  longitude: number | string;
  created_at: string;
};

export type WatchListEntry = {
  id: number;
  type: 'person' | 'vehicle';
  identifier: string;
  details?: string | null;
  reason?: string | null;
  status?: string | null;
  image_url?: string | null;
  /** only present when the API sends sightings to this user */
  sightings?: Sighting[];
};

export const getWatchListEntry = async ({
  base_url,
  token,
  watch_list_id,
}: {
  base_url: string;
  token: string;
  watch_list_id: number;
}): Promise<WatchListEntry> => {
  // TODO: point this at the same endpoint your web `useWatchListEntry` calls.
  const res = await fetch(`${base_url}watch-list/${watch_list_id}`, {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) throw new Error(`Watch list request failed (${res.status})`);
  const json = await res.json();
  return (json?.data ?? json) as WatchListEntry;
};

const time = (s: Sighting) => new Date(s.created_at).getTime();

/** newest first; sightings with an unreadable date go last */
export const sortSightings = (sightings: Sighting[]) =>
  [...sightings].sort(
    (a, b) => (Number(time(b)) || 0) - (Number(time(a)) || 0),
  );

export const latestSightingId = (sightings: Sighting[]): number | null =>
  sortSightings(sightings)[0]?.id ?? null;

export const formatSightingTime = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? 'Unknown time'
    : d.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
};