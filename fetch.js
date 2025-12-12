// 定義一個非同步函式 (因為要去網路抓資料，需要時間)
async function checkJpyRate(amount) {
    console.log("📡 正在連線到匯率中心...");

    try {
        // 1. Fetch: 發送請求 (這是一個免費公開的匯率 API)
        const response = await fetch('https://api.exchangerate-api.com/v4/latest/TWD');
        
        // 2. 檢查是否成功 (HTTP 200 OK)
        if (!response.ok) {
            throw new Error("連線失敗！");
        }

        // 3. 解析 JSON 資料
        const data = await response.json();
        
        // 4. 抓出日幣匯率
        const rate = data.rates.JPY;
        
        console.log(`✅ 連線成功！`);
        console.log(`🇯🇵 目前 1 台幣可以換：${rate} 日圓`);
        
        // 算一下你的總資產可以換多少
        const myMoney = amount;
        // console.log(`💰 你的 ${myMoney} 台幣約等於：${Math.floor(myMoney * rate).toLocaleString()} 日圓`);
        
        const jpyMoney = Math.floor(myMoney * rate).toLocaleString();
        return jpyMoney;

    } catch (error) {
        console.error("匯率抓取失敗:", error);
        return "---"; // 失敗時回傳預設值
    }
}