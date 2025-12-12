const STORAGE_KEY = "my_expense_data"; // 保險箱的鑰匙

// --- Model ---
const AccountingModel = {
    _records: JSON.parse(localStorage.getItem(STORAGE_KEY)) || [],

    _save: function () {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this._records));
    },

    addRecord: function (name, amount) {
        const newRecord = {
            id: Date.now(),
            name: name,
            amount: amount
        };
        this._records.push(newRecord);
        this._save();
    },

    deleteRecord: function (targetId) {
        this._records = this._records.filter((item) => item.id != targetId);
        this._save(); 
    },

    getRecord: function () {
        return this._records;
    },

    getTotal: function () {
        return this._records.reduce((acc, curr) => acc + curr.amount, 0);
    },

    // 這裡調用 fetch.js 的函式
    getJpyTotal: async function(total){
        const jpyTotal = await checkJpyRate(total);
        return jpyTotal;
    }
};

// --- View ---
const expenseList = document.getElementById('expenseList');
const totalDisplay = document.getElementById('totalDisplay');

const ReportView = {
    // 顯示總金額
    renderTotal: function (totalAmount, jpyTotal) {
        totalDisplay.textContent = `總資產：NT$${totalAmount} | 日幣：JP¥${jpyTotal}`;
    },

    renderSuccess: function (name) {
        console.log(`✅ 已記錄消費：${name}`);
    },

    renderDelete: function (id) {
        console.log(`🗑️ 已刪除 ID：${id}`);
    },

    renderRecord: function (record) {
        expenseList.innerHTML = "";
        record.forEach(item => {
            const li = document.createElement('li');
            const infoSpan = document.createElement('span');
            infoSpan.textContent = `${item.name} ($${item.amount})`;

            const delBtn = document.createElement('span');
            delBtn.textContent = '[刪除]';
            delBtn.className = 'delete-btn';
            delBtn.dataset.id = item.id;

            // 簡單的刪除按鈕事件
            delBtn.addEventListener('click', () => {
                 AppController.removeExpense(item.id);
            });

            li.append(infoSpan, delBtn);
            expenseList.appendChild(li);
        })
    },
};

// --- Controller ---
const AppController = {
    addExpense: function (name, amount) {
        AccountingModel.addRecord(name, amount);
        ReportView.renderSuccess(name);
        this.showReport(); // 新增完刷新報表
    },

    // 動作：使用者想看報表 (加上 async/await)
    showReport: async function () {
        // 1. 先顯示紀錄與台幣 (同步，很快)
        const response = AccountingModel.getTotal();
        const record = AccountingModel.getRecord();
        ReportView.renderRecord(record);
        
        // 先顯示 "計算中..." 或舊資料
        ReportView.renderTotal(response, "..."); 

        // 2. 去抓匯率 (非同步，要等)
        const jpyTotal = await AccountingModel.getJpyTotal(response);
        
        // 3. 抓到了，更新畫面
        ReportView.renderTotal(response, jpyTotal);
    },

    removeExpense: function (id) {
        AccountingModel.deleteRecord(id);
        ReportView.renderDelete(id);
        this.showReport(); // 刪除完刷新報表
    },
};

// --- 初始化 Event Listeners ---
const addBtn = document.getElementById('addBtn');
const nameInput = document.getElementById('expenseName');
const amountInput = document.getElementById('expenseAmount');

addBtn.addEventListener('click', () => {
    const name = nameInput.value;
    const amount = Number(amountInput.value);

    if (name === "" || amount <= 0) {
        alert("請輸入正確資料");
        return;
    }

    AppController.addExpense(name, amount);
    nameInput.value = "";
    amountInput.value = "";
});

// 程式一啟動先跑一次報表
AppController.showReport();