// JavaScript
console.log('Hello world!');

// データの入れ物（配列）
let expenses = []; // {id, date, amount, category, memo}

// ローカルストレージから読み込み
function loadFromStorage() {
  const data = localStorage.getItem("mini-budget-data");
  if (data) {
    expenses = JSON.parse(data);
  }
}
loadFromStorage();

//  ローカルストレージへ保存
function saveToStorage() {
  localStorage.setItem("mini-budget-data", JSON.stringify(expenses));
}

// ページ内の主要要素を取得
const form = document.getElementById("expense-form");
const dateInput = document.getElementById("date");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const memoInput = document.getElementById("memo");

const listEl = document.getElementById("expense-list");
const emptyMessage = document.getElementById("empty-message");
const totalAmountEl = document.getElementById("total-amount");
const countItemsEl = document.getElementById("count-items");

// ↓ここに showToast を書く
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

const filterButtons = document.querySelectorAll(".filter-btn");
let currentFilter = "all"; // 最初は「すべて」

// テンプレート
const template = document.getElementById("expense-item-template");

// 今日の日付を初期値に設定
function setToday() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  dateInput.value = `${yyyy}-${mm}-${dd}`;
}
setToday();

// フォーム送信でデータ追加
form.addEventListener("submit", function (e) {
  e.preventDefault();
  const newExpense = {
    id: Date.now(),
    date: dateInput.value,
    amount: Number(amountInput.value),
    category: categoryInput.value,
    memo: memoInput.value,
  };
  expenses.push(newExpense);
  saveToStorage();  
  form.reset();
  setToday(); //日付を戻す
  showToast("ししゅつをとうろくしたよ！");  
  render();
});

// リストを画面へ描画する
function render() {
  listEl.innerHTML = "";

  // フィルター処理
  let filtered = expenses;
  if (currentFilter !== "all") {
    filtered = expenses.filter((item) => item.category === currentFilter);
  }

  // 空チェック
  if (filtered.length === 0) {
    emptyMessage.style.display = "block";
  } else {
    emptyMessage.style.display = "none";
  }

  // テンプレートを複製してリストに入れる
  filtered.forEach((item) => {
    const clone = template.content.cloneNode(true);

    clone.querySelector("[data-role='date']").textContent = item.date;
    clone.querySelector("[data-role='category']").textContent = item.category;
    clone.querySelector("[data-role='memo']").textContent = item.memo || "";
    clone.querySelector("[data-role='amount']").textContent = `¥${item.amount.toLocaleString()}`;

    // 削除機能
    clone.querySelector("[data-action='delete']").addEventListener("click", () => {
      deleteExpense(item.id);
    });

    listEl.appendChild(clone);
  });

  updateSummary(filtered);
}

// 削除機能 
function deleteExpense(id) {
  expenses = expenses.filter((item) => item.id !== id);
  saveToStorage(); 
  render();
}

// 合計金額 & 件数
function updateSummary(arr) {
  const total = arr.reduce((sum, item) => sum + item.amount, 0);
  totalAmountEl.textContent = `¥${total.toLocaleString()}`;
  countItemsEl.textContent = `${arr.length} 件`;
}

// フィルターボタンの動作
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    // active切り替え
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    currentFilter = btn.dataset.filter;
    render();
  });
});

// カテゴリの保存と読み込み
let categories = [];
// 保存されているカテゴリを読み込む
function loadCategories() {
  const data = localStorage.getItem("mini-budget-categories");
  if (data) {
    categories = JSON.parse(data);
  } else {
    // 初期カテゴリ
    categories = ["食費", "生活", "交通", "趣味", "交際", "その他"];
  }
}
// カテゴリの保存
function saveCategories() {
  localStorage.setItem("mini-budget-categories", JSON.stringify(categories));
}
// 読み込んだカテゴリを select に反映
function renderCategoryOptions() {
  categoryInput.innerHTML = ""; // 初期化

  categories.forEach(cat => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    categoryInput.appendChild(option);
  });
}
// 読み込み実行
loadCategories();
renderCategoryOptions();

