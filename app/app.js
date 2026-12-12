const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
if (tg) tg.expand();

// 1. АНИМАЦИЯ ПЕСЧАНОЙ БУРИ И ПЕРЕКАТИ-ПОЛЕ
const canvas = document.getElementById('sandstorm-canvas');
const ctx = canvas.getContext('2d');
let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
});

const particles = Array.from({ length: 70 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    speedX: 5 + Math.random() * 8,
    speedY: (Math.random() - 0.5) * 1.5,
    size: 1 + Math.random() * 2,
    isWind: Math.random() > 0.75,
    alpha: 0.2 + Math.random() * 0.45
}));

let stormRunning = true;
function drawStorm() {
    if (!stormRunning) return;
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.speedX;
        p.y += p.speedY;
        if (p.x > width) {
            p.x = -20;
            p.y = Math.random() * height;
        }
        if (p.isWind) {
            ctx.strokeStyle = 'rgba(245, 158, 11, ' + (p.alpha * 0.45) + ')';
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - 26, p.y - 2);
            ctx.stroke();
        } else {
            ctx.fillStyle = 'rgba(251, 191, 36, ' + p.alpha + ')';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    requestAnimationFrame(drawStorm);
}
drawStorm();

let progress = 0;
const fill = document.getElementById('progress-fill');
const weed = document.getElementById('tumbleweed');
const loader = document.getElementById('cowboy-loader');
const loaderText = document.getElementById('loader-text');

const loadTimer = setInterval(() => {
    progress += 2;
    if (progress > 100) progress = 100;
    fill.style.width = progress + '%';
    weed.style.left = Math.min(Math.max(progress, 5), 95) + '%';
    loaderText.textContent = 'Загрузка... ' + progress + '%';
    if (progress >= 100) {
        clearInterval(loadTimer);
        setTimeout(() => {
            loader.classList.add('hidden');
            setTimeout(() => { stormRunning = false; }, 500);
        }, 300);
    }
}, 45);

