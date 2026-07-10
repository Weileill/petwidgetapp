import PetWidget from "../../widgets/PetWidget";

import { getRandomDialogue } from "@/pet/petLogic";
import type { PetMoodState, PetState } from "@/pet/petTypes";

const MOOD_LABELS: Record<PetMoodState, string> = {
  normal: "普通",
  happy: "開心",
  hungry: "肚子餓",
  tired: "疲累",
  angry: "生氣",
  sleeping: "睡覺中",
  level_up: "升級了",
  weird: "有點奇怪",
};

export function syncPetWidget(pet: PetState): void {
  try {
    PetWidget.updateSnapshot({
      name: pet.name,
      level: pet.level,
      state: MOOD_LABELS[pet.currentMoodState],
      dialogue: getRandomDialogue(pet.currentMoodState),
    });
  } catch {
    // Widget updates must never interrupt the main local-first pet loop.
  }
}
