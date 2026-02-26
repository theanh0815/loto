/* ==========================================
   LÔ TÔ VIỆT NAM - Game Logic
   ========================================== */

// ---- Card Images ----
const CARD_IMAGES = [
    'images/50734592_2174102426238109_2119031942090326016_n.jpg',
    'images/50782958_2174101329571552_7298420222237605888_n.jpg',
    'images/50804117_2174101209571564_6434854684451667968_n.jpg',
    'images/50866817_2174102379571447_8945224328358658048_n.jpg',
    'images/50940246_2174101276238224_3179176724264910848_n.jpg',
    'images/50940368_2174101856238166_156600679480164352_n.jpg',
    'images/50962021_2174102226238129_7880112807348273152_n.jpg',
    'images/50979528_2174102102904808_1192148583382515712_n.jpg',
    'images/51017164_2174102159571469_749570976831766528_n.jpg',
    'images/51026277_2174101902904828_5252259040343359488_n.jpg',
    'images/51144999_2174102016238150_5408969323093950464_n.jpg',
    'images/51152758_2174102262904792_2209350019083927552_n.jpg',
    'images/51206965_2174101076238244_5021064043176132608_n.jpg',
    'images/51332194_2174101959571489_7899735400527167488_n.jpg',
    'images/51378288_2174101379571547_466345581904658432_n.jpg',
    'images/51423728_2174102046238147_5864122791455883264_n.jpg'
];

// ---- Game State ----
let players = [];
let allNumbers = [];
let remainingNumbers = [];
let drawnNumbers = [];
let selectedCardIndex = null;
let isSpinning = false;

// ---- Initialize ----
function init() {
    // Build number pool 1-90
    allNumbers = Array.from({ length: 90 }, (_, i) => i + 1);
    remainingNumbers = [...allNumbers];
    drawnNumbers = [];
    selectedCardIndex = null;
    isSpinning = false;

    renderCardGrid();
    renderNumberBoard();
    updateCounters();
}

// ---- Card Selection Grid (Sidebar) ----
function renderCardGrid() {
    const grid = document.getElementById('cardGrid');
    grid.innerHTML = '';
    CARD_IMAGES.forEach((src, index) => {
        const img = document.createElement('img');
        img.src = src;
        img.alt = `Tấm ${index + 1}`;
        img.className = 'card-option';
        img.dataset.index = index;

        // Mark used cards
        if (players.some(p => p.cardIndex === index)) {
            img.classList.add('used');
        }

        // Mark selected
        if (selectedCardIndex === index) {
            img.classList.add('selected');
        }

        img.addEventListener('click', () => selectCard(index));
        grid.appendChild(img);
    });
}

function selectCard(index) {
    // Don't allow selecting used cards
    if (players.some(p => p.cardIndex === index)) return;

    selectedCardIndex = index;
    renderCardGrid();
}

// ---- Player Management ----
function addPlayer() {
    const nameInput = document.getElementById('playerName');
    const name = nameInput.value.trim();

    if (!name) {
        shakeElement(nameInput);
        nameInput.focus();
        return;
    }

    if (selectedCardIndex === null) {
        alert('Vui lòng chọn một tấm đặt!');
        return;
    }

    const player = {
        id: Date.now(),
        name: name,
        cardIndex: selectedCardIndex,
        cardImage: CARD_IMAGES[selectedCardIndex]
    };

    players.push(player);
    nameInput.value = '';
    selectedCardIndex = null;

    renderCardGrid();
    renderPlayerList();
    renderPlayerCards();
}

function removePlayer(playerId) {
    players = players.filter(p => p.id !== playerId);
    renderCardGrid();
    renderPlayerList();
    renderPlayerCards();
}

function renderPlayerList() {
    const list = document.getElementById('playerList');

    if (players.length === 0) {
        list.innerHTML = '<p class="empty-message" style="padding: 10px;">Chưa có người chơi</p>';
        return;
    }

    list.innerHTML = players.map(p => `
        <div class="player-item">
            <img src="${p.cardImage}" alt="${p.name}" class="player-thumb">
            <div class="player-info">
                <div class="player-name">${escapeHtml(p.name)}</div>
                <div class="player-card-label">Tấm ${p.cardIndex + 1}</div>
            </div>
            <button class="btn btn-remove" onclick="removePlayer(${p.id})">✕</button>
        </div>
    `).join('');
}

// ---- Player Cards Display (Right Panel) ----
function renderPlayerCards() {
    const container = document.getElementById('playerCardsDisplay');

    if (players.length === 0) {
        container.innerHTML = '<p class="empty-message">Chưa có người chơi nào. Hãy thêm người chơi ở bên trái!</p>';
        return;
    }

    container.innerHTML = players.map(p => `
        <div class="player-card-item">
            <div class="player-card-header">
                <span class="player-card-name">🎴 ${escapeHtml(p.name)}</span>
                <span style="color: var(--text-muted); font-size: 0.8rem;">Tấm ${p.cardIndex + 1}</span>
            </div>
            <img src="${p.cardImage}" alt="${p.name}" class="player-card-img"
                 onclick="openModal('${escapeHtml(p.name)}', '${p.cardImage}')">
        </div>
    `).join('');
}

