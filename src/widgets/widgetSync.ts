import type { PetState } from "@/pet/petTypes";

export function syncPetWidget(_pet: PetState): void {
  // iOS uses widgetSync.ios.ts. Other platforms intentionally do nothing.
}
