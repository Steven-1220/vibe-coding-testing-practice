> 狀態：初始為 [ ]、完成為 [x]
> 注意：狀態只能在測試通過後由流程更新。
> 測試類型：前端元素、function 邏輯、驗證權限...

---

## [x] 【前端元素】渲染管理後台的基本元素

**範例輸入**：
1. 設定 user 為 `{ role: 'admin', username: 'Alice' }`
2. 渲染 AdminPage

**期待輸出**：
1. 出現標題「🛠️ 管理後台」
2. 出現「← 返回」連結，href 指向 /dashboard
3. 出現「登出」按鈕

---

## [x] 【前端元素】admin 角色顯示「管理員」badge

**範例輸入**：
1. 設定 user 為 `{ role: 'admin' }`
2. 渲染 AdminPage

**期待輸出**：
1. role-badge 顯示文字「管理員」

---

## [x] 【前端元素】非 admin 角色顯示「一般用戶」badge

**範例輸入**：
1. 設定 user 為 `{ role: 'user' }`
2. 渲染 AdminPage

**期待輸出**：
1. role-badge 顯示文字「一般用戶」

---

## [x] 【前端元素】頁面顯示管理員功能說明區塊

**範例輸入**：
1. 渲染 AdminPage

**期待輸出**：
1. 出現「只有 admin 角色可以訪問」
2. 出現「user 角色會被重定向」
3. 出現「受路由守衛保護」

---

## [x] 【function 邏輯】點擊登出後呼叫 logout 並導向 /login

**範例輸入**：
1. 渲染 AdminPage
2. 點擊「登出」按鈕

**期待輸出**：
1. logout 函式被呼叫一次
2. navigate 被呼叫，參數為 '/login' 且 replace: true、state: null
