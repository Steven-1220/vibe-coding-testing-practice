> 狀態：初始為 [ ]、完成為 [x]
> 注意：狀態只能在測試通過後由流程更新。
> 測試類型：前端元素、function 邏輯、Mock API、驗證權限...

---

## [x] 【前端元素】顯示使用者名稱與歡迎訊息

**範例輸入**：
1. 設定 user 為 `{ username: 'Alice', role: 'user' }`
2. 渲染 DashboardPage（productApi.getProducts resolve 空陣列）

**期待輸出**：
1. 出現「Welcome, Alice 👋」
2. avatar 顯示首字母「A」

---

## [x] 【前端元素】user 角色不顯示「管理後台」連結

**範例輸入**：
1. 設定 user 為 `{ username: 'Bob', role: 'user' }`
2. 渲染 DashboardPage

**期待輸出**：
1. 畫面上不出現「🛠️ 管理後台」連結

---

## [x] 【前端元素】admin 角色顯示「管理後台」連結

**範例輸入**：
1. 設定 user 為 `{ username: 'Alice', role: 'admin' }`
2. 渲染 DashboardPage

**期待輸出**：
1. 出現「🛠️ 管理後台」連結，href 指向 /admin

---

## [x] 【前端元素】商品載入中顯示 loading 狀態

**範例輸入**：
1. 模擬 productApi.getProducts 為 pending（不 resolve）
2. 渲染 DashboardPage

**期待輸出**：
1. 出現「載入商品中...」文字

---

## [x] 【Mock API】成功載入商品後顯示商品列表

**範例輸入**：
1. 模擬 productApi.getProducts resolve，回傳：
   - `{ id: 1, name: '商品A', description: '描述A', price: 100 }`
   - `{ id: 2, name: '商品B', description: '描述B', price: 200 }`
2. 渲染 DashboardPage

**期待輸出**：
1. 出現「商品A」與「NT$ 100」
2. 出現「商品B」與「NT$ 200」
3. 不顯示「載入商品中...」

---

## [x] 【Mock API】載入商品失敗時顯示錯誤訊息

**範例輸入**：
1. 模擬 productApi.getProducts reject，response.data.message = "伺服器錯誤"
2. 渲染 DashboardPage

**期待輸出**：
1. 出現錯誤訊息「伺服器錯誤」
2. 不顯示商品列表

---

## [x] 【Mock API】載入失敗且無 response 時顯示預設錯誤訊息

**範例輸入**：
1. 模擬 productApi.getProducts reject，無 response.data.message
2. 渲染 DashboardPage

**期待輸出**：
1. 出現錯誤訊息「無法載入商品資料」

---

## [x] 【Mock API】401 錯誤時不顯示錯誤訊息（由 axios interceptor 處理）

**範例輸入**：
1. 模擬 productApi.getProducts reject，response.status = 401
2. 渲染 DashboardPage

**期待輸出**：
1. 不出現任何錯誤訊息
2. 不顯示商品列表（空）

---

## [x] 【function 邏輯】點擊登出後呼叫 logout 並導向 /login

**範例輸入**：
1. 渲染 DashboardPage
2. 點擊「登出」按鈕

**期待輸出**：
1. logout 函式被呼叫一次
2. navigate 被呼叫，參數為 '/login' 且 replace: true、state: null
