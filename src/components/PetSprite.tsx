import { useEffect, useRef } from "react";
import { Animated, Easing, Text } from "react-native";

import type { PetMoodState } from "@/pet/petTypes";

type PetSpriteProps = {
  moodState: PetMoodState;
  accessoryId?: string;
  animationTrigger?: number;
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

export default function PetSprite({
  moodState,
  accessoryId = "default",
  animationTrigger = 0,
}: PetSpriteProps) {
  const placeholder = PLACEHOLDER_SPRITES[moodState];
  const accessoryPlaceholder = ACCESSORY_PLACEHOLDERS[accessoryId];
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (animationTrigger === 0) return;

    scale.stopAnimation();
    scale.setValue(1);

    const animation = Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.12,
        duration: 110,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 140,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
    ]);

    animation.start();
    return () => animation.stop();
  }, [animationTrigger, scale]);

  return (
    <Animated.View
      style={{
        width: 96,
        height: 96,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 24,
        borderCurve: "continuous",
        backgroundColor: placeholder.backgroundColor,
        transform: [{ scale }],
      }}
    >
      <Text style={{ fontSize: 64 }}>{placeholder.emoji}</Text>
      {accessoryPlaceholder ? (
        <Text style={{ position: "absolute", top: -10, right: -6, fontSize: 34 }}>
          {accessoryPlaceholder}
        </Text>
      ) : null}
    </Animated.View>
  );
}
