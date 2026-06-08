> 狀態：初始為 [ ]、完成為 [x]
> 注意：狀態只能在測試通過後由流程更新。
> 測試類型：前端元素、function 邏輯、Mock API、驗證權限...

---

## [x] 【前端元素】渲染登入表單的基本元素

**範例輸入**：
1. 渲染 LoginPage（isAuthenticated 為 false）

**期待輸出**：
1. 出現 id="email" 的輸入框
2. 出現 id="password" 的輸入框
3. 出現 type="submit" 的登入按鈕

---

## [x] 【前端元素】未登入狀態下不自動跳轉

**範例輸入**：
1. 設定 isAuthenticated 為 false
2. 渲染 LoginPage

**期待輸出**：
1. navigate 函式未被呼叫
2. 停留在登入頁

---

## [x] 【前端元素】已登入狀態下自動跳轉至 /dashboard

**範例輸入**：
1. 設定 isAuthenticated 為 true
2. 渲染 LoginPage

**期待輸出**：
1. navigate 被呼叫，參數為 '/dashboard' 且 replace: true

---

## [x] 【前端元素】顯示 authExpiredMessage 錯誤訊息

**範例輸入**：
1. 設定 authExpiredMessage 為「登入已逾時，請重新登入」
2. 渲染 LoginPage

**期待輸出**：
1. error-banner 顯示「登入已逾時，請重新登入」
2. clearAuthExpiredMessage 被呼叫一次

---

## [x] 【前端元素】登入中狀態下按鈕顯示 loading 並禁用輸入

**範例輸入**：
1. 輸入有效 email `user@example.com`
2. 輸入有效密碼 `password123`
3. 模擬 login() 為 pending（不 resolve）
4. 點擊登入按鈕

**期待輸出**：
1. 登入按鈕文字變為「登入中...」
2. email input 的 disabled 為 true
3. password input 的 disabled 為 true

---

## [x] 【前端元素】檢查測試環境提示

**範例輸入**：
1. 設定 `import.meta.env.VITE_API_URL` 為 undefined 或空字串
2. 渲染 LoginPage

**期待輸出**：
1. 顯示 footer 提示「測試帳號：任意 email 格式 / 密碼需包含英數且8位以上」

---

## [x] 【function 邏輯】Email 格式正確時不顯示錯誤

**範例輸入**：
1. 輸入 email `user@example.com`
2. 提交表單

**期待輸出**：
1. emailError 為空字串
2. 畫面上不出現 email 相關錯誤提示

---

## [x] 【function 邏輯】Email 格式錯誤時顯示錯誤訊息

**範例輸入**：
1. 輸入 email `notanemail`
2. 提交表單

**期待輸出**：
1. 出現 field-error，文字為「請輸入有效的 Email 格式」
2. login 函式未被呼叫

---

## [x] 【function 邏輯】密碼少於 8 個字元時顯示錯誤訊息

**範例輸入**：
1. 輸入有效 email `user@example.com`
2. 輸入密碼 `abc123`（6個字元）
3. 提交表單

**期待輸出**：
1. 出現 field-error，文字為「密碼必須至少 8 個字元」
2. login 函式未被呼叫

---

## [x] 【function 邏輯】密碼不含數字時顯示錯誤訊息

**範例輸入**：
1. 輸入有效 email `user@example.com`
2. 輸入密碼 `abcdefgh`（純英文）
3. 提交表單

**期待輸出**：
1. 出現 field-error，文字為「密碼必須包含英文字母和數字」
2. login 函式未被呼叫

---

## [x] 【function 邏輯】密碼不含英文字母時顯示錯誤訊息

**範例輸入**：
1. 輸入有效 email `user@example.com`
2. 輸入密碼 `12345678`（純數字）
3. 提交表單

**期待輸出**：
1. 出現 field-error，文字為「密碼必須包含英文字母和數字」
2. login 函式未被呼叫

---

## [x] 【function 邏輯】成功登入流程

**範例輸入**：
1. 輸入有效 email `test@example.com`
2. 輸入有效密碼 `password123`
3. 模擬 login 函式成功（resolve）
4. 點擊登入按鈕

**期待輸出**：
1. 呼叫 login 函式，帶入正確參數
2. 按鈕狀態變為 Loading（顯示「登入中...」）
3. 登入成功後呼叫 navigate 導向至 `/dashboard`

---

## [x] 【Mock API】登入失敗時顯示 API 回傳的錯誤訊息

**範例輸入**：
1. 輸入有效 email `user@example.com`
2. 輸入有效密碼 `password123`
3. 模擬 login() reject，response.data.message = "帳號或密碼錯誤"
4. 點擊登入按鈕

**期待輸出**：
1. error-banner 顯示「帳號或密碼錯誤」
2. isLoading 恢復為 false

---

## [x] 【Mock API】登入失敗且無 response 時顯示預設錯誤訊息

**範例輸入**：
1. 輸入有效 email `user@example.com`
2. 輸入有效密碼 `password123`
3. 模擬 login() reject，無 response.data.message
4. 點擊登入按鈕

**期待輸出**：
1. error-banner 顯示「登入失敗，請稍後再試」
2. isLoading 恢復為 false
