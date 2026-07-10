# Pocket Gremlin SPEC

## 1. Product Summary

Pocket Gremlin 是一款手機桌面寵物 app。使用者手機裡住著一隻像素小怪物，牠會根據使用者互動、時間經過、飢餓度、心情與體力改變狀態。使用者可以餵牠、跟牠玩、讓牠休息、解鎖配件，並在手機桌面 widget 上看到牠目前的樣子。

這不是效率工具，也不是完整遊戲。第一版目標是做出一隻「有個性、會反應、能放在桌面、讓人想戳牠」的小怪物。

## 2. Core Experience

使用者打開 app 後，應該立刻看到自己的小怪物。

使用者可以：

* 戳小怪物，讓牠做反應或說一句話
* 餵食，改善飢餓狀態
* 玩耍，提升心情與親密度
* 休息，恢復體力
* 查看目前狀態
* 解鎖並更換配件
* 查看小怪物最近發生的事件
* 開啟每日提醒
* 在桌面 widget 看到小怪物狀態

第一版的核心感覺是：

「牠好像真的住在我手機裡。」

## 3. Target Platform

第一版使用：

* Expo
* React Native
* TypeScript
* Expo Router
* AsyncStorage
* expo-notifications
* iOS widget later through expo-widgets

第一版資料全部存在本機，不使用後端、不登入、不雲端同步。

## 4. MVP Scope

第一版必須完成以下功能。

### 4.1 Pet Main Screen

主畫面顯示：

* 小怪物圖片
* 小怪物名字
* 等級
* 目前心情狀態
* 對話泡泡
* 飢餓度
* 心情值
* 體力值
* 親密度
* 餵食按鈕
* 玩耍按鈕
* 休息按鈕

使用者點擊小怪物時：

* 小怪物播放簡單反應動畫
* 顯示一段隨機台詞
* 可能小幅改變心情

### 4.2 Pet Actions

第一版有三個主要互動。

#### Feed

效果：

* hunger 增加
* mood 小幅增加
* bond 小幅增加
* energy 不變或小幅下降
* 新增一筆日記事件

限制：

* hunger 已經很高時，不應該無限增加
* 數值最高為 100

#### Play

效果：

* mood 增加
* bond 增加
* energy 下降
* hunger 小幅下降
* 新增一筆日記事件

限制：

* energy 太低時，不能玩耍
* energy 太低時，顯示小怪物拒絕台詞

#### Rest

效果：

* energy 增加
* mood 小幅增加或不變
* hunger 小幅下降
* 新增一筆日記事件

限制：

* energy 已滿時，顯示小怪物不想休息的台詞

### 4.3 Pet States

小怪物有以下狀態：

* normal
* happy
* hungry
* tired
* angry
* sleeping
* level_up
* weird

狀態判斷規則：

* hunger <= 25：hungry
* energy <= 20：tired
* mood <= 25：angry
* mood >= 80 且 hunger >= 60：happy
* 晚上 23:00 到早上 06:00：sleeping，但若使用者正在互動，可以暫時顯示其他狀態
* 升級當下：level_up
* 小機率觸發：weird
* 其他情況：normal

### 4.4 Time Decay

每次打開 app 時，根據上次開啟時間計算狀態變化。

規則：

* 每經過 1 小時，hunger 下降 3
* 每經過 1 小時，mood 下降 2
* 每經過 1 小時，energy 恢復 2
* 超過 12 小時未打開 app，額外 mood -10
* 超過 24 小時未打開 app，新增一筆日記事件：「小怪物覺得自己被遺忘了」
* 所有數值限制在 0 到 100 之間

### 4.5 Level and Bond

bond 是親密度。

規則：

* 餵食：bond +3
* 玩耍：bond +5
* 休息：bond +1
* 每天第一次打開 app：bond +5
* 連續 3 天打開 app：解鎖紙箱配件

等級計算：

* level 1：bond 0+
* level 2：bond 50+
* level 3：bond 150+
* level 4：bond 300+
* level 5：bond 500+

當 level 提升時：

* 顯示升級台詞
* 新增日記事件
* 可能解鎖新配件

### 4.6 Dialogue System

台詞不使用 AI API。第一版使用本機台詞庫。

台詞分類：

* normal
* happy
* hungry
* tired
* angry
* sleeping
* level_up
* weird
* tapped_too_much
* action_rejected

每個分類至少 8 到 10 句。

台詞風格：

* 短
* 有個性
* 像損友，但不要羞辱使用者
* 不攻擊外貌
* 不鼓勵不健康行為
* 不含色情、仇恨、暴力威脅或自傷內容

範例：

normal:

* 今天也住在你的手機裡，房租依然是零。
* 我剛剛在螢幕角落思考怪物哲學。
* 沒事，我只是看起來像有事。

hungry:

* 我餓了。再不餵我，我可能會開始吃通知。
* 飢餓值正在抗議。
* 你的手機裡有一隻快餓扁的小怪。

angry:

