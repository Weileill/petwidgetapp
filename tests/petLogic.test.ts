import assert from "node:assert/strict";
import test from "node:test";

import {
  applyTimeDecay,
  calculateLevel,
  clampStat,
  createDefaultPet,
  feedPet,
  getRandomDialogue,
  getPetMoodState,
  playWithPet,
  restPet,
} from "../src/pet/petLogic";
import { PET_DIALOGUES } from "../src/pet/petDialogues";
import { createPetEvent } from "../src/pet/petEvents";
import { getAccessoriesForPet } from "../src/pet/accessories";

function createPet() {
  return {
    ...createDefaultPet(),
    id: "test-pet",
    lastOpenedAt: new Date(2026, 6, 9, 23).toISOString(),
  };
}

test("clampStat keeps stats between 0 and 100", () => {
  assert.equal(clampStat(-1), 0);
  assert.equal(clampStat(50), 50);
  assert.equal(clampStat(101), 100);
});

test("calculateLevel follows bond thresholds", () => {
  assert.equal(calculateLevel(0), 1);
  assert.equal(calculateLevel(50), 2);
  assert.equal(calculateLevel(150), 3);
  assert.equal(calculateLevel(300), 4);
  assert.equal(calculateLevel(500), 5);
});

test("applyTimeDecay uses complete elapsed hours and long-absence penalty", () => {
  const pet = createPet();
  const now = new Date(2026, 6, 10, 12);
  const result = applyTimeDecay(pet, now);

  assert.equal(result.hunger, 31);
  assert.equal(result.mood, 34);
  assert.equal(result.energy, 96);
  assert.equal(result.lastOpenedAt, now.toISOString());
  assert.equal(pet.hunger, 70);
});

test("feed, play, and rest update their specified stats", () => {
  const now = new Date(2026, 6, 10, 12);
  const pet = createPet();

  const fed = feedPet(pet, now).pet;
  assert.deepEqual(
    [fed.hunger, fed.mood, fed.energy, fed.bond],
    [95, 75, 70, 3],
  );

  const played = playWithPet(pet, now).pet;
  assert.deepEqual(
    [played.hunger, played.mood, played.energy, played.bond],
    [65, 85, 55, 5],
  );

  const rested = restPet(pet, now).pet;
  assert.deepEqual(
    [rested.hunger, rested.mood, rested.energy, rested.bond],
    [65, 73, 100, 1],
  );
});

test("play and rest reject actions at their limits", () => {
  const now = new Date(2026, 6, 10, 12);
  const pet = createPet();

  assert.equal(playWithPet({ ...pet, energy: 20 }, now).rejected, true);
  assert.equal(restPet({ ...pet, energy: 100 }, now).rejected, true);
});

test("getPetMoodState follows state thresholds", () => {
  const pet = createPet();
  const midday = new Date(2026, 6, 10, 12);

  assert.equal(getPetMoodState({ ...pet, hunger: 25 }, midday), "hungry");
  assert.equal(getPetMoodState({ ...pet, energy: 20 }, midday), "tired");
  assert.equal(getPetMoodState({ ...pet, mood: 25 }, midday), "angry");
  assert.equal(getPetMoodState({ ...pet, mood: 80, hunger: 60 }, midday), "happy");
  assert.equal(getPetMoodState(pet, new Date(2026, 6, 10, 23)), "sleeping");
});

test("pet actions can temporarily use an awake mood at night", () => {
  const pet = createPet();
  const night = new Date(2026, 6, 10, 23);

  assert.equal(playWithPet(pet, night).pet.currentMoodState, "happy");
  assert.equal(getPetMoodState(pet, night), "sleeping");
});

test("getRandomDialogue returns a local dialogue for each mood state", () => {
  for (const state of Object.keys(PET_DIALOGUES) as (keyof typeof PET_DIALOGUES)[]) {
    assert.ok(PET_DIALOGUES[state].length >= 8);
    assert.ok(PET_DIALOGUES[state].includes(getRandomDialogue(state)));
  }
});

test("createPetEvent follows the PetEvent data model", () => {
  const now = new Date("2026-07-10T08:00:00.000Z");
  const event = createPetEvent("fed", "皮皮吃飽了一點。", now);

  assert.deepEqual(event, {
    id: "fed-2026-07-10T08:00:00.000Z",
    type: "fed",
    message: "皮皮吃飽了一點。",
    createdAt: "2026-07-10T08:00:00.000Z",
  });
});

test("getAccessoriesForPet applies wardrobe unlock rules", () => {
  const pet = {
    ...createPet(),
    level: 3,
    lastRestedAt: "2026-07-10T08:00:00.000Z",
  };
  const storedAccessories = getAccessoriesForPet().map((accessory) => ({
    ...accessory,
    unlocked: accessory.id === "cardboard_box" || accessory.unlocked,
  }));
  const accessories = getAccessoriesForPet(storedAccessories, pet);

  assert.equal(accessories.find((item) => item.id === "tiny_hat")?.unlocked, true);
  assert.equal(accessories.find((item) => item.id === "sunglasses")?.unlocked, true);
  assert.equal(accessories.find((item) => item.id === "cardboard_box")?.unlocked, true);
  assert.equal(accessories.find((item) => item.id === "sleep_cap")?.unlocked, true);
  assert.equal(accessories.find((item) => item.id === "star_pin")?.unlocked, false);
});
