import { ScrollView, Text } from "react-native";

export default function SettingsScreen() {
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: 24 }}>
      <Text selectable>設定功能將在後續階段實作。</Text>
    </ScrollView>
  );
}
