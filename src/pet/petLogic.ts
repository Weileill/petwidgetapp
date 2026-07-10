import { PET_DIALOGUES } from "@/pet/petDialogues";
import type { PetMoodState, PetState } from "@/pet/petTypes";

type PetActionResult = {
  pet: PetState;
  eventMessage: string;
  rejected?: boolean;
};

const HOUR_IN_MS = 60 * 60 * 1000;
const PLAY_ENERGY_MINIMUM = 20;

export function createDefaultPet(): PetState {
  const now = new Date();
  const timestamp = now.toISOString();

  return {
    id: `pet-${now.getTime()}`,
    name: "皮皮",
    species: "gremlin",
    level: 1,
    bond: 0,
    hunger: 70,
    mood: 70,
    energy: 70,
    currentMoodState: "normal",
    skinId: "default",
    equippedAccessoryId: "default",
    lastOpenedAt: timestamp,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

function getAwakeMoodState(pet: PetState): PetMoodState {
  if (pet.hunger <= 25) return "hungry";
  if (pet.energy <= 20) return "tired";
  if (pet.mood <= 25) return "angry";
  if (pet.mood >= 80 && pet.hunger >= 60) return "happy";
  return "normal";
}

function finalizePet(
  pet: PetState,
  previousLevel: number,
  now: Date,
  isInteraction = false,
): PetState {
  const level = calculateLevel(pet.bond);
  const updatedPet = {
    ...pet,
    level,
    updatedAt: now.toISOString(),
  };

  return {
    ...updatedPet,
    currentMoodState:
      level > previousLevel
        ? "level_up"
        : isInteraction
          ? getAwakeMoodState(updatedPet)
          : getPetMoodState(updatedPet, now),
  };
}

export function applyTimeDecay(pet: PetState, now: Date): PetState {
  const lastOpenedTime = new Date(pet.lastOpenedAt).getTime();
  const elapsedMilliseconds = Number.isFinite(lastOpenedTime)
    ? Math.max(0, now.getTime() - lastOpenedTime)
    : 0;
  const elapsedHours = Math.floor(elapsedMilliseconds / HOUR_IN_MS);
  const longAbsenceMoodPenalty = elapsedMilliseconds > 12 * HOUR_IN_MS ? 10 : 0;

  return finalizePet(
    {
      ...pet,
      hunger: clampStat(pet.hunger - elapsedHours * 3),
      mood: clampStat(pet.mood - elapsedHours * 2 - longAbsenceMoodPenalty),
      energy: clampStat(pet.energy + elapsedHours * 2),
      lastOpenedAt: now.toISOString(),
    },
    pet.level,
    now,
  );
}

export function feedPet(pet: PetState, now: Date): PetActionResult {
  return {
    pet: finalizePet(
      {
        ...pet,
        hunger: clampStat(pet.hunger + 25),
        mood: clampStat(pet.mood + 5),
        bond: pet.bond + 3,
        lastFedAt: now.toISOString(),
      },
      pet.level,
      now,
      true,
    ),
    eventMessage: "皮皮吃飽了一點。",
  };
}

export function playWithPet(pet: PetState, now: Date): PetActionResult {
  if (pet.energy <= PLAY_ENERGY_MINIMUM) {
    return {
      pet,
      eventMessage: "皮皮太累了，現在不想玩。",
      rejected: true,
    };
  }

  return {
    pet: finalizePet(
      {
        ...pet,
        mood: clampStat(pet.mood + 15),
        energy: clampStat(pet.energy - 15),
        hunger: clampStat(pet.hunger - 5),
        bond: pet.bond + 5,
        lastPlayedAt: now.toISOString(),
      },
      pet.level,
      now,
      true,
    ),
    eventMessage: "皮皮玩得很開心。",
  };
}

export function restPet(pet: PetState, now: Date): PetActionResult {
  if (pet.energy >= 100) {
    return {
      pet,
      eventMessage: "皮皮精神很好，現在不想休息。",
      rejected: true,
    };
  }

  return {
    pet: finalizePet(
      {
        ...pet,
        energy: clampStat(pet.energy + 30),
        mood: clampStat(pet.mood + 3),
        hunger: clampStat(pet.hunger - 5),
        bond: pet.bond + 1,
        lastRestedAt: now.toISOString(),
      },
      pet.level,
      now,
      true,
    ),
    eventMessage: "皮皮休息了一會。",
  };
}

export function calculateLevel(bond: number): number {
  if (bond >= 500) return 5;
  if (bond >= 300) return 4;
  if (bond >= 150) return 3;
  if (bond >= 50) return 2;
  return 1;
}

export function getPetMoodState(pet: PetState, now: Date): PetMoodState {
  const hour = now.getHours();

  if (hour >= 23 || hour < 6) return "sleeping";
  return getAwakeMoodState(pet);
}

export function getRandomDialogue(state: PetMoodState): string {
  const dialogues = PET_DIALOGUES[state];
  const randomIndex = Math.floor(Math.random() * dialogues.length);
  return dialogues[randomIndex];
}

export function clampStat(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(100, Math.max(0, value));
}
