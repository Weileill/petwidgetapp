import type { Accessory, PetState } from "@/pet/petTypes";

const ACCESSORY_DATA: Accessory[] = [
  {
    id: "default",
    name: "預設",
    description: "小怪物原本的樣子。",
    unlocked: true,
    unlockCondition: "一開始就有",
    imageAsset: "default",
  },
  {
    id: "tiny_hat",
    name: "小帽子",
    description: "一頂很有態度的小帽子。",
    unlocked: false,
    unlockCondition: "Level 2 解鎖",
    imageAsset: "accessory_tiny_hat.png",
  },
  {
    id: "sunglasses",
    name: "太陽眼鏡",
    description: "讓小怪物看起來很忙。",
    unlocked: false,
    unlockCondition: "Level 3 解鎖",
    imageAsset: "accessory_sunglasses.png",
  },
  {
    id: "cardboard_box",
    name: "紙箱",
    description: "怪物界的高級住宅。",
    unlocked: false,
    unlockCondition: "連續 3 天打開 app 解鎖",
    imageAsset: "accessory_cardboard_box.png",
  },
  {
    id: "sleep_cap",
    name: "睡帽",
    description: "休息時看起來更專業。",
    unlocked: false,
    unlockCondition: "第一次使用休息功能後解鎖",
    imageAsset: "accessory_sleep_cap.png",
  },
  {
    id: "star_pin",
    name: "星星別針",
    description: "高等級小怪物的證明。",
    unlocked: false,
    unlockCondition: "Level 5 解鎖",
    imageAsset: "accessory_star_pin.png",
  },
];

function meetsUnlockCondition(accessoryId: string, pet?: PetState): boolean {
  if (accessoryId === "default") return true;
  if (!pet) return false;
  if (accessoryId === "tiny_hat") return pet.level >= 2;
  if (accessoryId === "sunglasses") return pet.level >= 3;
  if (accessoryId === "sleep_cap") return pet.lastRestedAt !== undefined;
  if (accessoryId === "star_pin") return pet.level >= 5;
  return false;
}

export function getAccessoriesForPet(
  storedAccessories: Accessory[] = [],
  pet?: PetState,
): Accessory[] {
  return ACCESSORY_DATA.map((accessory) => ({
    ...accessory,
    unlocked:
      accessory.unlocked ||
      storedAccessories.some(
        (storedAccessory) =>
          storedAccessory.id === accessory.id && storedAccessory.unlocked,
      ) ||
      meetsUnlockCondition(accessory.id, pet),
  }));
}
