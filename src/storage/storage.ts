import AsyncStorage from "@react-native-async-storage/async-storage";

import { getAccessoriesForPet } from "@/pet/accessories";
import { createDefaultPet } from "@/pet/petLogic";
import type { Accessory, NotificationSettings, PetEvent, PetState } from "@/pet/petTypes";

export const STORAGE_KEYS = {
  PET_STATE: "pocket_gremlin.pet_state",
  PET_EVENTS: "pocket_gremlin.pet_events",
  ACCESSORIES: "pocket_gremlin.accessories",
  NOTIFICATION_SETTINGS: "pocket_gremlin.notification_settings",
} as const;

async function readStorageItem(key: string): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(key);
  } catch {
    throw new Error("Failed to read local data.");
  }
}

function isPetState(value: unknown): value is PetState {
  if (typeof value !== "object" || value === null) return false;

  const pet = value as Record<string, unknown>;
  const validMoodStates = [
    "normal",
    "happy",
    "hungry",
    "tired",
    "angry",
    "sleeping",
    "level_up",
    "weird",
  ];

  return (
    typeof pet.id === "string" &&
    typeof pet.name === "string" &&
    pet.species === "gremlin" &&
    typeof pet.level === "number" &&
    typeof pet.bond === "number" &&
    typeof pet.hunger === "number" &&
    typeof pet.mood === "number" &&
    typeof pet.energy === "number" &&
    typeof pet.currentMoodState === "string" &&
    validMoodStates.includes(pet.currentMoodState) &&
    typeof pet.skinId === "string" &&
    typeof pet.equippedAccessoryId === "string" &&
    typeof pet.lastOpenedAt === "string" &&
    typeof pet.createdAt === "string" &&
    typeof pet.updatedAt === "string"
  );
}

export async function loadPetState(): Promise<PetState> {
  const storedPet = await readStorageItem(STORAGE_KEYS.PET_STATE);
  if (storedPet === null) {
    const defaultPet = createDefaultPet();
    await savePetState(defaultPet);
    return defaultPet;
  }

  try {
    const parsedPet: unknown = JSON.parse(storedPet);
    if (isPetState(parsedPet)) return parsedPet;
  } catch {
    // Replace unreadable JSON with a valid default pet below.
  }

  const defaultPet = createDefaultPet();
  await savePetState(defaultPet);
  return defaultPet;
}

export async function savePetState(pet: PetState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.PET_STATE, JSON.stringify(pet));
  } catch {
    throw new Error("Failed to save pet state.");
  }
}

export async function resetPetState(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.PET_STATE);
  } catch {
    throw new Error("Failed to reset pet state.");
  }
}

function isPetEvent(value: unknown): value is PetEvent {
  if (typeof value !== "object" || value === null) return false;

  const event = value as Record<string, unknown>;
  const validEventTypes = [
    "fed",
    "played",
    "rested",
    "level_up",
    "accessory_unlocked",
    "mood_changed",
    "long_absence",
    "system",
  ];

  return (
    typeof event.id === "string" &&
    typeof event.type === "string" &&
    validEventTypes.includes(event.type) &&
    typeof event.message === "string" &&
    typeof event.createdAt === "string" &&
    Number.isFinite(new Date(event.createdAt).getTime())
  );
}

function getRecentEvents(events: PetEvent[]): PetEvent[] {
  return [...events]
    .sort(
      (first, second) =>
        new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime(),
    )
    .slice(0, 50);
}

export async function loadPetEvents(): Promise<PetEvent[]> {
  const storedEvents = await readStorageItem(STORAGE_KEYS.PET_EVENTS);
  if (storedEvents === null) return [];

  try {
    const parsedEvents: unknown = JSON.parse(storedEvents);
    if (!Array.isArray(parsedEvents)) return [];

    return getRecentEvents(parsedEvents.filter(isPetEvent));
  } catch {
    return [];
  }
}

export async function savePetEvents(events: PetEvent[]): Promise<void> {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEYS.PET_EVENTS,
      JSON.stringify(getRecentEvents(events)),
    );
  } catch {
    throw new Error("Failed to save pet events.");
  }
}

export async function addPetEvent(event: PetEvent): Promise<void> {
  const events = await loadPetEvents();
  await savePetEvents([event, ...events]);
}

function isAccessory(value: unknown): value is Accessory {
  if (typeof value !== "object" || value === null) return false;

  const accessory = value as Record<string, unknown>;
  return (
    typeof accessory.id === "string" &&
    typeof accessory.name === "string" &&
    typeof accessory.description === "string" &&
    typeof accessory.unlocked === "boolean" &&
    typeof accessory.unlockCondition === "string" &&
    typeof accessory.imageAsset === "string"
  );
}

export async function loadAccessories(): Promise<Accessory[]> {
  const storedAccessories = await readStorageItem(STORAGE_KEYS.ACCESSORIES);
  if (storedAccessories === null) return getAccessoriesForPet();

  try {
    const parsedAccessories: unknown = JSON.parse(storedAccessories);
    if (!Array.isArray(parsedAccessories)) return getAccessoriesForPet();

    return getAccessoriesForPet(parsedAccessories.filter(isAccessory));
  } catch {
    return getAccessoriesForPet();
  }
}

export async function saveAccessories(accessories: Accessory[]): Promise<void> {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEYS.ACCESSORIES,
      JSON.stringify(getAccessoriesForPet(accessories)),
    );
  } catch {
    throw new Error("Failed to save accessories.");
  }
}

function isNotificationSettings(value: unknown): value is NotificationSettings {
  if (typeof value !== "object" || value === null) return false;

  const settings = value as Record<string, unknown>;
  return (
    typeof settings.enabled === "boolean" &&
    typeof settings.hour === "number" &&
    Number.isInteger(settings.hour) &&
    settings.hour >= 0 &&
    settings.hour <= 23 &&
    typeof settings.minute === "number" &&
    Number.isInteger(settings.minute) &&
    settings.minute >= 0 &&
    settings.minute <= 59
  );
}

export async function loadNotificationSettings(): Promise<NotificationSettings> {
  const defaultSettings: NotificationSettings = {
    enabled: false,
    hour: 19,
    minute: 0,
  };

  const storedSettings = await readStorageItem(STORAGE_KEYS.NOTIFICATION_SETTINGS);
  if (storedSettings === null) return defaultSettings;

  try {
    const parsedSettings: unknown = JSON.parse(storedSettings);
    return isNotificationSettings(parsedSettings) ? parsedSettings : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

export async function saveNotificationSettings(
  settings: NotificationSettings,
): Promise<void> {
  if (!isNotificationSettings(settings)) {
    throw new Error("Invalid notification settings.");
  }

  try {
    await AsyncStorage.setItem(
      STORAGE_KEYS.NOTIFICATION_SETTINGS,
      JSON.stringify(settings),
    );
  } catch {
    throw new Error("Failed to save notification settings.");
  }
}
