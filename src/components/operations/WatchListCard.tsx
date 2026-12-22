// components/operations/WatchListCard.tsx  (adjust the import paths to your layout)
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import Icon from '../Icon';
import { SIGHTING_COLOR } from '../maps/OperationMap';
import {
  formatSightingTime,
  latestSightingId,
  sortSightings,
} from '../../../util/getWatchListEntry';
import type { WatchListEntry } from '../../../util/getWatchListEntry';

const VISIBLE = 5;

type Props = {
  watchList?: WatchListEntry | null;
  loading?: boolean;
  selectedSightingId: number | null;
  onSelectSighting: (id: number) => void;
};

// Details of the watch list entry linked to the operation, plus its
// sightings. Tapping a sighting shows it on the map.
const WatchListCard = ({
  watchList,
  loading = false,
  selectedSightingId,
  onSelectSighting,
}: Props) => {
  const [showAll, setShowAll] = useState(false);

  const header = (
    <View className="mb-3 flex-row items-center justify-between">
      <View className="flex-row items-center">
        <View className="h-8 w-8 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/40">
          <Icon name="alert-triangle" size={16} color={SIGHTING_COLOR} />
        </View>
        <Text className="ml-2 text-base font-semibold text-gray-900 dark:text-white">
          Watch list
        </Text>
      </View>
      {watchList?.status ? (
        <View
          className={`rounded-full px-2.5 py-0.5 ${
            watchList.status === 'active'
              ? 'bg-lime-100 dark:bg-lime-900/40'
              : 'bg-gray-100 dark:bg-slate-700'
          }`}
        >
          <Text
            className={`text-[11px] font-bold capitalize ${
              watchList.status === 'active'
                ? 'text-lime-700 dark:text-lime-400'
                : 'text-gray-600 dark:text-gray-300'
            }`}
          >
            {watchList.status}
          </Text>
        </View>
      ) : null}
    </View>
  );

  if (loading) {
    return (
      <View>
        {header}
        <ActivityIndicator color={SIGHTING_COLOR} />
      </View>
    );
  }

  if (!watchList) {
    return (
      <View>
        {header}
        <View className="flex-row items-start rounded-xl bg-red-50 p-3 dark:bg-red-900/20">
          <Icon name="alert-triangle" color="#EF4444" size={16} />
          <Text className="ml-2 flex-1 text-xs text-red-600 dark:text-red-400">
            Couldn't load the linked watch list entry. It may have been deleted.
          </Text>
        </View>
      </View>
    );
  }

  // sightings are only sent to some users
  const hasSightings = Array.isArray(watchList.sightings);
  const sorted = sortSightings(watchList.sightings ?? []);
  const latestId = latestSightingId(sorted);
  const shown = showAll ? sorted : sorted.slice(0, VISIBLE);

  return (
    <View>
      {header}

      <View className="flex-row">
        {watchList.image_url ? (
          <Image
            source={{ uri: watchList.image_url }}
            style={{ width: 56, height: 56, borderRadius: 12 }}
            accessibilityLabel={watchList.identifier}
          />
        ) : (
          <View className="h-14 w-14 items-center justify-center rounded-xl bg-gray-100 dark:bg-slate-700">
            <Icon name="user" tone="neutral" size={24} />
          </View>
        )}
        <View className="ml-3 flex-1">
          <Text
            numberOfLines={1}
            className="text-sm font-semibold text-gray-900 dark:text-white"
          >
            {watchList.type === 'vehicle' ? 'Vehicle' : 'Person'}:{' '}
            {watchList.identifier}
          </Text>
          {watchList.details ? (
            <Text
              numberOfLines={2}
              className="mt-0.5 text-xs text-gray-500 dark:text-gray-400"
            >
              {watchList.details}
            </Text>
          ) : null}
        </View>
      </View>

      {watchList.reason ? (
        <Text className="mt-3 text-xs text-gray-600 dark:text-gray-300">
          <Text className="font-semibold">Reason: </Text>
          {watchList.reason}
        </Text>
      ) : null}

      {hasSightings ? (
        <View className="mt-4">
          <Text className="mb-2 text-xs font-semibold text-gray-500 dark:text-gray-400">
            {sorted.length === 0
              ? 'No sightings recorded yet'
              : `${sorted.length} sighting${
                  sorted.length === 1 ? '' : 's'
                } · tap one to see it on the map`}
          </Text>

          {shown.map(s => {
            const selected = s.id === selectedSightingId;
            const latest = s.id === latestId;
            return (
              <Pressable
                key={s.id}
                onPress={() => onSelectSighting(s.id)}
                accessibilityRole="button"
                accessibilityLabel={`Sighting ${formatSightingTime(
                  s.created_at,
                )}. Show on map`}
                className={`mb-2 flex-row items-center rounded-xl border px-3 py-2.5 active:opacity-80 ${
                  selected
                    ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                    : 'border-gray-100 dark:border-slate-700'
                }`}
              >
                <View
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: latest ? SIGHTING_COLOR : '#FCA5A5',
                    borderWidth: 2,
                    borderColor: SIGHTING_COLOR,
                  }}
                />
                <Text className="ml-3 flex-1 text-sm text-gray-800 dark:text-gray-100">
                  {formatSightingTime(s.created_at)}
                </Text>
                {latest ? (
                  <Text className="mr-2 text-[11px] font-bold text-red-600 dark:text-red-400">
                    Latest
                  </Text>
                ) : null}
                <Icon
                  name="map-pin"
                  color={selected ? SIGHTING_COLOR : undefined}
                  tone={selected ? undefined : 'muted'}
                  size={16}
                />
              </Pressable>
            );
          })}

          {sorted.length > VISIBLE ? (
            <Pressable
              onPress={() => setShowAll(v => !v)}
              className="items-center py-1 active:opacity-70"
            >
              <Text className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                {showAll ? 'Show fewer' : `Show all ${sorted.length}`}
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
};

export default WatchListCard;
