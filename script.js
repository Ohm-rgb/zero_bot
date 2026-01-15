// Initialize Event Listeners when DOM is ready
document.addEventListener('DOMContentLoaded', () => {

    // Sidebar Toggle
    const sidebarBtn = document.getElementById('sidebarToggle');
    if (sidebarBtn) {
        sidebarBtn.addEventListener('click', toggleSidebar);
    }

    // Initial Render
    updateDate();
    initChart();

    // Start Simulation Loop
    setInterval(simulateMarket, 1000);

    // Resize Listener
    window.addEventListener('resize', renderChart);
});

/* --- State --- */
let isEAActive = false;
let currentPrice = 2340.50;
let balance = 10450.00;
let equity = 10512.40;
let dailyProfit = 124.50;
let dailyProfitGoal = 200; // Daily profit target

// Active Orders
let orders = []; // Array to store {id, type, entryPrice, currentPL}
let nextOrderId = 1;

// Stats tracking for sparklines
let balanceHistory = Array(20).fill(10450);
let equityHistory = Array(20).fill(10512);

// Win rate tracking
let totalTrades = 4;
let winningTrades = 3;

// EA Performance tracking
let eaOrdersToday = 0;
let eaWinningOrders = 0;
let eaTotalOrders = 0;
let eaProfitLoss = 0;
let eaStartTime = null;


// Chart Data (Simple Array of prices)
let chartData = Array.from({ length: 50 }, () => 2340 + (Math.random() * 10 - 5));


/* --- Helper Functions --- */

function initChart() {
    renderChart();
}

function updateDate() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('dateDisplay').textContent = now.toLocaleDateString('en-US', options);
}

function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    if (!sidebar) return;

    sidebar.classList.toggle('collapsed');

    // Trigger chart resize after transition
    setTimeout(() => {
        renderChart();
    }, 350);
}

function toggleEA() {
    const btn = document.getElementById('eaToggleBtn');
    const panel = document.getElementById('eaControlPanel');
    const statusBadge = document.getElementById('eaStatusBadge');
    const statusText = statusBadge.querySelector('.status-text');

    isEAActive = !isEAActive;
    btn.classList.toggle('active');

    // Update panel state
    panel.classList.remove('ea-panel-state-off', 'ea-panel-state-active', 'ea-panel-state-trading');

    if (isEAActive) {
        panel.classList.add('ea-panel-state-active');
        statusText.textContent = 'ACTIVE';
        eaStartTime = Date.now();
        logMessage('EA activated', 'success');
    } else {
        panel.classList.add('ea-panel-state-off');
        statusText.textContent = 'IDLE';
        eaStartTime = null;
        logMessage('EA deactivated', 'info');
    }

    updateEARuntime();
}

function setRisk(element, level) {
    // Visual update
    document.querySelectorAll('.risk-option').forEach(el => el.classList.remove('active'));
    element.classList.add('active');
    logMessage(`Risk Level set to: ${level.toUpperCase()}`);
}

function logMessage(msg, type = 'info') {
    const logContent = document.getElementById('systemLog');
    if (!logContent) return;

    const now = new Date();
    const timeStr = now.toTimeString().slice(0, 5);

    const icons = {
        info: 'ℹ️',
        success: '✅',
        warning: '⚠️',
        error: '❌'
    };

    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.innerHTML = `
        <span class="log-icon">${icons[type] || icons.info}</span>
        <span class="time">${timeStr}</span>
        <span class="log-text">${msg}</span>
    `;

    logContent.appendChild(entry);

    // Keep only last 10 entries
    while (logContent.children.length > 10) {
        logContent.removeChild(logContent.firstChild);
    }

    // Auto-scroll to bottom
    logContent.scrollTop = logContent.scrollHeight;
}
/* --- Simulation Logic --- */

/* --- Simulation Logic --- */

