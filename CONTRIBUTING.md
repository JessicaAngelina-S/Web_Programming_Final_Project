# Git 與 Pull Request 協作規範

## 基本規則

1. 不得直接在 `main` 開發或 commit。
2. 每一項功能建立獨立 Feature Branch。
3. 每位成員至少建立 2 個有實質內容的 Pull Request。
4. PR 必須由另一位組員 Review 並 Approve 後才能合併。
5. `.env`、資料庫密碼及 MongoDB URI 不得上傳。

## 開始一項功能

```bash
git switch main
git pull origin main
git switch -c 類別/功能名稱
```

## Commit 與 Push

```bash
git status
git add 實際修改的檔案
git commit -m "feat: add authentication and product APIs"
git push -u origin 分支名稱
```

不要使用 `git add .` 將 `.env` 或不相關檔案一起加入。

## Pull Request 範本

### Summary

- 本次完成的功能
- 修改的主要檔案

### Testing

- [ ] 已執行 `npm test`
- [ ] 已手動測試相關頁面
- [ ] 未上傳 `.env` 或密碼

### Screenshots

- 前端畫面或測試結果截圖

## Reviewer 檢查項目

- [ ] 功能符合 PR 說明
- [ ] 沒有帳密、MongoDB URI 或 `.env`
- [ ] 沒有刪除其他組員的功能
- [ ] API 路徑與前端呼叫一致
- [ ] 權限與輸入驗證正確
- [ ] 測試通過

確認後在 GitHub 選擇 **Review changes → Approve**，再合併。

## 建議 PR 分配

### 前端成員

- PR 1：首頁、商品列表、搜尋與詳細頁
- PR 2：表單、購物車、結帳與 RWD

### 資料庫成員

- PR 1：users 與 products models
- PR 2：carts 與 orders models

### 後端／整合成員

- PR 1：Express、註冊登入、JWT 與商品 API
- PR 2：購物車、訂單 API、測試與部署