// 2. ВСТРОЕННЫЕ ИКОНКИ ПОДАРКОВ (БЕЗ БИТЫХ ВНЕШНИХ ССЫЛОК)
function makeGiftIcon(boxColor) {
    const ns = 'http://' + 'www.w3.org/2000/svg';
    const svg = '<svg xmlns="' + ns + '" viewBox="0 0 120 120">' +
        '<rect x="24" y="46" width="72" height="54" rx="10" fill="' + boxColor + '"/>' +
        '<rect x="18" y="32" width="84" height="16" rx="6" fill="#ffffff" fill-opacity="0.92"/>' +
        '<rect x="54" y="32" width="12" height="68" fill="#fbbf24"/>' +
        '<path d="M60 32 C44 10, 24 22, 42 32 Z M60 32 C76 10, 96 22, 78 32 Z" fill="#fbbf24"/>' +
        '</svg>';
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

let currentFilter = 'all';
const nfts = [
    {
        collection: 'Hoarse Horse',
        number: '#7728',
        model: 'Akhal-Teke',
        symbol: 'Neptune',
        backdrop: 'Camo Green',
        bgGradient: 'radial-gradient(circle, #6c8f4e, #4b6933)',
        ton: 14.25,
        stars: 950,
        image: makeGiftIcon('#d97706')
    },
    {
        collection: 'Hoarse Horse',
        number: '#6842',
        model: 'Chestnut',
        symbol: 'Compass',
        backdrop: 'Sky Blue',
        bgGradient: 'radial-gradient(circle, #5c8cc7, #3d6496)',
        ton: 14.79,
        stars: 990,
        image: makeGiftIcon('#92400e')
    },
    {
        collection: 'Hoarse Horse',
        number: '#2397',
        model: 'White Mustang',
        symbol: 'Horseshoe',
        backdrop: 'Terracotta',
        bgGradient: 'radial-gradient(circle, #c47652, #8f4f32)',
        ton: 14.80,
        stars: 1000,
        image: makeGiftIcon('#e5e7eb')
    },
    {
        collection: 'Plush Pepe',
        number: '#0412',
        model: 'Blue Pepe',
        symbol: 'Star',
        backdrop: 'Cobalt',
        bgGradient: 'radial-gradient(circle, #3b6fd4, #22448a)',
        ton: 140.46,
        stars: 9400,
        image: makeGiftIcon('#2563eb')
    }
];

function filterBy(cat, el) {
    currentFilter = cat;
    const chips = document.querySelectorAll('.chip');
    for (let i = 0; i < chips.length; i++) {
        chips[i].classList.remove('active');
    }
    el.classList.add('active');
    renderGrid();
}

function renderGrid() {
    const grid = document.getElementById('nft-grid');
    const query = document.getElementById('search-input').value.toLowerCase();
    grid.innerHTML = '';

    const filtered = nfts.filter(item => {
        const matchCat = currentFilter === 'all' || currentFilter === 'Stars' || item.collection === currentFilter;
        const matchQ = item.collection.toLowerCase().includes(query) ||
                       item.number.toLowerCase().includes(query) ||
                       item.model.toLowerCase().includes(query);
        return matchCat && matchQ;
    });

    document.getElementById('count-all').textContent = nfts.length;

    for (let i = 0; i < filtered.length; i++) {
        const item = filtered[i];
        const idx = nfts.indexOf(item);
        const price = currentFilter === 'Stars' ? (item.stars + ' Stars') : (item.ton + ' TON');

        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML =
            '<div class="art-box" style="background:' + item.bgGradient + ';" onclick="openSheet(' + idx + ')">' +
                '<img src="' + item.image + '" alt="' + item.collection + '">' +
            '</div>' +
            '<div class="card-title">' + item.collection + '</div>' +
            '<div class="card-num">' + item.number + '</div>' +
            '<div class="buy-row">' +
                '<button class="price-btn" onclick="openSheet(' + idx + ')">' + price + '</button>' +
                '<button class="cart-btn" onclick="openSheet(' + idx + ')">+</button>' +
            '</div>';
        grid.appendChild(card);
    }
}

function openSheet(idx) {
    const item = nfts[idx];
    document.getElementById('s-bg').style.background = item.bgGradient;
    document.getElementById('s-img').src = item.image;
    document.getElementById('s-title').textContent = item.collection + ' >';
    document.getElementById('s-num').textContent = item.number;
    document.getElementById('s-model').textContent = item.model;
    document.getElementById('s-symbol').textContent = item.symbol;
    document.getElementById('s-backdrop').textContent = item.backdrop;
    document.getElementById('s-floor-1').textContent = item.ton + ' TON';
    document.getElementById('s-floor-2').textContent = item.ton + ' TON';
    document.getElementById('s-floor-3').textContent = item.ton + ' TON';
    document.getElementById('s-min-price').textContent = item.ton + ' TON / ' + item.stars + ' Stars';

    document.getElementById('s-buy-stars').textContent = 'Купить за ' + item.stars + ' Stars';
    document.getElementById('s-buy-ton').textContent = 'Купить за ' + item.ton + ' TON';
    document.getElementById('s-buy-stars').onclick = () => alert('Счёт: ' + item.stars + ' Stars');
    document.getElementById('s-buy-ton').onclick = () => alert('Оплата: ' + item.ton + ' TON');

    document.getElementById('detail-sheet').classList.add('open');
    triggerArtPop();
}

function triggerArtPop() {
    const box = document.getElementById('s-bg');
    box.classList.remove('pop');
    void box.offsetWidth;
    box.classList.add('pop');
}

function openAddModal() {
    document.getElementById('add-sheet').classList.add('open');
}

// 3. АВТО-РАСПОЗНАВАНИЕ NFT ПО АДРЕСУ TON ЧЕРЕЗ TONAPI
async function fetchAndAddNft() {
    const addr = document.getElementById('inp-address').value.trim();
    const ton = parseFloat(document.getElementById('inp-ton').value) || 10;
    const stars = parseInt(document.getElementById('inp-stars').value) || 700;

    if (!addr) {
        alert('Введите адрес NFT в сети TON!');
        return;
    }

    try {
        const endpoint = 'https://' + 'tonapi.io/v2/nfts/' + encodeURIComponent(addr);
        const res = await fetch(endpoint);
        if (!res.ok) throw new Error('Not found');

        const data = await res.json();
        const meta = data.metadata || {};
        const attrs = Array.isArray(meta.attributes) ? meta.attributes : [];

        function getAttr(keys) {
            const found = attrs.find(a => {
                const t = (a.trait_type || '').toLowerCase();
                return keys.some(k => t.includes(k));
            });
            return found ? found.value : 'Standard';
        }

        const rawName = meta.name || 'Gift NFT';
        const numMatch = rawName.match(/#\d+/);
        const previewImg = (data.previews && data.previews[2] && data.previews[2].url) ? data.previews[2].url : (meta.image || makeGiftIcon('#8b5cf6'));

        nfts.unshift({
            collection: rawName.replace(/#\d+/, '').trim(),
            number: numMatch ? numMatch[0] : ('#' + (data.index || 1)),
            model: getAttr(['model', 'модель']),
            symbol: getAttr(['symbol', 'pattern', 'узор']),
            backdrop: getAttr(['backdrop', 'background', 'фон']),
            bgGradient: 'radial-gradient(circle, #5b4b8a, #2c2247)',
            ton: ton,
            stars: stars,
            image: previewImg
        });

        renderGrid();
        document.getElementById('add-sheet').classList.remove('open');
        document.getElementById('inp-address').value = '';
    } catch (err) {
        alert('Не удалось распознать NFT. Проверьте правильность TON-адреса токена.');
    }
}

renderGrid();

if (window.TON_CONNECT_UI) {
    const tonConnectUI = new TON_CONNECT_UI.TonConnectUI({
manifestUrl: window.location.origin + '/Vibemarkets/tonconnect-manifest.json',
buttonRootId: 'ton-connect'
});
}