function simulateMarket() {
    // 1. Random Walk Price
    const move = (Math.random() - 0.48) * 2; // Slightly bullish bias
    currentPrice += move;

    // Update Chart Data
    chartData.push(currentPrice);
    if (chartData.length > 80) chartData.shift(); // Keep last 80 points

    // 2. Update Stats if EA is active
    if (isEAActive) {
        // Random P/L fluctuation for simulation
        const pnlChange = (Math.random() - 0.45) * 5;
        equity += pnlChange;
    }

    // 3. UI Updates
    document.getElementById('currentPrice').textContent = currentPrice.toFixed(2);

    // Colorize price
    const priceEl = document.getElementById('currentPrice');
    priceEl.style.color = move > 0 ? 'var(--success)' : 'var(--danger)';

    document.getElementById('equityValue').textContent = equity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    // Update active orders P/L
    if (orders.length > 0) {
        updateOrders();
    }

    // Update enhanced stats periodically (every 3 seconds)
    if (Date.now() % 3000 < 1000) {
        updateEnhancedStats();
    }

    renderChart();
}

function updateStatDisplay(id, value) {
    const el = document.getElementById(id);
    // Simple flash effect could go here
    el.textContent = value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Handle resize
// function toggleSidebar() ... removed/replaced above

function toggleReport() {
    const overlay = document.getElementById('reportOverlay');
    overlay.classList.toggle('active');
    document.body.classList.toggle('no-scroll');
}

/* ====================================
   ORDER MANAGEMENT FUNCTIONS
   ==================================== */

function placeOrder(type) {
    const order = {
        id: nextOrderId++,
        type: type, // 'buy' or 'sell'
        entryPrice: currentPrice,
        currentPL: 0
    };

    orders.push(order);
    logMessage(`${type === 'buy' ? 'BUY' : 'SELL'} order placed @ ${currentPrice.toFixed(2)}`);
    renderOrders();
}

function updateOrders() {
    let totalPL = 0;

    orders.forEach(order => {
        // Calculate P/L based on current price
        if (order.type === 'buy') {
            order.currentPL = (currentPrice - order.entryPrice) * 100; // Simplified multiplier
        } else {
            order.currentPL = (order.entryPrice - currentPrice) * 100;
        }
        totalPL += order.currentPL;
    });

    // Update equity based on floating P/L
    equity = balance + totalPL;
    updateStatDisplay('equityValue', equity);

    renderOrders();
}

function renderOrders() {
    const tbody = document.getElementById('ordersTableBody');
    const noOrdersMsg = document.getElementById('noOrdersMessage');

    if (!tbody) return;

    if (orders.length === 0) {
        tbody.innerHTML = '';
        if (noOrdersMsg) noOrdersMsg.style.display = 'flex';
        return;
    }

    if (noOrdersMsg) noOrdersMsg.style.display = 'none';

    let html = '';
    orders.forEach(order => {
        const typeClass = order.type === 'buy' ? 'buy' : 'sell';
        const plClass = order.currentPL >= 0 ? 'positive' : 'negative';
        const plSign = order.currentPL >= 0 ? '+' : '';
        const icon = order.type === 'buy' ? 'trending_up' : 'trending_down';

        html += `
            <tr class="fade-in-up">
                <td>
                    <div class="order-type ${typeClass}">
                        <span class="material-symbols-rounded">${icon}</span>
                        ${order.type.toUpperCase()}
                    </div>
                </td>
                <td class="order-entry">${order.entryPrice.toFixed(2)}</td>
                <td class="order-pl ${plClass}">${plSign}$${order.currentPL.toFixed(2)}</td>
                <td>
                    <button class="close-order-btn" onclick="closeOrder(${order.id})">Close</button>
                </td>
            </tr>
        `;
    });

    tbody.innerHTML = html;
}

function closeOrder(orderId) {
    const orderIndex = orders.findIndex(o => o.id === orderId);
    if (orderIndex === -1) return;

    const order = orders[orderIndex];

    // Add P/L to balance
    balance += order.currentPL;
    dailyProfit += order.currentPL;

    // Update displays
    updateStatDisplay('balanceValue', balance);
    updateStatDisplay('dailyProfitValue', dailyProfit);

    // Log the close
    logMessage(`Order closed: ${order.type.toUpperCase()} | P/L: ${order.currentPL >= 0 ? '+' : ''}$${order.currentPL.toFixed(2)}`);

    // Remove from orders array
    orders.splice(orderIndex, 1);

    // Re-render
    updateOrders();
}

/* ====================================
   ENHANCED STATS FUNCTIONS
   ==================================== */

function drawSparkline(canvasId, data, color = '#D4AF37') {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Calculate min/max for scaling
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;

    // Draw line
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;

    data.forEach((value, index) => {
        const x = (index / (data.length - 1)) * width;
        const y = height - ((value - min) / range) * height;

        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });

    ctx.stroke();

    // Add gradient fill
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();

    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, color + '40');
    gradient.addColorStop(1, color + '00');
    ctx.fillStyle = gradient;
    ctx.fill();
}

