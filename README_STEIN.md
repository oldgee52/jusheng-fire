# Stein + Google 試算表設定指南

使用 Stein 可以將您的 Google 試算表轉換為安全的 REST API。請按照以下步驟完成設定：

---

### 第一步：準備 Google 試算表
1. 建立一個全新的 **Google 試算表**（可以使用公司帳號或個人帳號）。
2. 在試算表下方，建立三個工作表 (Tabs)，並**精確命名**如下：
   * `clients`
   * `equipment`
   * `inspections`
3. 在各工作表的第一行（標題列），寫入以下**欄位名稱 (必須小寫且拼字正確)**：

#### 📊 1. `clients` 工作表：
| A 欄 | B 欄 | C 欄 | D 欄 | E 欄 | F 欄 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `name` | `address` | `contact_person` | `phone` | `created_at` |

#### ⚙️ 2. `equipment` 工作表：
| A 欄 | B 欄 | C 欄 | D 欄 | E 欄 | F 欄 | G 欄 | H 欄 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `client_id` | `name` | `type` | `location` | `status` | `install_date` | `created_at` |

#### 📋 3. `inspections` 工作表：
| A 欄 | B 欄 | C 欄 | D 欄 | E 欄 | F 欄 | G 欄 | H 欄 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `client_id` | `inspector` | `date` | `status` | `notes` | `item_details` | `created_at` |

---

### 第二步：開啟共用權限
1. 點擊試算表右上角的藍色「**共用**」按鈕。
2. 在「一般存取權」中，將「限制」改為「**知道連結的任何人**」。
3. 權限角色改為「**編輯者**」。
4. 點選「**複製連結**」並按「完成」。
   *(注意：Stein 需要編輯者權限才能為您寫入安全點檢紀錄。請妥善保管您的連結。)*

---

### 第三步：在 Stein 建立 API 轉接
1. 前往 [Stein 官網 (steinhq.com)](https://steinhq.com/)。
2. 註冊並登入一個免費帳號。
3. 在 Stein 後台點選右上角的 **「Create new API」**。
4. 貼上您剛剛複製的 **Google 試算表網址**。
5. 點選 **「Create」**。
6. 建立成功後，您會獲得一個專屬的 **API URL**，格式類似：
   `https://api.steinhq.com/v1/storages/60a2xxxxxxxxxxxxxxxxxxxx`
7. 複製此網址，稍後貼入點檢系統的「系統設定」中。
