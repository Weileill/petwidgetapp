import { Link, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import PetSprite from "@/components/PetSprite";
import { createPetEvent } from "@/pet/petEvents";
import { feedPet, getRandomDialogue, playWithPet, restPet } from "@/pet/petLogic";
import type { PetEventType, PetState } from "@/pet/petTypes";
import { addPetEvent, loadPetState, savePetState } from "@/storage/storage";

type PetAction = (pet: PetState, now: Date) => {
  pet: PetState;
  eventMessage: string;
  rejected?: boolean;
};

type ActionEventType = Extract<PetEventType, "fed" | "played" | "rested">;

const pages = [
  { href: "/wardrobe" as const, label: "衣櫃" },
  { href: "/diary" as const, label: "日記" },
  { href: "/settings" as const, label: "設定" },
];

export default function HomeScreen() {
  const [pet, setPet] = useState<PetState | null>(null);
  const [dialogue, setDialogue] = useState("小怪物正在等待第一個互動。");
  const [isSaving, setIsSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      async function initializePet() {
        const loadedPet = await loadPetState();
        if (isMounted) setPet(loadedPet);
      }

      void initializePet();

      return () => {
        isMounted = false;
      };
    }, []),
  );

  async function handleAction(action: PetAction, eventType: ActionEventType) {
    if (pet === null || isSaving) return;

    const previousPet = pet;
    const now = new Date();
    const result = action(pet, now);
    setPet(result.pet);
    setDialogue(getRandomDialogue(result.pet.currentMoodState));
    setIsSaving(true);

    let petWasSaved = false;

    try {
      await savePetState(result.pet);
      petWasSaved = true;

      if (!result.rejected) {
        await addPetEvent(createPetEvent(eventType, result.eventMessage, now));

        if (result.pet.level > previousPet.level) {
          await addPetEvent(
            createPetEvent(
              "level_up",
              `${result.pet.name}升到 Level ${result.pet.level}。`,
              new Date(now.getTime() + 1),
            ),
          );
        }
      }
    } catch {
      if (petWasSaved) {
        setDialogue("狀態已儲存，但日記記錄失敗。");
      } else {
        setPet(previousPet);
        setDialogue("儲存失敗，請再試一次。");
      }
    } finally {
      setIsSaving(false);
    }
  }

  const stats = pet
    ? [
        { label: "Hunger", value: pet.hunger },
        { label: "Mood", value: pet.mood },
        { label: "Energy", value: pet.energy },
        { label: "Bond", value: pet.bond },
      ]
    : [];

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 24, gap: 24 }}
    >
      {pet === null ? (
        <Text selectable style={{ textAlign: "center", color: "#666" }}>
          載入小怪物中…
        </Text>
      ) : (
        <>
          <View style={{ alignItems: "center", gap: 12, paddingVertical: 24 }}>
            <Pressable
              accessibilityLabel="點擊小怪物"
              accessibilityRole="button"
              onPress={() => setDialogue(getRandomDialogue(pet.currentMoodState))}
            >
              <PetSprite
                moodState={pet.currentMoodState}
                accessoryId={pet.equippedAccessoryId}
              />
            </Pressable>
            <Text selectable style={{ fontSize: 24, fontWeight: "700" }}>
              {pet.name}
            </Text>
            <Text selectable style={{ color: "#666", fontVariant: ["tabular-nums"] }}>
              Level {pet.level}
            </Text>
          </View>

          <View
            style={{
              gap: 12,
              padding: 16,
              borderRadius: 14,
              borderCurve: "continuous",
              backgroundColor: "#f1eef8",
            }}
          >
            {stats.map((stat) => (
              <View
                key={stat.label}
                style={{ flexDirection: "row", justifyContent: "space-between" }}
              >
                <Text selectable>{stat.label}</Text>
                <Text selectable style={{ fontWeight: "600", fontVariant: ["tabular-nums"] }}>
                  {stat.value}
                </Text>
              </View>
            ))}
          </View>

          <View
            style={{
              padding: 16,
              borderRadius: 14,
              borderCurve: "continuous",
              backgroundColor: "#fff4d6",
            }}
          >
            <Text selectable style={{ textAlign: "center" }}>
              {dialogue}
            </Text>
          </View>

          <View style={{ flexDirection: "row", gap: 10 }}>
            {[
              { label: "Feed", action: feedPet, eventType: "fed" as const },
              { label: "Play", action: playWithPet, eventType: "played" as const },
              { label: "Rest", action: restPet, eventType: "rested" as const },
            ].map((item) => (
              <Pressable
                key={item.label}
                accessibilityRole="button"
                disabled={isSaving}
                onPress={() => void handleAction(item.action, item.eventType)}
                style={{
                  flex: 1,
                  padding: 14,
                  borderRadius: 12,
                  borderCurve: "continuous",
                  backgroundColor: "#2f2456",
                  opacity: isSaving ? 0.5 : 1,
                }}
              >
                <Text style={{ color: "white", fontWeight: "600", textAlign: "center" }}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      )}

      <View style={{ gap: 12 }}>
        {pages.map((page) => (
          <Link key={page.href} href={page.href} asChild>
            <Pressable style={{ borderRadius: 14, borderCurve: "continuous", padding: 14 }}>
              <Text style={{ color: "#2f2456", fontWeight: "600", textAlign: "center" }}>
                {page.label}
              </Text>
            </Pressable>
          </Link>
        ))}
      </View>
    </ScrollView>
  );
}