//  カテゴリ追加機能（フォーム方式）
const newCategoryInput = document.getElementById("new-category-input");
const addCategoryBtn = document.getElementById("add-category-btn");

addCategoryBtn.addEventListener("click", () => {
  const name = newCategoryInput.value.trim();
  
  if (name === "") {
    alert("カテゴリ名を入力してください");
    return;
  }

  // 重複チェック
  if (categories.includes(name)) {
    alert("同じカテゴリがすでにあるよ");
    return;
  }

  // ▼ カテゴリ配列に追加
  categories.push(name);

  // ▼ 保存
  saveCategories();

  // ▼ セレクトに再描画
  renderCategoryOptions();
  renderDeleteCategoryOptions();

  // ▼ フィルターボタンも追加
  const newFilterBtn = document.createElement("button");
  newFilterBtn.className = "filter-btn";
  newFilterBtn.dataset.filter = name;
  newFilterBtn.textContent = name;

  newFilterBtn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    newFilterBtn.classList.add("active");
    currentFilter = name;
    render();
  });

  document.querySelector(".filters").appendChild(newFilterBtn);

  // 入力欄を空にする
  newCategoryInput.value = "";
  showToast("カテゴリをついかしたよ！");
});

// カテゴリ削除機能
const deleteCategorySelect = document.getElementById("delete-category-select");
const deleteCategoryBtn = document.getElementById("delete-category-btn");

// 削除用セレクトにカテゴリを表示
function renderDeleteCategoryOptions() {
  deleteCategorySelect.innerHTML = "";
  categories.forEach(cat => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    deleteCategorySelect.appendChild(option);
  });
}
renderDeleteCategoryOptions();

deleteCategoryBtn.addEventListener("click", () => {
  const target = deleteCategorySelect.value;

  if (!target) return;


  // ▼ カテゴリから削除
  categories = categories.filter(cat => cat !== target);
  saveCategories();

  // ▼ セレクト再描画
  renderCategoryOptions();
  renderDeleteCategoryOptions();

  // ▼ フィルターボタン削除
  const btn = document.querySelector(`.filter-btn[data-filter="${target}"]`);
  if (btn) btn.remove();

  // ▼ 使っていた支出のカテゴリは「その他」に変える
  expenses = expenses.map(item => {
    if (item.category === target) {
      return { ...item, category: "その他" };
    }
    return item;
  });
  saveToStorage();

  render();

  showToast("カテゴリを削除したよ！");
});


// ===== カテゴリ編集モーダル制御 =====
const openBtn = document.getElementById("open-category-editor");
const closeBtn = document.getElementById("close-category-editor");
const panel = document.getElementById("category-editor-panel");
const overlay = document.getElementById("overlay");

// 開く
openBtn.addEventListener("click", (e) => {
  e.preventDefault(); 
  panel.classList.remove("hidden");
  overlay.classList.remove("hidden");

  setTimeout(() => {
    panel.classList.add("show");
    overlay.classList.add("show");
  }, 10);

  openBtn.classList.add("open"); // ＋ → ×
});

// 閉じる関数
function closeCategoryEditor() {
  panel.classList.remove("show");
  overlay.classList.remove("show");
  openBtn.classList.remove("open");

  setTimeout(() => {
    panel.classList.add("hidden");
    overlay.classList.add("hidden");
  }, 300);
}

// ×ボタン
closeBtn.addEventListener("click", closeCategoryEditor);

// 背景クリックでも閉じる
overlay.addEventListener("click", closeCategoryEditor);

const btn = document.getElementById("themeToggle");
const body = document.body;

// 保存されているテーマを復元
const savedTheme = localStorage.getItem("theme");
if (savedTheme === "light") {
  body.classList.add("theme-light");
}

// 初期描画
render();

