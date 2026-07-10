import { Text, View } from "react-native";

import type { PetMoodState } from "@/pet/petTypes";

type PetSpriteProps = {
  moodState: PetMoodState;
  accessoryId?: string;
};

const ACCESSORY_PLACEHOLDERS: Record<string, string | undefined> = {
  default: undefined,
  tiny_hat: "🎩",
  sunglasses: "🕶️",
  cardboard_box: "📦",
  sleep_cap: "🌙",
  star_pin: "⭐",
};

const PLACEHOLDER_SPRITES: Record<
  PetMoodState,
  { emoji: string; backgroundColor: string }
> = {
  normal: { emoji: "👾", backgroundColor: "#e8e2f5" },
  happy: { emoji: "😄", backgroundColor: "#fff2b8" },
  hungry: { emoji: "😋", backgroundColor: "#ffe0c2" },
  tired: { emoji: "🥱", backgroundColor: "#dce5f5" },
  angry: { emoji: "😠", backgroundColor: "#ffd6d6" },
  sleeping: { emoji: "😴", backgroundColor: "#d8d8ef" },
  level_up: { emoji: "🌟", backgroundColor: "#fff0a8" },
  weird: { emoji: "🤪", backgroundColor: "#d9f3e5" },
};

export default function PetSprite({ moodState, accessoryId = "default" }: PetSpriteProps) {
  const placeholder = PLACEHOLDER_SPRITES[moodState];
  const accessoryPlaceholder = ACCESSORY_PLACEHOLDERS[accessoryId];

  return (
    <View
      style={{
        width: 96,
        height: 96,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 24,
        borderCurve: "continuous",
        backgroundColor: placeholder.backgroundColor,
      }}
    >
      <Text style={{ fontSize: 64 }}>{placeholder.emoji}</Text>
      {accessoryPlaceholder ? (
        <Text style={{ position: "absolute", top: -10, right: -6, fontSize: 34 }}>
          {accessoryPlaceholder}
        </Text>
      ) : null}
    </View>
  );
}
