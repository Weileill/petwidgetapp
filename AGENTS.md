# AGENTS.md

## 專案

本專案是 Pocket Gremlin，一款使用 Expo React Native TypeScript 製作的手機桌寵 app。

請以 `SPEC.md` 作為唯一規格來源。

## 硬性規則

- 不要加入 `SPEC.md` 以外的功能。
- 不要加入登入、後端、雲端同步、分析 SDK、廣告 SDK、AI API、付款、社交、聊天室、排行榜或使用者生成內容。
- 第一版必須是 local-first，本機資料優先。
- 程式碼要簡單、可維護，不要炫技。
- 每次只做指定的小任務。
- 不要重寫無關檔案。
- 不要建立不必要的大型抽象。
- 不要在回覆中貼大量解釋。

## 技術棧

- Expo
- React Native
- TypeScript
- Expo Router
- AsyncStorage
- 後期才加入 expo-notifications
- 後期才加入 expo-widgets

## 程式碼規則

- 使用 TypeScript 型別。
- 寵物邏輯放在 `src/pet/petLogic.ts`。
- 儲存邏輯放在 `src/storage/storage.ts`。
- UI components 保持小而清楚。
- 純邏輯不要寫在 React component 裡。
- 使用清楚的函式名稱。
- 避免過度工程化。

## 回覆格式

每次任務完成後，只用以下格式回覆：

1. 修改的檔案
2. 修改內容
3. 測試方式
4. 已知問題，如果有

請保持簡短。