function updateEnhancedStats() {
    // Update balance history for sparkline
    balanceHistory.push(balance);
    if (balanceHistory.length > 20) balanceHistory.shift();

    // Update equity history for sparkline
    equityHistory.push(equity);
    if (equityHistory.length > 20) equityHistory.shift();

    // Draw sparklines
    drawSparkline('balanceSparkline', balanceHistory, '#D4AF37');
    drawSparkline('equitySparkline', equityHistory, '#00E396');

    // Update daily profit progress bar
    const profitPercent = Math.min((dailyProfit / dailyProfitGoal) * 100, 100);
    const progressFill = document.getElementById('dailyProfitProgress');
    const progressText = document.getElementById('dailyProfitPercent');

    if (progressFill) {
        progressFill.style.width = profitPercent + '%';
    }

    if (progressText) {
        progressText.textContent = `${Math.round(profitPercent)}% of goal`;
    }

    // Update win rate
    const winRate = totalTrades > 0 ? (winningTrades / totalTrades * 100).toFixed(0) : 0;
    const winRateEl = document.getElementById('winRateValue');
    if (winRateEl) {
        winRateEl.textContent = winRate + '%';
        winRateEl.parentElement.querySelector('.sub-value').textContent = `(${winningTrades}/${totalTrades} trades)`;
    }
}

// Call enhanced stats update on initialization
document.addEventListener('DOMContentLoaded', () => {
    // ... existing DOMContentLoaded code ...

    // Initialize enhanced stats
    setTimeout(() => {
        updateEnhancedStats();
    }, 100);
});

/* ====================================
   EA PERFORMANCE FUNCTIONS
   ==================================== */

function updateEAPerformance() {
    // Update EA orders count
    const ordersEl = document.getElementById('eaOrdersToday');
    if (ordersEl) ordersEl.textContent = eaOrdersToday;

    // Update EA win rate
    const winRateEl = document.getElementById('eaWinRate');
    if (winRateEl && eaTotalOrders > 0) {
        const rate = ((eaWinningOrders / eaTotalOrders) * 100).toFixed(0);
        winRateEl.textContent = rate + '%';
    } else if (winRateEl) {
        winRateEl.textContent = '--';
    }

    // Update EA P/L
    const plEl = document.getElementById('eaProfitLoss');
    if (plEl) {
        plEl.textContent = (eaProfitLoss >= 0 ? '+' : '') + '$' + eaProfitLoss.toFixed(2);
        plEl.className = 'perf-value ' + (eaProfitLoss >= 0 ? 'positive' : 'negative');
    }
}

function updateEARuntime() {
    if (!eaStartTime) return;

    const elapsed = Date.now() - eaStartTime;
    const hours = Math.floor(elapsed / 3600000);
    const minutes = Math.floor((elapsed % 3600000) / 60000);
    const seconds = Math.floor((elapsed % 60000) / 1000);

    const runtimeStr = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    const runtimeEl = document.querySelector('.ea-runtime .runtime-value');
    if (runtimeEl) runtimeEl.textContent = runtimeStr;
}

// Update EA runtime every second
setInterval(() => {
    if (isEAActive) {
        updateEARuntime();
    }
}, 1000);

