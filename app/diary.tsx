import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";

import type { PetEvent } from "@/pet/petTypes";
import { loadPetEvents } from "@/storage/storage";

export default function DiaryScreen() {
  const [events, setEvents] = useState<PetEvent[] | null>(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function initializeEvents() {
      try {
        const storedEvents = await loadPetEvents();
        if (isMounted) setEvents(storedEvents.slice(0, 50));
      } catch {
        if (isMounted) setLoadError("無法讀取本機日記。");
      }
    }

    void initializeEvents();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 24, gap: 12 }}
    >
      {loadError ? (
        <Text selectable style={{ color: "#666" }}>
          {loadError}
        </Text>
      ) : events === null ? (
        <Text selectable style={{ color: "#666" }}>
          載入日記中…
        </Text>
      ) : events.length === 0 ? (
        <Text selectable>小怪物今天還沒有做出值得記錄的怪事。</Text>
      ) : (
        events.map((event) => (
          <View
            key={event.id}
            style={{
              gap: 6,
              padding: 16,
              borderRadius: 14,
              borderCurve: "continuous",
              backgroundColor: "#f1eef8",
            }}
          >
            <Text selectable style={{ color: "#666", fontSize: 12 }}>
              {new Date(event.createdAt).toLocaleString("zh-TW")}
            </Text>
            <Text selectable>{event.message}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}
