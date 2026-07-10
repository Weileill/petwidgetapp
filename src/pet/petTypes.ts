export type PetMoodState =
  | "normal"
  | "happy"
  | "hungry"
  | "tired"
  | "angry"
  | "sleeping"
  | "level_up"
  | "weird";

export type PetState = {
  id: string;
  name: string;
  species: "gremlin";
  level: number;
  bond: number;
  hunger: number;
  mood: number;
  energy: number;
  currentMoodState: PetMoodState;
  skinId: string;
  equippedAccessoryId: string;
  lastOpenedAt: string;
  lastFedAt?: string;
  lastPlayedAt?: string;
  lastRestedAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type PetEventType =
  | "fed"
  | "played"
  | "rested"
  | "level_up"
  | "accessory_unlocked"
  | "mood_changed"
  | "long_absence"
  | "system";

export type PetEvent = {
  id: string;
  type: PetEventType;
  message: string;
  createdAt: string;
};

export type Accessory = {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
  unlockCondition: string;
  imageAsset: string;
};

export type NotificationSettings = {
  enabled: boolean;
  hour: number;
  minute: number;
};
