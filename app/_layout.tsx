import { Stack } from "expo-router";

import { configureNotificationHandler } from "@/notifications/notifications";

configureNotificationHandler();

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Pocket Gremlin" }} />
      <Stack.Screen name="wardrobe" options={{ title: "衣櫃" }} />
      <Stack.Screen name="diary" options={{ title: "日記" }} />
      <Stack.Screen name="settings" options={{ title: "設定" }} />
    </Stack>
  );
}
