import type { PetEvent, PetEventType } from "@/pet/petTypes";

export function createPetEvent(
  type: PetEventType,
  message: string,
  now: Date,
): PetEvent {
  const createdAt = now.toISOString();

  return {
    id: `${type}-${createdAt}`,
    type,
    message,
    createdAt,
  };
}