/* ====================================
   QUICK ACTIONS FUNCTIONS
   ==================================== */

function pauseEA() {
    if (!isEAActive) {
        logMessage('EA is not running', 'warning');
        return;
    }

    // Toggle pause state
    isEAActive = false;
    const btn = document.getElementById('eaToggleBtn');
    const panel = document.getElementById('eaControlPanel');
    const statusBadge = document.getElementById('eaStatusBadge');
    const statusText = statusBadge.querySelector('.status-text');

    btn.classList.remove('active');
    panel.classList.remove('ea-panel-state-active', 'ea-panel-state-trading');
    panel.classList.add('ea-panel-state-off');
    statusText.textContent = 'PAUSED';

    logMessage('EA paused (temporary stop)', 'warning');
}

function emergencyStop() {
    // Stop EA immediately
    isEAActive = false;
    const btn = document.getElementById('eaToggleBtn');
    const panel = document.getElementById('eaControlPanel');
    const statusBadge = document.getElementById('eaStatusBadge');
    const statusText = statusBadge.querySelector('.status-text');

    btn.classList.remove('active');
    panel.classList.remove('ea-panel-state-active', 'ea-panel-state-trading');
    panel.classList.add('ea-panel-state-error');
    statusText.textContent = 'STOPPED';
    eaStartTime = null;

    logMessage('⚠️ EMERGENCY STOP ACTIVATED', 'error');

    // Change back to off state after 3 seconds
    setTimeout(() => {
        panel.classList.remove('ea-panel-state-error');
        panel.classList.add('ea-panel-state-off');
        statusText.textContent = 'IDLE';
    }, 3000);
}

function restartEA() {
    logMessage('Restarting EA...', 'info');

    // Stop first
    isEAActive = false;
    const btn = document.getElementById('eaToggleBtn');
    btn.classList.remove('active');

    // Restart after 1 second
    setTimeout(() => {
        toggleEA();
        logMessage('EA restarted successfully', 'success');
    }, 1000);
}

function closeAllOrders() {
    if (orders.length === 0) {
        logMessage('No orders to close', 'warning');
        return;
    }

    const orderCount = orders.length;
    let totalPL = 0;

    // Close all orders
    orders.forEach(order => {
        totalPL += order.currentPL;
        balance += order.currentPL;
        dailyProfit += order.currentPL;
    });

    // Clear orders array
    orders = [];

    // Update displays
    updateStatDisplay('balanceValue', balance);
    updateStatDisplay('dailyProfitValue', dailyProfit);
    updateOrders();

    logMessage(`Closed ${orderCount} orders | Total P/L: ${totalPL >= 0 ? '+' : ''}$${totalPL.toFixed(2)}`, totalPL >= 0 ? 'success' : 'error');
}

/* ====================================
   MT5 API CONNECTION
   ==================================== */

let isMT5Connected = false;

function toggleMT5API() {
    const btn = document.getElementById('mt5ApiToggle');
    const btnText = btn.querySelector('.toggle-text');

    if (isMT5Connected) {
        // Disconnect
        btn.classList.remove('connected');
        btnText.textContent = 'Connect MT5';
        isMT5Connected = false;
        logMessage('Disconnected from MT5', 'warning');
    } else {
        // Start connecting
        btn.classList.add('connecting');
        btn.classList.remove('connected');
        btnText.textContent = 'Connecting...';
        logMessage('Connecting to MT5...', 'info');

        // Simulate connection (replace with real MT5 API call)
        setTimeout(() => {
            btn.classList.remove('connecting');
            btn.classList.add('connected');
            btnText.textContent = 'Connected';
            isMT5Connected = true;
            logMessage('✅ Connected to MT5 successfully!', 'success');
        }, 2000);
    }
}

/* ====================================
   PWA SERVICE WORKER REGISTRATION
   ==================================== */

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
            .then(registration => {
                console.log('✅ Service Worker registered successfully:', registration.scope);
            })
            .catch(error => {
                console.log('❌ Service Worker registration failed:', error);
            });
    });
}