// ---- Number Board (90 cells) ----
function renderNumberBoard() {
    const grid = document.getElementById('drawnNumbersGrid');
    grid.innerHTML = '';

    for (let i = 1; i <= 90; i++) {
        const cell = document.createElement('div');
        cell.className = 'number-cell';
        cell.id = `cell-${i}`;
        cell.textContent = i;

        if (drawnNumbers.includes(i)) {
            cell.classList.add('drawn');
            if (drawnNumbers[drawnNumbers.length - 1] === i) {
                cell.classList.add('latest');
            }
        }

        grid.appendChild(cell);
    }
}

// ---- Spinner Logic ----
function spinNumber() {
    if (isSpinning) return;
    if (remainingNumbers.length === 0) {
        alert('Đã quay hết 90 số! Nhấn "Chơi Lại" để bắt đầu ván mới.');
        return;
    }

    isSpinning = true;
    const btnSpin = document.getElementById('btnSpin');
    const ring = document.getElementById('spinnerRing');
    const glow = document.getElementById('spinnerGlow');
    const numberEl = document.getElementById('spinnerNumber');

    btnSpin.classList.add('spinning');
    ring.classList.add('spinning');
    glow.classList.add('active');

    // Animate random numbers cycling
    let spinCount = 0;
    const totalSpins = 20 + Math.floor(Math.random() * 15);
    const baseSpeed = 50;

    function animateSpin() {
        // Show a random number from remaining
        const displayNum = remainingNumbers[Math.floor(Math.random() * remainingNumbers.length)];
        numberEl.textContent = displayNum;
        numberEl.classList.remove('revealed');

        spinCount++;

        if (spinCount < totalSpins) {
            // Slow down as we near the end
            const delay = baseSpeed + (spinCount / totalSpins) * 200;
            setTimeout(animateSpin, delay);
        } else {
            // Final number
            finalizeSpin(numberEl, btnSpin, ring, glow);
        }
    }

    animateSpin();
}

function finalizeSpin(numberEl, btnSpin, ring, glow) {
    // Pick random from remaining
    const randomIndex = Math.floor(Math.random() * remainingNumbers.length);
    const drawnNumber = remainingNumbers[randomIndex];

    // Remove from remaining
    remainingNumbers.splice(randomIndex, 1);
    drawnNumbers.push(drawnNumber);

    // Update spinner display
    numberEl.textContent = drawnNumber;
    numberEl.classList.add('revealed');

    // Remove latest highlight from previous
    const prevLatest = document.querySelector('.number-cell.latest');
    if (prevLatest) prevLatest.classList.remove('latest');

    // Mark cell
    const cell = document.getElementById(`cell-${drawnNumber}`);
    if (cell) {
        cell.classList.add('drawn', 'latest');
    }

    // Update counters
    updateCounters();

    // Stop animations
    setTimeout(() => {
        ring.classList.remove('spinning');
        glow.classList.remove('active');
        btnSpin.classList.remove('spinning');
        isSpinning = false;
    }, 300);
}

function updateCounters() {
    document.getElementById('remainCount').innerHTML = `Còn lại: <strong>${remainingNumbers.length}</strong> số`;
    document.getElementById('drawnCount').innerHTML = `Đã quay: <strong>${drawnNumbers.length}</strong> số`;
}

// ---- Reset Game ----
function resetGame() {
    if (drawnNumbers.length === 0) return;

    if (!confirm('Bạn có chắc muốn chơi lại? Tất cả số đã quay sẽ bị xóa.')) return;

    remainingNumbers = [...allNumbers];
    drawnNumbers = [];
    isSpinning = false;

    document.getElementById('spinnerNumber').textContent = '?';
    document.getElementById('spinnerNumber').classList.remove('revealed');

    renderNumberBoard();
    updateCounters();
}

// ---- Modal ----
function openModal(title, imageSrc) {
    const overlay = document.getElementById('modalOverlay');
    const modalTitle = document.getElementById('modalTitle');
    const modalImage = document.getElementById('modalImage');

    modalTitle.textContent = title;
    modalImage.src = imageSrc;
    overlay.classList.add('active');
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('active');
}

// ---- Utilities ----
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function shakeElement(el) {
    el.style.animation = 'none';
    el.offsetHeight; // Trigger reflow
    el.style.animation = 'shake 0.4s ease';
    el.style.borderColor = 'var(--accent-red)';
    setTimeout(() => {
        el.style.borderColor = '';
        el.style.animation = '';
    }, 600);
}

// ---- Keyboard Shortcuts ----
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && document.activeElement.id === 'playerName') {
        addPlayer();
    }
    if (e.key === ' ' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        spinNumber();
    }
    if (e.key === 'Escape') {
        closeModal();
    }
});

// ---- Start ----
document.addEventListener('DOMContentLoaded', init);
