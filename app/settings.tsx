import { useEffect, useState } from "react";
import { Pressable, ScrollView, Switch, Text, TextInput, View } from "react-native";

import {
  cancelDailyNotification,
  scheduleDailyNotification,
} from "@/notifications/notifications";
import type { NotificationSettings } from "@/pet/petTypes";
import {
  loadNotificationSettings,
  saveNotificationSettings,
} from "@/storage/storage";

function parseTime(hourText: string, minuteText: string) {
  if (!/^\d{1,2}$/.test(hourText) || !/^\d{1,2}$/.test(minuteText)) {
    return null;
  }

  const hour = Number(hourText);
  const minute = Number(minuteText);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;

  return { hour, minute };
}

export default function SettingsScreen() {
  const [settings, setSettings] = useState<NotificationSettings | null>(null);
  const [hourText, setHourText] = useState("19");
  const [minuteText, setMinuteText] = useState("00");
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function initializeSettings() {
      try {
        const storedSettings = await loadNotificationSettings();
        if (!isMounted) return;

        setSettings(storedSettings);
        setHourText(String(storedSettings.hour).padStart(2, "0"));
        setMinuteText(String(storedSettings.minute).padStart(2, "0"));
      } catch {
        if (isMounted) setMessage("無法讀取本機設定。");
      }
    }

    void initializeSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  async function applySettings(nextSettings: NotificationSettings) {
    const previousSettings = settings;
    setIsSaving(true);
    setMessage("");

    try {
      if (nextSettings.enabled) {
        const scheduled = await scheduleDailyNotification(nextSettings);
        if (!scheduled) {
          const disabledSettings = { ...nextSettings, enabled: false };
          await saveNotificationSettings(disabledSettings);
          setSettings(disabledSettings);
          setMessage("通知權限未開啟，提醒維持關閉。");
          return;
        }
      } else {
        await cancelDailyNotification();
      }

      await saveNotificationSettings(nextSettings);
      setSettings(nextSettings);
      setHourText(String(nextSettings.hour).padStart(2, "0"));
      setMinuteText(String(nextSettings.minute).padStart(2, "0"));
      setMessage(nextSettings.enabled ? "每日提醒已更新。" : "每日提醒已關閉。");
    } catch {
      if (previousSettings !== null) {
        try {
          if (previousSettings.enabled) {
            await scheduleDailyNotification(previousSettings);
          } else {
            await cancelDailyNotification();
          }
        } catch {
          // Keep the saved settings visible even if the system rollback also fails.
        }

        setSettings(previousSettings);
        setHourText(String(previousSettings.hour).padStart(2, "0"));
        setMinuteText(String(previousSettings.minute).padStart(2, "0"));
      }
      setMessage("提醒設定儲存失敗，請再試一次。");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggle(enabled: boolean) {
    if (settings === null || isSaving) return;

    if (!enabled) {
      await applySettings({ ...settings, enabled: false });
      return;
    }

    const time = parseTime(hourText, minuteText);
    if (time === null) {
      setMessage("請輸入 00–23 小時與 00–59 分鐘。");
      return;
    }

    await applySettings({ ...settings, ...time, enabled });
  }

  async function handleSaveTime() {
    if (settings === null || isSaving) return;

    const time = parseTime(hourText, minuteText);
    if (time === null) {
      setMessage("請輸入 00–23 小時與 00–59 分鐘。");
      return;
    }

    await applySettings({ ...settings, ...time });
  }

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 24, gap: 20 }}
    >
      {settings === null ? (
        <Text selectable style={{ color: "#666" }}>
          {message || "載入設定中…"}
        </Text>
      ) : (
        <>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <View style={{ flex: 1, gap: 4 }}>
              <Text selectable style={{ fontSize: 17, fontWeight: "700" }}>
                每日提醒
              </Text>
              <Text selectable style={{ color: "#666" }}>
                每天最多提醒一次。
              </Text>
            </View>
            <Switch
              accessibilityLabel="每日提醒"
              disabled={isSaving}
              value={settings.enabled}
              onValueChange={(enabled) => void handleToggle(enabled)}
            />
          </View>

          <View style={{ gap: 10 }}>
            <Text selectable style={{ fontSize: 17, fontWeight: "700" }}>
              提醒時間
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <TextInput
                accessibilityLabel="提醒小時"
                editable={!isSaving}
                keyboardType="number-pad"
                maxLength={2}
                onChangeText={(value) => setHourText(value.replace(/\D/g, ""))}
                selectTextOnFocus
                value={hourText}
                style={{
                  width: 64,
                  padding: 12,
                  borderRadius: 10,
                  borderCurve: "continuous",
                  backgroundColor: "#f1eef8",
                  fontSize: 18,
                  textAlign: "center",
                  fontVariant: ["tabular-nums"],
                }}
              />
              <Text selectable style={{ fontSize: 18 }}>
                :
              </Text>
              <TextInput
                accessibilityLabel="提醒分鐘"
                editable={!isSaving}
                keyboardType="number-pad"
                maxLength={2}
                onChangeText={(value) => setMinuteText(value.replace(/\D/g, ""))}
                selectTextOnFocus
                value={minuteText}
                style={{
                  width: 64,
                  padding: 12,
                  borderRadius: 10,
                  borderCurve: "continuous",
                  backgroundColor: "#f1eef8",
                  fontSize: 18,
                  textAlign: "center",
                  fontVariant: ["tabular-nums"],
                }}
              />
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            disabled={isSaving}
            onPress={() => void handleSaveTime()}
            style={{
              padding: 14,
              borderRadius: 12,
              borderCurve: "continuous",
              backgroundColor: "#2f2456",
              opacity: isSaving ? 0.5 : 1,
            }}
          >
            <Text style={{ color: "white", fontWeight: "600", textAlign: "center" }}>
              儲存提醒時間
            </Text>
          </Pressable>

          {message ? <Text selectable>{message}</Text> : null}
        </>
      )}
    </ScrollView>
  );
}
