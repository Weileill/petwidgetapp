import * as Notifications from "expo-notifications";

import type { NotificationSettings } from "@/pet/petTypes";

const DAILY_NOTIFICATION_ID = "pocket-gremlin-daily-reminder";
const DAILY_NOTIFICATION_CHANNEL_ID = "daily-reminder";

export function configureNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

async function prepareNotificationPermission(): Promise<boolean> {
  await Notifications.setNotificationChannelAsync(DAILY_NOTIFICATION_CHANNEL_ID, {
    name: "每日提醒",
    description: "每天提醒一次照顧小怪物。",
    importance: Notifications.AndroidImportance.DEFAULT,
  });

  const currentPermissions = await Notifications.getPermissionsAsync();
  if (currentPermissions.granted) return true;

  const requestedPermissions = await Notifications.requestPermissionsAsync();
  return requestedPermissions.granted;
}

export async function cancelDailyNotification(): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(DAILY_NOTIFICATION_ID);
}

export async function scheduleDailyNotification(
  settings: NotificationSettings,
): Promise<boolean> {
  await cancelDailyNotification();
  if (!settings.enabled) return true;

  const hasPermission = await prepareNotificationPermission();
  if (!hasPermission) return false;

  await Notifications.scheduleNotificationAsync({
    identifier: DAILY_NOTIFICATION_ID,
    content: {
      title: "Pocket Gremlin",
      body: "你的小怪今天還沒被理。",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: settings.hour,
      minute: settings.minute,
      channelId: DAILY_NOTIFICATION_CHANNEL_ID,
    },
  });

  return true;
}