* 哇，你還記得我。感動，但不多。
* 我剛剛差點以為自己是被封印的 app。
* 你消失得很有藝術感。

sleeping:

* 這個時間還醒著？我們兩個都有問題。
* 我準備睡了，你也差不多吧。
* 夜深了，小怪物也需要充電。

level_up:

* 我變強了，但還是付不起房租。
* 等級提升。威嚴提升。實際用途仍然神秘。
* 我進化了。大概吧。

weird:

* 我剛剛聽到你的電量在哭。
* 螢幕裡的風今天很吵。
* 不要問我在幹嘛，我也不是很確定。

### 4.7 Wardrobe

第一版有簡單配件系統。

配件包括：

* default
* tiny_hat
* sunglasses
* cardboard_box
* sleep_cap
* star_pin

解鎖規則：

* default：一開始就有
* tiny_hat：level 2 解鎖
* sunglasses：level 3 解鎖
* cardboard_box：連續 3 天打開 app 解鎖
* sleep_cap：第一次使用休息功能後解鎖
* star_pin：level 5 解鎖

衣櫃頁可以：

* 查看已解鎖配件
* 查看未解鎖配件的條件
* 裝備一個配件
* 儲存目前配件

第一版只允許同時裝備一個配件。

### 4.8 Diary

日記頁顯示最近的小怪物事件。

事件來源：

* 餵食
* 玩耍
* 休息
* 升級
* 解鎖配件
* 太久沒打開 app
* 狀態明顯變化

每筆事件包含：

* event id
* event type
* message
* createdAt

第一版最多顯示最近 50 筆事件。

### 4.9 Notifications

第一版只做本機通知，不做遠端推播。

設定頁可以：

* 開啟或關閉每日提醒
* 選擇提醒時間
* 重設通知

通知範例：

* 你的小怪今天還沒被理。
* 螢幕裡傳來可疑的肚子叫聲。
* 牠正在假裝自己不想你。
* 小怪物今天也需要一點注意力。

通知限制：

* 每天最多一次
* 使用者可以完全關閉
* 不做騷擾式提醒

### 4.10 Widget

第一版後期加入 iOS 小型 widget。

Widget 顯示：

* 小怪物目前圖片
* 小怪物名字
* 目前狀態
* 一句短台詞
* 等級

Widget 點擊後打開 app。

Widget 不需要複雜互動。第一版只要能穩定顯示目前狀態即可。

## 5. Screens

### 5.1 Home Screen

內容：

* 背景房間
* 中央小怪物
* 對話泡泡
* 等級與名字
* 三個狀態條
* 餵食、玩耍、休息按鈕
* 前往衣櫃、日記、設定的入口

### 5.2 Wardrobe Screen

內容：

* 目前裝備配件
* 已解鎖配件列表
* 未解鎖配件列表
* 解鎖條件
* 裝備按鈕

### 5.3 Diary Screen

內容：

* 事件列表
* 每筆事件顯示時間與文字
* 空狀態文案：「小怪物今天還沒有做出值得記錄的怪事。」

### 5.4 Settings Screen

內容：

* 通知開關
* 通知時間
* 重設資料
* 隱私政策
* 關於 app
* 版本號

## 6. Data Models

### 6.1 PetState

```ts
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
```

### 6.2 PetEvent

```ts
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
```

### 6.3 Accessory

```ts
export type Accessory = {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
  unlockCondition: string;
  imageAsset: string;
};
```

### 6.4 NotificationSettings

```ts
export type NotificationSettings = {
  enabled: boolean;
  hour: number;
  minute: number;
};
```

## 7. Storage

第一版使用 AsyncStorage。

需要儲存：

* pet state
* pet events
* accessory unlock state
* notification settings

Storage keys:

```ts
const STORAGE_KEYS = {
  PET_STATE: "pocket_gremlin.pet_state",
  PET_EVENTS: "pocket_gremlin.pet_events",
  ACCESSORIES: "pocket_gremlin.accessories",
  NOTIFICATION_SETTINGS: "pocket_gremlin.notification_settings"
};
```

必須提供以下函式：

```ts
loadPetState()
savePetState(pet)
resetPetState()

loadPetEvents()
savePetEvents(events)
addPetEvent(event)

loadAccessories()
saveAccessories(accessories)

loadNotificationSettings()
saveNotificationSettings(settings)
```

所有 storage 函式都需要錯誤處理。

## 8. Pet Logic Functions

寵物邏輯應放在 `src/pet/petLogic.ts`，不要寫死在畫面 component 裡。

需要實作：

```ts
createDefaultPet(): PetState

applyTimeDecay(pet: PetState, now: Date): PetState

feedPet(pet: PetState, now: Date): {
  pet: PetState;
  eventMessage: string;
}

playWithPet(pet: PetState, now: Date): {
  pet: PetState;
  eventMessage: string;
  rejected?: boolean;
}

restPet(pet: PetState, now: Date): {
  pet: PetState;
  eventMessage: string;
  rejected?: boolean;
}

calculateLevel(bond: number): number

getPetMoodState(pet: PetState, now: Date): PetMoodState

getRandomDialogue(state: PetMoodState): string

clampStat(value: number): number
```

