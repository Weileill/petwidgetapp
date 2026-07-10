import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { getAccessoriesForPet } from "@/pet/accessories";
import type { Accessory, PetState } from "@/pet/petTypes";
import {
  loadAccessories,
  loadPetState,
  saveAccessories,
  savePetState,
} from "@/storage/storage";

export default function WardrobeScreen() {
  const [pet, setPet] = useState<PetState | null>(null);
  const [accessories, setAccessories] = useState<Accessory[] | null>(null);
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function initializeWardrobe() {
      try {
        const [loadedPet, storedAccessories] = await Promise.all([
          loadPetState(),
          loadAccessories(),
        ]);
        const updatedAccessories = getAccessoriesForPet(storedAccessories, loadedPet);

        try {
          await saveAccessories(updatedAccessories);
        } catch {
          if (isMounted) setMessage("配件解鎖狀態暫時無法儲存。");
        }

        if (isMounted) {
          setPet(loadedPet);
          setAccessories(updatedAccessories);
        }
      } catch {
        if (isMounted) setMessage("無法讀取本機衣櫃資料。");
      }
    }

    void initializeWardrobe();

    return () => {
      isMounted = false;
    };
  }, []);

  async function equipAccessory(accessory: Accessory) {
    if (!accessory.unlocked || pet === null || isSaving) return;

    const previousPet = pet;
    const updatedPet = {
      ...pet,
      equippedAccessoryId: accessory.id,
      updatedAt: new Date().toISOString(),
    };

    setPet(updatedPet);
    setMessage(`已裝備${accessory.name}。`);
    setIsSaving(true);

    try {
      await savePetState(updatedPet);
    } catch {
      setPet(previousPet);
      setMessage("裝備狀態儲存失敗，請再試一次。");
    } finally {
      setIsSaving(false);
    }
  }

  function renderAccessoryList(items: Accessory[]) {
    return items.map((accessory) => {
      const isEquipped = pet?.equippedAccessoryId === accessory.id;

      return (
        <View
          key={accessory.id}
          style={{
            gap: 8,
            padding: 16,
            borderRadius: 14,
            borderCurve: "continuous",
            backgroundColor: "#f1eef8",
          }}
        >
          <Text selectable style={{ fontSize: 17, fontWeight: "700" }}>
            {accessory.name}
          </Text>
          <Text selectable>{accessory.description}</Text>
          <Text selectable style={{ color: "#666", fontSize: 13 }}>
            {accessory.unlockCondition}
          </Text>
          <Pressable
            accessibilityRole="button"
            disabled={!accessory.unlocked || isEquipped || isSaving}
            onPress={() => void equipAccessory(accessory)}
            style={{
              padding: 12,
              borderRadius: 10,
              borderCurve: "continuous",
              backgroundColor: accessory.unlocked ? "#2f2456" : "#aaa",
              opacity: isEquipped || isSaving ? 0.6 : 1,
            }}
          >
            <Text style={{ color: "white", fontWeight: "600", textAlign: "center" }}>
              {isEquipped ? "已裝備" : accessory.unlocked ? "裝備" : "未解鎖"}
            </Text>
          </Pressable>
        </View>
      );
    });
  }

  const unlockedAccessories = accessories?.filter((accessory) => accessory.unlocked) ?? [];
  const lockedAccessories = accessories?.filter((accessory) => !accessory.unlocked) ?? [];

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 24, gap: 16 }}
    >
      {accessories === null || pet === null ? (
        <Text selectable style={{ color: "#666" }}>
          {message || "載入衣櫃中…"}
        </Text>
      ) : (
        <>
          {message ? <Text selectable>{message}</Text> : null}
          <Text selectable style={{ fontSize: 20, fontWeight: "700" }}>
            已解鎖
          </Text>
          {renderAccessoryList(unlockedAccessories)}
          <Text selectable style={{ fontSize: 20, fontWeight: "700" }}>
            未解鎖
          </Text>
          {renderAccessoryList(lockedAccessories)}
        </>
      )}
    </ScrollView>
  );
}