所有寵物邏輯函式應盡量是 pure functions，方便測試。

## 9. Assets

第一版需要以下素材。

### Pet Sprites

* gremlin_normal.png
* gremlin_happy.png
* gremlin_hungry.png
* gremlin_tired.png
* gremlin_angry.png
* gremlin_sleeping.png
* gremlin_level_up.png
* gremlin_weird.png

### Accessories

* accessory_tiny_hat.png
* accessory_sunglasses.png
* accessory_cardboard_box.png
* accessory_sleep_cap.png
* accessory_star_pin.png

### Backgrounds

* room_day.png
* room_night.png

### App Assets

* icon.png
* splash.png
* adaptive-icon.png

## 10. Animation Requirements

第一版只需要簡單動畫。

互動動畫：

* 點擊寵物：小怪物輕微跳動
* 餵食：小怪物短暫變開心
* 玩耍：小怪物左右晃動
* 休息：顯示睡覺狀態
* 升級：短暫放大再回復

不使用複雜動畫引擎。可以先用 React Native Animated 或 Reanimated。

## 11. Non-Goals

第一版明確不做：

* 使用者帳號
* 登入
* 雲端同步
* 社交功能
* 好友系統
* 公開留言
* 公開排行榜
* AI 對話
* 付費系統
* 抽卡
* 多寵物
* 複雜戰鬥系統
* 使用者上傳圖片
* 遠端推播
* 伺服器後端

任何 Codex 產生的程式碼都不應加入以上功能，除非之後另開新版本規格。

## 12. Privacy

第一版不收集個人資料。

資料處理原則：

* 所有寵物資料存在使用者裝置本機
* 不建立帳號
* 不上傳資料到伺服器
* 不追蹤使用者
* 不使用廣告 SDK
* 不使用分析 SDK
* 不收集位置
* 不讀取聯絡人
* 不讀取照片庫，除非未來加入自訂圖片功能；第一版不加入

需要提供簡單隱私政策頁面。

## 13. App Store Description Draft

Pocket Gremlin 是一隻住在你手機裡的小怪物。

餵牠、戳牠、陪牠玩，牠會根據你的互動和時間變化心情。牠可能開心、可能餓、可能睡著，也可能只是坐在螢幕裡思考一些完全不重要但很像大事的怪物哲學。

功能：

* 養一隻有個性的像素小怪物
* 餵食、玩耍、休息
* 解鎖配件
* 查看小怪物日記
* 每日提醒
* 桌面 widget 顯示小怪物狀態

這不是效率工具。
這是一個住在手機裡的奇怪室友。

## 14. Acceptance Criteria

第一版完成標準：

* 使用者第一次打開 app 時會自動建立一隻預設小怪物
* 關閉 app 後重新打開，寵物資料仍然存在
* 餵食會正確改變 hunger、mood、bond
* 玩耍會正確改變 mood、energy、bond
* 休息會正確恢復 energy
* 數值永遠保持在 0 到 100 之間，bond 例外
* 等級會根據 bond 正確提升
* 升級時會新增事件
* 日記頁會顯示最近事件
* 衣櫃可以裝備已解鎖配件
* 未解鎖配件不能裝備
* 通知可以開啟與關閉
* 使用者可以重設資料
* app 不需要登入即可使用
* app 沒有後端依賴
* app 可以在 development build 中正常運行

## 15. Suggested File Structure

```txt
pocket-gremlin/
  app/
    index.tsx
    wardrobe.tsx
    diary.tsx
    settings.tsx

  src/
    components/
      PetSprite.tsx
      DialogueBubble.tsx
      StatBar.tsx
      ActionButton.tsx
      AccessoryCard.tsx
      DiaryItem.tsx

    pet/
      petTypes.ts
      petLogic.ts
      petDialogues.ts
      petStore.ts
      petEvents.ts
      accessories.ts

    storage/
      storage.ts

    notifications/
      notifications.ts

    assets/
      pets/
      accessories/
      backgrounds/
      icons/

  widgets/
    PetWidget.tsx

  SPEC.md
  README.md
  package.json
  app.json
  eas.json
```

## 16. Development Rules for Codex

Codex should follow these rules:

1. Do not add features outside this SPEC.
2. Do not add backend services.
3. Do not add login.
4. Do not add AI API calls.
5. Do not add analytics or advertising SDKs.
6. Keep pet logic separate from UI components.
7. Prefer small files over one giant file.
8. Use TypeScript types.
9. After every change, explain:

   * What files changed
   * What the change does
   * How to test it
   * Any known limitations
10. Do not rewrite the entire project unless explicitly requested.

## 17. First Build Goal

The first build should only complete:

* Expo project setup
* Home screen
* Default pet state
* Local storage
* Feed / Play / Rest buttons
* Basic pet state calculation
* Dialogue bubble
* Simple event log

Widget, wardrobe, notifications, and polished animations should come after the base pet loop works.
