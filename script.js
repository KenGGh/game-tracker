// ===== 特殊卡片规则 =====
// 想让某个游戏名走特殊样式，只要在 SPECIAL_CARD_RULES 里加一条即可。
// name：游戏名匹配（支持正则或字符串，字符串比较时会忽略所有空白与中英文标点）
// emoji：评分栏显示的固定内容（可选，与评分无关）
// emojis：评分栏用来替代爱心的 emoji 数组，数量与评分一致（可选）
// ratingClass：评分栏附加的 CSS 类（可选，用于改爱心颜色等）
const SPECIAL_CARD_RULES = [
    // 🐮🍺 交替渲染，每个 emoji 算 1 分（10 分 = 5 组牛啤）
    { name: '昭和米国物语', emojis: ['🐮', '🍺'] },
    { name: /^影之刃零?$/, ratingClass: 'card-rating-purple' },
    { name: '黑神话悟空', emojis: ['🐵'] }
];

// 规范化游戏名：去掉所有空白字符与中英文标点，用于宽松匹配
function normalizeGameName(name) {
    return (name || '')
        .replace(/\s+/g, '')
        .replace(/[：:，,。.、！!？?；;·・\-—_~"'“”‘’()（）《》【】\[\]]/g, '');
}

// 查找某个游戏命中的特殊规则
function matchSpecialCardRule(name) {
    const target = normalizeGameName(name);
    if (!target) return null;
    for (const rule of SPECIAL_CARD_RULES) {
        if (rule.name instanceof RegExp) {
            if (rule.name.test(target)) return rule;
        } else if (normalizeGameName(rule.name) === target) {
            return rule;
        }
    }
    return null;
}

// ===== 柱状图平台图标（水印） =====
// 柱状图里每个色块按平台配色填充，这里给各平台配一份品牌图标路径，用作色块背景中的浅色水印。
// viewBox：图标原始坐标系尺寸；path：SVG 路径数据（Font Awesome Brands / Simple Icons）。
const PLATFORM_ICON_WATERMARKS = {
    // Steam 标志（Font Awesome Brands）
    steam: {
        viewBox: [496, 512],
        path: 'M496 256c0 137-111.2 248-248.4 248-113.8 0-209.6-76.3-239-180.4l95.2 39.3c6.4 32.1 34.9 56.4 68.9 56.4 39.2 0 71.9-32.4 70.2-73.5l84.5-60.2c52.1 1.3 95.8-40.9 95.8-93.5 0-51.6-42-93.5-93.7-93.5s-93.7 42-93.7 93.5v1.2L176.6 279c-15.5-.9-30.7 3.4-43.5 12.1L0 236.1C10.2 108.4 117.1 8 247.6 8 384.8 8 496 119 496 256zM155.7 384.3l-30.5-12.6a52.79 52.79 0 0 0 27.2 25.8c26.9 11.2 57.8-1.6 69-28.4 5.4-13 5.5-27.3.1-40.3-5.4-13-15.5-23.2-28.5-28.6-12.9-5.4-26.7-5.2-38.9-.6l31.5 13c19.8 8.2 29.2 30.9 20.9 50.7-8.3 19.9-31 29.2-50.8 21zm173.8-129.9c-34.4 0-62.4-28-62.4-62.3s28-62.3 62.4-62.3 62.4 28 62.4 62.3-27.9 62.3-62.4 62.3zm.1-15.6c25.9 0 46.9-21 46.9-46.8 0-25.9-21-46.8-46.9-46.8s-46.9 21-46.9 46.8c.1 25.8 21.1 46.8 46.9 46.8z'
    },
    // PlayStation 标志（Font Awesome Brands），PS4 / PS5 / PSN 共用
    playstation: {
        viewBox: [576, 512],
        path: 'M570.9 372.3c-11.3 14.2-38.8 24.3-38.8 24.3L327 470.2v-54.3l150.9-53.8c17.1-6.1 19.8-14.8 5.8-19.4-13.9-4.6-39.1-3.3-56.2 2.9L327 381.1v-56.4c23.2-7.8 47.1-13.6 75.7-16.8 40.9-4.5 90.9.6 130.2 15.5 44.2 14 49.2 34.7 38 48.9zm-224.4-92.5v-139c0-16.3-3-31.3-18.3-35.6-11.7-3.8-19 7.1-19 23.4v347.9l-93.8-29.8V32c39.9 7.4 98 24.9 129.2 35.4C424.1 94.7 451 128.7 451 205.2c0 74.5-46 102.8-104.5 74.6zM43.2 410.2c-45.4-12.8-53-39.5-32.3-54.8 19.1-14.2 51.7-24.9 51.7-24.9l134.5-47.8v54.5l-96.8 34.6c-17.1 6.1-19.7 14.8-5.8 19.4 13.9 4.6 39.1 3.3 56.2-2.9l46.4-16.9v48.8c-51.6 9.3-101.4 7.3-153.9-10z'
    },
    // Xbox 标志（Font Awesome Brands）
    xbox: {
        viewBox: [512, 512],
        path: 'M369.9 318.2c44.3 54.3 64.7 98.8 54.4 118.7-7.9 15.1-56.7 44.6-92.6 55.9-29.6 9.3-68.4 13.3-100.4 10.2-38.2-3.7-76.9-17.4-110.1-39C93.3 445.8 87 438.3 87 423.4c0-29.9 32.9-82.3 89.2-142.1 32-33.9 76.5-73.7 81.4-72.6 9.4 2.1 84.3 75.1 112.3 109.5zM188.6 143.8c-29.7-26.9-58.1-53.9-86.4-63.4-15.2-5.1-16.3-4.8-28.7 8.1-29.2 30.4-53.5 79.7-60.3 122.4-5.4 34.2-6.1 43.8-4.2 60.5 5.6 50.5 17.3 85.4 40.5 120.9 9.5 14.6 12.1 17.3 9.3 9.9-4.2-11-.3-37.5 9.5-64 14.3-39 53.9-112.9 120.3-194.4zm311.6 63.5C483.3 127.3 432.7 77 425.6 77c-7.3 0-24.2 6.5-36 13.9-23.3 14.5-41 31.4-64.3 52.8C367.7 197 427.5 283.1 448.2 346c6.8 20.7 9.7 41.1 7.4 52.3-1.7 8.5-1.7 8.5 1.4 4.6 6.1-7.7 19.9-31.3 25.4-43.5 7.4-16.2 15-40.2 18.6-58.7 4.3-22.5 3.9-70.8-.8-93.4zM141.3 43C189 40.5 251 77.5 255.6 78.4c.7.1 10.4-4.2 21.6-9.7 63.9-31.1 94-25.8 107.4-25.2-63.9-39.3-152.7-50-233.9-11.7-23.4 11.1-24 11.9-9.4 11.2z'
    },
    // Nintendo Switch 标志（Simple Icons）
    switch: {
        viewBox: [24, 24],
        path: 'M14.176 24h3.674c3.376 0 6.15-2.774 6.15-6.15V6.15C24 2.775 21.226 0 17.85 0H14.1c-.074 0-.15.074-.15.15v23.7c-.001.076.075.15.226.15zm4.574-13.199c1.351 0 2.399 1.125 2.399 2.398 0 1.352-1.125 2.4-2.399 2.4-1.35 0-2.4-1.049-2.4-2.4-.075-1.349 1.05-2.398 2.4-2.398zM11.4 0H6.15C2.775 0 0 2.775 0 6.15v11.7C0 21.226 2.775 24 6.15 24h5.25c.074 0 .15-.074.15-.149V.15c.001-.076-.075-.15-.15-.15zM9.676 22.051H6.15c-2.326 0-4.201-1.875-4.201-4.201V6.15c0-2.326 1.875-4.201 4.201-4.201H9.6l.076 20.102zM3.75 7.199c0 1.275.975 2.25 2.25 2.25s2.25-.975 2.25-2.25c0-1.273-.975-2.25-2.25-2.25s-2.25.977-2.25 2.25z'
    },
    // Android 机器人图标（Font Awesome Brands）
    android: {
        viewBox: [576, 512],
        path: 'M420.55,301.93a24,24,0,1,1,24-24,24,24,0,0,1-24,24m-265.1,0a24,24,0,1,1,24-24,24,24,0,0,1-24,24m273.7-144.48,47.94-83a10,10,0,1,0-17.27-10h0l-48.54,84.07a301.25,301.25,0,0,0-246.56,0L116.18,64.45a10,10,0,1,0-17.27,10h0l47.94,83C64.53,202.22,8.24,285.55,0,384H576c-8.24-98.45-64.54-181.78-146.85-226.55'
    },
    // 通用手柄图标（Font Awesome Solid），用于 H5、3DS 等自定义平台
    generic: {
        viewBox: [640, 512],
        path: 'M448 64H192C85.96 64 0 149.1 0 256s85.96 192 192 192h256c106 0 192-85.96 192-192S554 64 448 64zM247.1 280h-32v32c0 13.2-10.78 24-23.98 24c-13.2 0-24.02-10.8-24.02-24v-32L136 279.1C122.8 279.1 111.1 269.2 111.1 256c0-13.2 10.85-24.01 24.05-24.01L167.1 232v-32c0-13.2 10.82-24 24.02-24c13.2 0 23.98 10.8 23.98 24v32h32c13.2 0 24.02 10.8 24.02 24C271.1 269.2 261.2 280 247.1 280zM431.1 344c-22.12 0-39.1-17.87-39.1-39.1s17.87-40 39.1-40s39.1 17.88 39.1 40S454.1 344 431.1 344zM495.1 248c-22.12 0-39.1-17.87-39.1-39.1s17.87-40 39.1-40c22.12 0 39.1 17.88 39.1 40S518.1 248 495.1 248z'
    }
};

// Path2D 解析结果缓存，避免每次重绘都重新解析路径数据
const PLATFORM_ICON_PATH_CACHE = new Map();

// 取指定图标的 Path2D 对象，没有对应图标时返回 null
function getPlatformIconPath(iconKey) {
    const icon = PLATFORM_ICON_WATERMARKS[iconKey];
    if (!icon) return null;
    if (!PLATFORM_ICON_PATH_CACHE.has(iconKey)) {
        PLATFORM_ICON_PATH_CACHE.set(iconKey, new Path2D(icon.path));
    }
    return PLATFORM_ICON_PATH_CACHE.get(iconKey);
}

// 根据平台名与平台 id 推断该用哪个图标，识别不出时退回通用手柄图标
function resolvePlatformIconKey(platformName, platformId) {
    const text = `${platformName || ''} ${platformId || ''}`.toLowerCase().replace(/\s+/g, '');
    if (text.includes('steam')) return 'steam';
    if (text.includes('playstation') || text.includes('psn') || /ps[345]/.test(text)) return 'playstation';
    if (text.includes('xbox')) return 'xbox';
    if (text.includes('switch') || text.includes('nintendo') || text.includes('任天堂')) return 'switch';
    if (text.includes('android') || text.includes('安卓')) return 'android';
    // H5、3DS 等其余平台统一使用通用手柄图标
    return 'generic';
}

// 依据色块背景色亮度决定水印用白色还是深色，保证浅色平台同样看得清图标
function resolveWatermarkInk(backgroundColor) {
    const matched = /^#?([0-9a-f]{6})$/i.exec((backgroundColor || '').trim());
    if (!matched) return { color: '#ffffff', alpha: 0.18 };
    const value = parseInt(matched[1], 16);
    const r = (value >> 16) & 255;
    const g = (value >> 8) & 255;
    const b = value & 255;
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    // 背景偏亮时用深色水印，避免白色图标糊在浅色底上
    return luminance > 0.62 ? { color: '#0d0d0d', alpha: 0.1 } : { color: '#ffffff', alpha: 0.18 };
}

class GameTracker {
    constructor() {
        this.games = [];
        this.platforms = [];
        // 存储每个编辑会话/游戏对应的原始图片（File/Blob）
        this.originalImages = {};
        // 存储为原始 Blob 创建的 objectURL，以便在替换时可以撤销
        this._objectUrlMap = {};
        this.coverRemoved = false;
        this.modalDragFromContent = false;
        this.ignoreNextModalClose = false;
        this.imageModalDraggingFromContent = false;
        this.ignoreNextImageModalClose = false;
        this._imageModalMouseDownHandler = null;
        this._imageModalMouseUpHandler = null;
        this._imageModalOverlayClickHandler = null;
        this.imageModalPointerDownOnOverlay = false;
        this.imageModalShouldClose = false;
        this.imageModalDraggingFromContent = false;
        this.ignoreNextImageModalClose = false;
        this.sortBy = localStorage.getItem('sortBy') || 'completionDate';
        this.sortOrder = localStorage.getItem('sortOrder') || 'desc';
        this.mainTitle = localStorage.getItem('mainTitle') || '坑仔的游戏记录';
        this.subTitle = localStorage.getItem('subTitle') || '-今年肝了多少游戏？-';
        this.dbName = 'gameTrackerDB';
        this.dbVersion = 2; // 增加版本号以触发数据库升级
        this.db = null;
        this.monthlyCharts = {};
        this.chartsCollapsed = JSON.parse(localStorage.getItem('chartsCollapsed') || 'false');
        this.initDB().then(() => {
            this.loadData().then(() => {
                this.init();
            });
        });
    }

    async initDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = (event) => {
                console.error('数据库打开失败:', event.target.error);
                reject(event.target.error);
            };

            request.onsuccess = (event) => {
                this.db = event.target.result;
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // 如果存在旧的存储对象，先删除它们
                if (db.objectStoreNames.contains('platforms')) {
                    db.deleteObjectStore('platforms');
                }
                if (db.objectStoreNames.contains('games')) {
                    db.deleteObjectStore('games');
                }
                if (db.objectStoreNames.contains('images')) {
                    db.deleteObjectStore('images');
                }
                
                // 创建游戏数据存储
                const gamesStore = db.createObjectStore('games', { keyPath: 'id' });
                gamesStore.createIndex('addedAt', 'addedAt', { unique: false });
                
                // 创建平台数据存储，添加排序索引
                const platformsStore = db.createObjectStore('platforms', { keyPath: 'id' });
                platformsStore.createIndex('order', 'order', { unique: false });
                
                // 创建图片数据存储
                db.createObjectStore('images', { keyPath: 'id' });
            };
        });
    }

    async loadData() {
    try {
            // 加载游戏数据
            this.games = await this.getAllFromStore('games') || [];
            
            // 加载平台数据
            const platforms = await this.getAllFromStore('platforms');
            if (!platforms || platforms.length === 0) {
                // 如果没有保存的平台数据，使用默认平台
                this.platforms = this.getDefaultPlatforms().map((platform, index) => ({
                    ...platform,
                    order: index
                }));
                await this.savePlatforms();
            } else {
                // 使用保存的平台数据，按order属性排序
                this.platforms = platforms.sort((a, b) => {
                    const orderA = typeof a.order === 'number' ? a.order : 999;
                    const orderB = typeof b.order === 'number' ? b.order : 999;
                    return orderA - orderB;
                });

            }
        } catch (error) {
            console.error('加载数据失败:', error);
            this.showNotification('加载数据失败', 'error');
        }
    }

    async getAllFromStore(storeName) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(storeName, 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();

            // 等待事务完成的Promise
            const transactionComplete = new Promise((transResolve, transReject) => {
                transaction.oncomplete = () => transResolve();
                transaction.onerror = () => transReject(transaction.error);
                transaction.onabort = () => transReject(new Error('Transaction aborted'));
            });

            request.onsuccess = async () => {
                try {
                    await transactionComplete;
                    resolve(request.result);
                } catch (error) {
                    console.error(`从 ${storeName} 加载数据失败:`, error);
                    reject(error);
                }
            };

            request.onerror = () => {
                console.error(`从 ${storeName} 加载数据失败:`, request.error);
                reject(request.error);
            };
        });
    }

    getDefaultPlatforms() {
        return [
            { id: 'steam', name: 'Steam', color: '#033d62' },
            { id: 'ps5', name: 'PS5', color: '#0344b5' },
            { id: 'ps4', name: 'PS4', color: '#0344b5' },
            { id: 'switch2', name: 'Nintendo Switch 2', color: '#e70013' },
            { id: 'switch', name: 'Nintendo Switch', color: '#e70013' },
            { id: 'xbox', name: 'Xbox', color: '#0f7c0f' }


        ];
    }

    init() {
        this.checkServerAndStart();
        this.bindEvents();
        this.renderGames();
        this.updatePlatformOptions();
        this.initSortControls();
        this.updateTitles();
        this.initTitleInputs();
        this.updateToggleChartsButton();
        this.initCardTilt();
    }

    initCardTilt() {
        document.addEventListener('mousemove', (e) => {
            const cards = document.querySelectorAll('.game-card');
            cards.forEach(card => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
                    const centerX = rect.width / 2;
                    const centerY = rect.height / 2;
                    // 光源在左上方，鼠标移动时计算卡片倾斜和亮度变化

                    const rotateX = -(y - centerY) / 20;
                    const rotateY = -(centerX - x) / 20;


                    const translateX = (centerX - x) / 50;
                    const translateY = (centerY - y) / 50;

                    card.classList.add('tilt');
                    card.style.transform = `perspective(1000px) translateX(${-translateX}px) translateY(${-translateY}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

                    // 反光效果：朝向左上光源时变亮，朝向右下阴影时变暗
                    // 鼠标在左上 → rotateX>0 且 rotateY<0，rotateX - rotateY 为正 → 亮
                    const tiltFactor = (rotateX - rotateY) / 20;
                    const brightness = 1 + tiltFactor * 0.4;
                    card.style.filter = `brightness(${brightness})`;

                    // 镀膜色相根据倾斜角度实时变化（亮的方向更偏暖，阴影方向更偏冷）
                    const holoOverlay = card.querySelector('.holo-overlay');
                    if (holoOverlay) {
                        const hue = (rotateX - rotateY) * 4; // rotateX/Y 单位是度，乘 4 让小角度也能明显变色
                        holoOverlay.style.filter = `blur(6px) hue-rotate(${hue}deg) saturate(1.5)`;
                    }
                } else {
                    card.classList.remove('tilt');
                    card.style.transform = '';
                    card.style.filter = '';
                    const holoOverlay = card.querySelector('.holo-overlay');
                    if (holoOverlay) {
                        holoOverlay.style.filter = '';
                    }
                }
            });
        });
    }

    async checkServerAndStart() {
        try {
            // 尝试访问服务器，如果失败则尝试启动
            const response = await fetch('http://localhost:3000/api/search', { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ keyword: '' })
            }).catch(() => null);
            
            if (!response || !response.ok) {
                console.log('服务器未运行，尝试启动...');
                // 通过加载一个页面来触发服务器启动
                const iframe = document.createElement('iframe');
                iframe.style.display = 'none';
                iframe.src = 'http://localhost:3000';
                document.body.appendChild(iframe);
                
                // 等待一下让服务器启动
                await new Promise(resolve => setTimeout(resolve, 1000));
                document.body.removeChild(iframe);
            }
        } catch (e) {
            console.log('启动服务器:', e.message);
        }
    }

    updateTitles() {
        document.querySelector('.header h1').innerHTML = `<i class="fas fa-gamepad"></i> ${this.escapeHtml(this.mainTitle)}`;
        document.querySelector('.header p').textContent = this.subTitle;
    }

    initTitleInputs() {
        const mainTitleInput = document.getElementById('mainTitle');
        const subTitleInput = document.getElementById('subTitle');
        
        mainTitleInput.value = this.mainTitle;
        subTitleInput.value = this.subTitle;
        
        mainTitleInput.addEventListener('change', () => {
            this.mainTitle = mainTitleInput.value.trim() || '游戏记录';
            localStorage.setItem('mainTitle', this.mainTitle);
            this.updateTitles();
        });
        
        subTitleInput.addEventListener('change', () => {
            this.subTitle = subTitleInput.value.trim() || '';
            localStorage.setItem('subTitle', this.subTitle);
            this.updateTitles();
        });
    }

    bindEvents() {
        // 添加游戏表单提交
        document.getElementById('addGameForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addGame();
        });

        // 文件上传相关事件
        const gameCoverInput = document.getElementById('gameCover');
        const uploadArea = document.querySelector('.file-upload-label');
        const coverPreview = document.getElementById('coverPreview');
        
        // 文件选择事件
        gameCoverInput.addEventListener('change', (e) => this.handleFileUpload(e));
        
        // 上传框点击事件（添加新游戏时）
        uploadArea.addEventListener('click', () => {
            gameCoverInput.click();
        });
        
        // 预览区域点击事件（编辑模式时）
        coverPreview.addEventListener('click', (e) => {
            if (this.currentEditingGameId && e.target.tagName.toLowerCase() === 'img') {
                gameCoverInput.click();
            }
        });
        
        // 删除按钮事件
        document.getElementById('removeCover').addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.removeCover();
        });

        // 编辑按钮事件
        document.getElementById('editCover').addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const previewImage = document.getElementById('previewImage');
            if (previewImage.src) {
                const orig = previewImage.dataset.original || null;
                console.log('[debug] editCover click: previewImage.src=', previewImage.src, ' previewImage.dataset.original=', orig);
                this.openImageEditor(previewImage.src, orig);
            }
        });
        
        // 添加评论字符计数功能
        const gameCommentInput = document.getElementById('gameComment');
        gameCommentInput.addEventListener('input', (e) => {
            const length = e.target.value.length;
            const maxLength = 40;
            const remaining = maxLength - length;
            
            // 更新帮助文本
            const helpText = e.target.parentNode.querySelector('.form-help');
            if (helpText) {
                if (remaining >= 0) {
                    helpText.textContent = `可选：不超过40个字的简短评论（还可输入${remaining}个字符）`;
                } else {
                    helpText.textContent = `可选：不超过40个字的简短评论（超出${Math.abs(remaining)}个字符）`;
                }
            }
        });

        // Bangumi 搜索功能
        document.getElementById('searchBangumiBtn').addEventListener('click', () => this.searchBangumi());
        
        // 回车键搜索
        document.getElementById('gameName').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.searchBangumi();
            }
        });

        // 点击其他地方关闭搜索结果
        document.addEventListener('click', (e) => {
            const searchResults = document.getElementById('bangumiSearchResults');
            const searchBtn = document.getElementById('searchBangumiBtn');
            if (!searchResults.contains(e.target) && !searchBtn.contains(e.target)) {
                searchResults.classList.remove('show');
            }
        });



        // 通关日期输入验证
        document.getElementById('gameCompletionDate').addEventListener('input', (e) => {
            const dateInput = e.target;
            const dateValue = dateInput.value;
            
            if (dateValue) {
                const date = new Date(dateValue);
                const year = date.getFullYear();
                
                // 检查年份是否在合理范围内
                if (year < 1990 || year > 2099) {
                    dateInput.setCustomValidity('请输入1990年到2099年之间的日期');
                    this.showNotification('请输入合理的年份（1990-2099）', 'error');
                } else {
                    dateInput.setCustomValidity('');
                }
            }
        });

        // 模态框事件
        document.getElementById('closeModal').addEventListener('click', () => this.closeModal());
        document.getElementById('cancelAdd').addEventListener('click', () => this.closeModal());
        document.getElementById('resetForm').addEventListener('click', () => this.resetForm());

        // 设置模态框事件
        document.getElementById('closeSettingsModal').addEventListener('click', () => this.closeSettingsModal());

        // 代理配置按钮
        document.getElementById('saveProxyBtn').addEventListener('click', () => this.saveProxyConfig());
        document.getElementById('testProxyBtn').addEventListener('click', () => this.testProxyConfig());

        // 点击模态框背景关闭（避免拖拽触发误关闭）
        const addGameModal = document.getElementById('addGameModal');
        addGameModal.addEventListener('mousedown', (e) => {
            this.modalDragFromContent = Boolean(e.target.closest('.modal-content'));
        });
        addGameModal.addEventListener('mouseup', (e) => {
            if (this.modalDragFromContent && e.target === addGameModal) {
                this.ignoreNextModalClose = true;
            }
            this.modalDragFromContent = false;
        });
        addGameModal.addEventListener('click', (e) => {
            if (e.target === addGameModal) {
                if (this.ignoreNextModalClose) {
                    this.ignoreNextModalClose = false;
                    return;
                }
                this.closeModal();
            }
        });

        document.getElementById('settingsModal').addEventListener('click', (e) => {
            if (e.target.id === 'settingsModal') {
                this.closeSettingsModal();
            }
        });
    }

    async openModal(gameId = null) {
        document.getElementById('addGameModal').classList.add('show');
        document.body.style.overflow = 'hidden';
        this.coverRemoved = false;
        this.modalDragFromContent = false;
        this.ignoreNextModalClose = false;
        
        const deleteBtn = document.getElementById('deleteGameBtn');
        const fileUploadLabel = document.querySelector('.file-upload-label');
        
        if (gameId) {
            // 编辑模式
            this.currentEditingGameId = gameId;
            await this.fillFormWithGameData(gameId);
            document.querySelector('.modal-header h2').innerHTML = '<i class="fas fa-edit"></i> 编辑游戏';
            document.querySelector('.form-actions button[type="submit"]').innerHTML = '<i class="fas fa-save"></i> 保存修改';
            deleteBtn.style.display = 'inline-flex';
            // 编辑模式下，如果游戏没有封面，则显示上传框
            const game = this.games.find(g => g.id === gameId);
            if (game && (game.imageId || game.cover)) {
                fileUploadLabel.style.display = 'none';
            } else {
                fileUploadLabel.style.display = 'flex';
            }
            
            // 绑定删除事件
            deleteBtn.onclick = () => this.deleteGame(gameId);
        } else {
            // 添加模式
            this.currentEditingGameId = null;
            this.resetForm();
            document.querySelector('.modal-header h2').innerHTML = '<i class="fas fa-plus"></i> 添加新游戏';
            document.querySelector('.form-actions button[type="submit"]').innerHTML = '<i class="fas fa-save"></i> 添加游戏';
            deleteBtn.style.display = 'none';
            // 添加模式下显示上传框
            fileUploadLabel.style.display = 'flex';
        }
    }

    async fillFormWithGameData(gameId) {
        const game = this.games.find(g => g.id === gameId);
        if (!game) return;

        document.getElementById('gameName').value = game.name;
        document.getElementById('gameOriginalName').value = game.originalName || '';
        document.getElementById('gamePlatform').value = game.platform || '';
        document.getElementById('gameCompletionDate').value = game.completionDate || '';
        // 设置喜爱度评分
        if (game.rating) {
            document.querySelector(`input[name="rating"][value="${game.rating}"]`).checked = true;
        } else {
            // 清除所有爱心选择
            document.querySelectorAll('input[name="rating"]').forEach(input => input.checked = false);
        }
        document.getElementById('gameComment').value = game.comment || '';

        // 全成就字段（兼容旧数据）
        try {
            document.getElementById('gameFullAchievements').checked = !!game.fullAchievements;
        } catch (e) {
            try { document.getElementById('gameFullAchievements').checked = false; } catch (e) {}
        }

        // 处理封面图片预览
        let coverSrc = null;
        
        if (game.imageId) {
            // 优先使用新的imageId系统
            coverSrc = await this.getImage(game.imageId);
        }
        
        if (!coverSrc && game.cover) {
            // 如果没有通过imageId获取到图片，尝试使用旧的cover字段
            coverSrc = game.cover;
        }
        
        const coverPreview = document.getElementById('coverPreview');
        const previewImage = document.getElementById('previewImage');
        
        if (coverSrc) {
            previewImage.src = coverSrc;
            // 优先尝试从数据库读取原始图片（imageId + '_original'）
            try {
                if (game.imageId) {
                    const origFromDb = await this.getImage(`${game.imageId}_original`);
                    if (origFromDb) {
                        // 数据库中原始图以 dataURL 形式保存，直接使用
                        previewImage.dataset.original = origFromDb;
                        console.log('[debug] fillFormWithGameData: loaded original from DB for game', game.id, Boolean(origFromDb));
                    } else if (this._objectUrlMap[game.id]) {
                        previewImage.dataset.original = this._objectUrlMap[game.id];
                        console.log('[debug] fillFormWithGameData: using objectUrlMap for game', game.id, this._objectUrlMap[game.id]);
                    } else if (this.originalImages[game.id]) {
                        const url = URL.createObjectURL(this.originalImages[game.id]);
                        this._objectUrlMap[game.id] = url;
                        previewImage.dataset.original = url;
                        console.log('[debug] fillFormWithGameData: created objectURL from originalImages for game', game.id, url);
                    } else {
                        // 如果数据库里没有原始图，但当前有 coverSrc（比如以前保存过裁剪图），
                        // 为了支持“再次裁切从同一源开始”的需求，保存当前 coverSrc 到 DB 作为原始备用。
                        previewImage.dataset.original = coverSrc;
                        console.log('[debug] fillFormWithGameData: fallback original set to coverSrc for game', game.id);
                        try {
                            if (game.imageId) {
                                // 将当前 coverSrc 存为 `${imageId}_original` 以便后续编辑使用
                                this.saveImage(`${game.imageId}_original`, coverSrc).then(() => {
                                    console.log('[debug] fillFormWithGameData: saved fallback coverSrc as original in DB for', game.imageId);
                                }).catch((err) => {
                                    console.warn('[debug] fillFormWithGameData: failed to save fallback original for', game.imageId, err);
                                });
                            }
                        } catch (e) {
                            console.warn('[debug] fillFormWithGameData: exception while saving fallback original', e);
                        }
                    }
                } else {
                    // 没有 imageId（老数据或临时），回退到已有映射或当前图片
                    if (this._objectUrlMap[game.id]) {
                        previewImage.dataset.original = this._objectUrlMap[game.id];
                    } else if (this.originalImages[game.id]) {
                        const url = URL.createObjectURL(this.originalImages[game.id]);
                        this._objectUrlMap[game.id] = url;
                        previewImage.dataset.original = url;
                    } else {
                        previewImage.dataset.original = coverSrc;
                    }
                }
            } catch (e) {
                // 回退到当前图片
                previewImage.dataset.original = coverSrc;
                console.warn('[debug] fillFormWithGameData: failed to set original for game', game.id, e);
            }
            coverPreview.style.display = 'block';

            // 添加编辑按钮
            const existingEditBtn = coverPreview.querySelector('.edit-cover-btn');
            if (existingEditBtn) {
                existingEditBtn.remove();
            }
            
            const editButton = document.createElement('button');
            editButton.type = 'button';
            editButton.className = 'btn btn-secondary btn-sm edit-cover-btn';
            editButton.setAttribute('aria-label', '编辑图片');
            editButton.setAttribute('title', '编辑图片');
            editButton.innerHTML = '<i class="fas fa-crop-alt"></i>';
            editButton.onclick = () => {
                if (coverSrc) {
                    const orig = previewImage.dataset.original || null;
                    this.openImageEditor(coverSrc, orig);
                }
            };
            coverPreview.appendChild(editButton);
        } else {
            coverPreview.style.display = 'none';
        }
    }

    closeModal() {
        document.getElementById('addGameModal').classList.remove('show');
        document.body.style.overflow = 'auto';
        this.resetForm();
    }

    async handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        // 检查文件类型
        if (!file.type.startsWith('image/')) {
            alert('请选择图片文件！');
            return;
        }

        // 检查文件大小（限制为5MB）
        if (file.size > 5 * 1024 * 1024) {
            alert('图片文件大小不能超过5MB！');
            return;
        }

        try {
            const imageUrl = URL.createObjectURL(file);

            // 保存原始文件到 session 映射，key 使用当前编辑的 gameId 或 'new'
            const editKey = this.currentEditingGameId || 'new';
            this.originalImages[editKey] = file;
            // 若之前为该 key 创建过 objectURL，先撤销
            if (this._objectUrlMap[editKey]) {
                try { URL.revokeObjectURL(this._objectUrlMap[editKey]); } catch (e) {}
                this._objectUrlMap[editKey] = null;
            }
            // 创建并保存用于后续直接访问的 objectURL
            this._objectUrlMap[editKey] = imageUrl;

            // 选择了新图片，视为未删除状态
            this.coverRemoved = false;

            // 打开编辑器时传入 editKey，编辑器会优先使用 originalImages[editKey]
            this.openImageEditor(imageUrl, editKey);
        } catch (error) {
            console.error('处理图片失败:', error);
            this.showNotification('处理图片失败', 'error');
        }
    }

    /**
     * 打开图片编辑器
     * @param {string} imageUrl - 当前显示的图片 URL（objectURL 或 dataURL）
     * @param {string|Blob|null} originalKeyOrSrc - 如果是字符串并且对应 originalImages 中有 Blob，会优先使用该原始 Blob；
     *        也可以直接传入一个 dataURL/string
     */
    openImageEditor(imageUrl, originalKeyOrSrc = null) {
        const modal = document.getElementById('imageEditorModal');
        const imageEditor = document.getElementById('imageEditor');
        let cropper = null;

        // 显示模态框
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
        this.imageModalDraggingFromContent = false;
        this.ignoreNextImageModalClose = false;
        this.imageModalPointerDownOnOverlay = false;
        this.imageModalShouldClose = false;

        // 决定使用哪个源作为裁剪的“原图”
        let sourceToUse = imageUrl;
        try {
            // 如果传入的是 editKey 并且有原始 Blob
            if (typeof originalKeyOrSrc === 'string' && this.originalImages[originalKeyOrSrc]) {
                // 如果已经有为该 Blob 创建的 objectURL，则复用
                if (this._objectUrlMap[originalKeyOrSrc]) {
                    sourceToUse = this._objectUrlMap[originalKeyOrSrc];
                } else {
                    sourceToUse = URL.createObjectURL(this.originalImages[originalKeyOrSrc]);
                    this._objectUrlMap[originalKeyOrSrc] = sourceToUse;
                }
            } else if (originalKeyOrSrc && typeof originalKeyOrSrc === 'string') {
                // 如果直接传入了一个字符串（比如 dataURL），则使用它
                sourceToUse = originalKeyOrSrc;
            }
        } catch (e) {
            console.warn('决定裁剪源时发生错误，回退到传入的 imageUrl', e);
            sourceToUse = imageUrl;
        }

        console.log('[debug] openImageEditor: imageUrl=', imageUrl, ' originalKeyOrSrc=', originalKeyOrSrc, ' -> sourceToUse=', sourceToUse);

        // 设置图片源并初始化裁剪器
        imageEditor.src = sourceToUse;
        imageEditor.onload = () => {
            cropper = new Cropper(imageEditor, {
                aspectRatio: 1, // 设置为 1:1 正方形比例
                viewMode: 2, // 限制裁剪框不超出图片的范围
                dragMode: 'move', // 默认移动模式
                autoCropArea: 0.8, // 自动裁剪区域大小
                cropBoxMovable: true,
                cropBoxResizable: true,
                toggleDragModeOnDblclick: true,
                guides: true,
                center: true,
                highlight: true,
                responsive: true,
                modal: true,
                background: false,
            });
        };

        // 绑定控制按钮事件
        document.getElementById('rotateLeft').onclick = () => cropper.rotate(-90);
        document.getElementById('rotateRight').onclick = () => cropper.rotate(90);
                    // 点击模态框背景关闭
        document.getElementById('zoomOut').onclick = () => cropper.zoom(-0.1);
        document.getElementById('resetCrop').onclick = () => cropper.reset();

        // 保存按钮事件
        document.getElementById('saveCrop').onclick = async () => {
            try {
                const canvas = cropper.getCroppedCanvas({
                    width: 800,    // 最大宽度
                    height: 800,   // 最大高度
                    imageSmoothingEnabled: true,
                    imageSmoothingQuality: 'high',
                });

                const blob = await new Promise(resolve => {
                    canvas.toBlob(resolve, 'image/jpeg', 0.9);
                });

                // 处理裁剪后的图片
                // 当处理完成后，保留原始引用（如果是通过 editKey 打开的，这里 originalKeyOrSrc 会传入）
                await this.handleCroppedImage(blob);

                // 清理并关闭编辑器
                this.closeImageEditor(modal, cropper, imageUrl);
            } catch (error) {
                console.error('保存裁剪图片失败:', error);
                this.showNotification('保存裁剪图片失败', 'error');
            }
        };

        // 取消按钮事件
        document.getElementById('cancelCrop').onclick = () => {
            this.closeImageEditor(modal, cropper, imageUrl);
        };

        // 关闭按钮事件
        document.getElementById('closeImageEditor').onclick = () => {
            this.closeImageEditor(modal, cropper, imageUrl);
        };

        this._imageModalMouseDownHandler = (event) => {
            const target = event.target instanceof Element ? event.target : null;
            this.imageModalDraggingFromContent = Boolean(target && target.closest('.modal-content'));
            this.imageModalPointerDownOnOverlay = target === modal;
            this.imageModalShouldClose = false;
        };
        this._imageModalMouseUpHandler = (event) => {
            const target = event.target instanceof Element ? event.target : null;
            if (this.imageModalPointerDownOnOverlay && target === modal) {
                this.imageModalShouldClose = true;
            } else {
                this.imageModalShouldClose = false;
            }

            if (this.imageModalDraggingFromContent) {
                const releasedInsideContent = Boolean(target && target.closest('.modal-content'));
                if (!releasedInsideContent) {
                    this.ignoreNextImageModalClose = true;
                }
            }

            this.imageModalPointerDownOnOverlay = false;
            this.imageModalDraggingFromContent = false;
        };
        this._imageModalOverlayClickHandler = (event) => {
            if (event.target === modal) {
                if (this.imageModalDraggingFromContent) {
                    this.imageModalDraggingFromContent = false;
                    this.imageModalPointerDownOnOverlay = false;
                    this.imageModalShouldClose = false;
                    this.ignoreNextImageModalClose = false;
                    return;
                }
                if (this.ignoreNextImageModalClose) {
                    this.ignoreNextImageModalClose = false;
                     this.imageModalShouldClose = false;
                    return;
                }
                if (this.imageModalShouldClose) {
                    this.imageModalShouldClose = false;
                    this.closeImageEditor(modal, cropper, imageUrl);
                }
            }
        };

        modal.addEventListener('mousedown', this._imageModalMouseDownHandler);
        document.addEventListener('mouseup', this._imageModalMouseUpHandler, true);
        modal.addEventListener('click', this._imageModalOverlayClickHandler);
    }

    closeImageEditor(modal, cropper, imageUrl) {
        if (cropper) {
            cropper.destroy();
        }
        if (this._imageModalMouseDownHandler) {
            modal.removeEventListener('mousedown', this._imageModalMouseDownHandler);
            this._imageModalMouseDownHandler = null;
        }
        if (this._imageModalOverlayClickHandler) {
            modal.removeEventListener('click', this._imageModalOverlayClickHandler);
            this._imageModalOverlayClickHandler = null;
        }
        if (this._imageModalMouseUpHandler) {
            document.removeEventListener('mouseup', this._imageModalMouseUpHandler, true);
            this._imageModalMouseUpHandler = null;
        }
        this.imageModalDraggingFromContent = false;
        this.ignoreNextImageModalClose = false;
        this.imageModalPointerDownOnOverlay = false;
        this.imageModalShouldClose = false;
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';
        try {
            // 仅在 imageUrl 是 objectURL 并且不在我们保存的 _objectUrlMap 中时撤销
            if (typeof imageUrl === 'string' && imageUrl.startsWith('blob:')) {
                const urls = Object.values(this._objectUrlMap || {});
                const isManaged = urls.includes(imageUrl);
                if (!isManaged) {
                    URL.revokeObjectURL(imageUrl);
                }
            }
        } catch (e) {
            // 忽略 revoke 错误
        }
    }

    async handleCroppedImage(blob) {
        const coverPreview = document.getElementById('coverPreview');
        const previewImage = document.getElementById('previewImage');
        const fileUploadLabel = document.querySelector('.file-upload-label');
        const gameCoverInput = document.getElementById('gameCover');

        try {
            // 压缩图片
            const compressedImage = await this.compressImage(blob);

            // 创建一个新的 File 对象
            const croppedFile = new File([compressedImage], 'cropped_image.jpg', {
                type: 'image/jpeg',
                lastModified: Date.now()
            });

            // 创建一个新的 FileList 对象（使用 DataTransfer API）
            const dataTransfer = new DataTransfer();
            dataTransfer.items.add(croppedFile);
            
            // 将新的 FileList 设置到文件输入框
            gameCoverInput.files = dataTransfer.files;

            // 显示预览
            const reader = new FileReader();
            reader.onload = (e) => {
                previewImage.src = e.target.result;
                console.log('[debug] handleCroppedImage: set previewImage.src from cropped result; current editing key=', this.currentEditingGameId || 'new');
                coverPreview.style.display = 'block';
                this.coverRemoved = false;

                // 选中图片后隐藏上传区域
                fileUploadLabel.style.display = 'none';
                
                // 更新提示文本
                coverPreview.title = '点击更换图片';
            };
            reader.readAsDataURL(compressedImage);
        } catch (error) {
            console.error('处理裁剪图片失败:', error);
            this.showNotification('处理裁剪图片失败', 'error');
        }
    }

    async compressImage(file) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;
                
                // 设置最大尺寸
                const MAX_SIZE = 800;
                if (width > height && width > MAX_SIZE) {
                    height = Math.round((height * MAX_SIZE) / width);
                    width = MAX_SIZE;
                } else if (height > MAX_SIZE) {
                    width = Math.round((width * MAX_SIZE) / height);
                    height = MAX_SIZE;
                }
                
                canvas.width = width;
                canvas.height = height;
                
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                
                // 转换为Blob
                canvas.toBlob((blob) => {
                    resolve(blob);
                }, file.type, 0.8); // 压缩质量为0.8
            };
            
            img.onerror = () => reject(new Error('图片加载失败'));
            
            const reader = new FileReader();
            reader.onload = (e) => img.src = e.target.result;
            reader.onerror = () => reject(new Error('读取文件失败'));
            reader.readAsDataURL(file);
        });
    }

    removeCover() {
        const gameCover = document.getElementById('gameCover');
        const coverPreview = document.getElementById('coverPreview');
        const previewImage = document.getElementById('previewImage');
        const fileUploadLabel = document.querySelector('.file-upload-label');

        gameCover.value = '';
        coverPreview.style.display = 'none';
        previewImage.src = '';
        // 如果存在为该预览创建的 objectURL，尝试撤销并从映射中移除
        try {
            const orig = previewImage.dataset.original;
            if (orig && typeof orig === 'string' && orig.startsWith('blob:')) {
                // 在映射中查找并删除
                for (const key of Object.keys(this._objectUrlMap || {})) {
                    if (this._objectUrlMap[key] === orig) {
                        try { URL.revokeObjectURL(orig); } catch (e) {}
                        delete this._objectUrlMap[key];
                        delete this.originalImages[key];
                        break;
                    }
                }
            }
        } catch (e) {
            // 忽略
        }
        previewImage.removeAttribute('data-original');
        this.coverRemoved = true;
        
        // 移除图片后重新显示上传区域
        fileUploadLabel.style.display = 'flex';
    }

    addGame() {
        const gameName = document.getElementById('gameName').value.trim();
        const gameOriginalName = document.getElementById('gameOriginalName').value.trim();
        const gamePlatform = document.getElementById('gamePlatform').value;
        const gameCompletionDate = document.getElementById('gameCompletionDate').value;
        const gameRating = document.querySelector('input[name="rating"]:checked')?.value || null;
        const gameComment = document.getElementById('gameComment').value.trim();
        const gameFullAchievements = document.getElementById('gameFullAchievements')?.checked || false;
        const gameCoverFile = document.getElementById('gameCover').files[0];

        if (!gameName) {
            alert('请填写游戏名称！');
            return;
        }

        // 验证评论长度（不超过40个中文字）
        if (gameComment && gameComment.length > 40) {
            alert('评论不能超过40个字符！');
            return;
        }

        if (this.currentEditingGameId) {
            // 编辑模式
            this.updateGame(gameName, gameOriginalName, gamePlatform, gameCompletionDate, gameRating, gameComment, gameFullAchievements, gameCoverFile);
        } else {
            // 添加模式
            let coverData = null;
            if (gameCoverFile) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    coverData = e.target.result;
                    this.saveGameWithCover(gameName, gameOriginalName, gamePlatform, gameCompletionDate, gameRating, gameComment, gameFullAchievements, coverData);
                };
                reader.readAsDataURL(gameCoverFile);
            } else {
                this.saveGameWithCover(gameName, gameOriginalName, gamePlatform, gameCompletionDate, gameRating, gameComment, gameFullAchievements, null);
            }
        }
    }

    updateGame(gameName, gameOriginalName, gamePlatform, gameCompletionDate, gameRating, gameComment, gameFullAchievements, gameCoverFile) {
        const gameIndex = this.games.findIndex(g => g.id === this.currentEditingGameId);
        if (gameIndex === -1) return;

        const game = this.games[gameIndex];
        
        // 处理封面图片
        const coverData = this.coverRemoved ? null : game.cover;

        if (gameCoverFile) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const newCoverData = e.target.result;
                this.saveUpdatedGame(gameIndex, gameName, gameOriginalName, gamePlatform, gameCompletionDate, gameRating, gameComment, gameFullAchievements, newCoverData);
            };
            reader.readAsDataURL(gameCoverFile);
        } else {
            this.saveUpdatedGame(gameIndex, gameName, gameOriginalName, gamePlatform, gameCompletionDate, gameRating, gameComment, gameFullAchievements, coverData);
        }
    }

    async saveUpdatedGame(gameIndex, gameName, gameOriginalName, gamePlatform, gameCompletionDate, gameRating, gameComment, fullAchievements, coverData) {
        try {
            const game = this.games[gameIndex];
            let imageId = game.imageId;

            if (coverData) {
                // 如果有新的封面图片
                if (!imageId) {
                    imageId = `game_${game.id}_cover`;
                }
                await this.saveImage(imageId, coverData);

                // 如果在本会话中存在原始图片（Blob），把原始图片也保存到 images 存储，便于后续从原图再次裁剪
                try {
                    const origBlob = this.originalImages && this.originalImages[game.id];
                    if (origBlob) {
                        const origDataUrl = await new Promise((resolve, reject) => {
                            const r = new FileReader();
                            r.onload = (e) => resolve(e.target.result);
                            r.onerror = () => reject(new Error('读取原始图片失败'));
                            r.readAsDataURL(origBlob);
                        });
                        await this.saveImage(`${imageId}_original`, origDataUrl);
                        // 保存后可以清理内存中的原始 Blob 映射（可选）
                        try { delete this.originalImages[game.id]; } catch (e) {}
                    }
                } catch (e) {
                    console.warn('保存原始图片到数据库失败：', e);
                }
            } else if (this.coverRemoved && imageId) {
                await this.deleteImage(imageId);
                await this.deleteImage(`${imageId}_original`);
                imageId = null;
            }

            this.games[gameIndex] = {
                ...game,
                name: gameName,
                originalName: gameOriginalName,
                platform: gamePlatform,
                completionDate: gameCompletionDate || null,
                rating: gameRating ? parseInt(gameRating) : null,
                comment: gameComment || null,
                fullAchievements: !!fullAchievements,
                imageId: imageId,
                cover: coverData || null
            };

            await this.saveGames();
            await this.renderGames();
            this.closeModal();
            
            this.showNotification('游戏信息更新成功！', 'success');
        } catch (error) {
            console.error('更新游戏失败:', error);
            this.showNotification('更新游戏失败', 'error');
        }
    }

    async saveGameWithCover(gameName, gameOriginalName, gamePlatform, completionDate, gameRating, gameComment, fullAchievements, coverData) {
        const gameId = Date.now();
        let imageId = null;

        try {
            if (coverData) {
                imageId = `game_${gameId}_cover`;
                await this.saveImage(imageId, coverData);

                // 如果上传时有保存的原始图片（key 为 'new'），把原始图片也保存到 images 存储，便于后续从原图再次裁剪
                try {
                    const origBlob = this.originalImages && this.originalImages['new'];
                    if (origBlob) {
                        const origDataUrl = await new Promise((resolve, reject) => {
                            const r = new FileReader();
                            r.onload = (e) => resolve(e.target.result);
                            r.onerror = () => reject(new Error('读取原始图片失败'));
                            r.readAsDataURL(origBlob);
                        });
                        await this.saveImage(`${imageId}_original`, origDataUrl);
                        // 保存后清理内存中的 new 原始 Blob 映射
                        try { delete this.originalImages['new']; } catch (e) {}
                        try { if (this._objectUrlMap && this._objectUrlMap['new']) { URL.revokeObjectURL(this._objectUrlMap['new']); delete this._objectUrlMap['new']; } } catch (e) {}
                    }
                } catch (e) {
                    console.warn('保存原始图片到数据库失败：', e);
                }
            }

            const game = {
                id: gameId,
                name: gameName,
                originalName: gameOriginalName,
                platform: gamePlatform,
                completionDate: completionDate || null,
                rating: gameRating ? parseInt(gameRating) : null,
                comment: gameComment || null,
                fullAchievements: !!fullAchievements,
                imageId: imageId,
                addedAt: new Date().toISOString()
            };

            this.games.push(game);
            await this.saveGames();
            await this.renderGames();
            this.closeModal();
            
            this.showNotification('游戏添加成功！', 'success');
        } catch (error) {
            console.error('保存游戏失败:', error);
            this.showNotification('保存游戏失败', 'error');
        }
    }

    resetForm() {
        document.getElementById('addGameForm').reset();
        document.getElementById('coverPreview').style.display = 'none';
        document.getElementById('previewImage').src = '';
        this.coverRemoved = false;
        
        // 清除喜爱度评分
        document.querySelectorAll('input[name="rating"]').forEach(input => input.checked = false);
        // 清除全成就复选框
        try { document.getElementById('gameFullAchievements').checked = false; } catch (e) {}
        
        // 只在添加模式下设置今天的日期
        if (!this.currentEditingGameId) {
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('gameCompletionDate').value = today;
        }
        
        this.showNotification('表单已重置！', 'info');
    }

    deleteGame(gameId) {
        if (confirm('确定要删除这个游戏记录吗？此操作不可撤销。')) {
            this.games = this.games.filter(game => game.id !== gameId);
            this.saveGames();
            this.renderGames();
            this.closeModal();
            this.showNotification('游戏记录已删除！', 'success');
        }
    }

    async saveGames() {
        try {
            const transaction = this.db.transaction('games', 'readwrite');
            const store = transaction.objectStore('games');
            
            // 清空现有数据
            await new Promise((resolve, reject) => {
                const clearRequest = store.clear();
                clearRequest.onsuccess = () => resolve();
                clearRequest.onerror = () => reject(clearRequest.error);
            });
            
            // 保存所有游戏数据
            for (const game of this.games) {
                await new Promise((resolve, reject) => {
                    const request = store.put(game);
                    request.onsuccess = () => resolve();
                    request.onerror = () => reject(request.error);
                });
            }
        } catch (error) {
            console.error('保存游戏数据失败:', error);
            this.showNotification('保存游戏数据失败', 'error');
        }
    }

    async saveImage(imageId, imageData) {
        try {
            const transaction = this.db.transaction('images', 'readwrite');
            const store = transaction.objectStore('images');
            await new Promise((resolve, reject) => {
                const request = store.put({ id: imageId, data: imageData });
                request.onsuccess = () => resolve();
                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            console.error('保存图片失败:', error);
            throw error;
        }
    }

    async deleteImage(imageId) {
        if (!imageId) return;
        try {
            const transaction = this.db.transaction('images', 'readwrite');
            const store = transaction.objectStore('images');
            await new Promise((resolve, reject) => {
                const request = store.delete(imageId);
                request.onsuccess = () => resolve();
                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            console.error('删除图片失败:', error);
        }
    }

    async getImage(imageId) {
        try {
            const transaction = this.db.transaction('images', 'readonly');
            const store = transaction.objectStore('images');
            return new Promise((resolve, reject) => {
                const request = store.get(imageId);
                request.onsuccess = () => resolve(request.result ? request.result.data : null);
                request.onerror = () => reject(request.error);
            });
        } catch (error) {
            console.error('获取图片失败:', error);
            return null;
        }
    }

    getPlatformClass(platform) {
        if (!platform) return 'other';
        
        const platformLower = platform.toLowerCase();
        const foundPlatform = this.platforms.find(p => 
            p.name.toLowerCase() === platformLower || 
            p.id.toLowerCase() === platformLower
        );
        
        if (foundPlatform) {
            return foundPlatform.id;
        }
        
        // 兼容旧数据
        if (platformLower.includes('pc')) return 'pc';
        if (platformLower.includes('ps5')) return 'ps5';
        if (platformLower.includes('ps4')) return 'ps4';
        if (platformLower.includes('xbox')) return 'xbox';
        if (platformLower.includes('switch')) return 'switch';
        if (platformLower.includes('手机')) return 'mobile';
        return 'other';
    }

    /**
     * 粗略判断颜色亮度（返回 true 表示偏亮）
     * 支持 #rrggbb / #rgb 格式
     */
    isLightColor(hex) {
        if (!hex || typeof hex !== 'string') return false;
        let h = hex.trim().replace('#', '');
        if (h.length === 3) h = h.split('').map(c => c + c).join('');
        if (h.length !== 6 || /[^0-9a-f]/i.test(h)) return false;
        const r = parseInt(h.slice(0, 2), 16);
        const g = parseInt(h.slice(2, 4), 16);
        const b = parseInt(h.slice(4, 6), 16);
        // 标准亮度公式
        const yiq = (r * 299 + g * 587 + b * 114) / 1000;
        return yiq >= 160;
    }

    /**
     * 在一个年份内部，根据 sortBy 决定是否再分组。
     * - completionDate：返回单组（不分组）
     * - platform：按平台名分组
     * - rating：按喜爱度分组（10..1 + 无评分）
     * 组内顺序按通关时间和 sortOrder 决定。
     */
    buildInnerGroups(yearGames) {
        const sortBy = this.sortBy;
        const byTime = (a, b) => {
            const ta = a.completionDate ? new Date(a.completionDate).getTime() : 0;
            const tb = b.completionDate ? new Date(b.completionDate).getTime() : 0;
            return this.sortOrder === 'asc' ? ta - tb : tb - ta;
        };

        if (sortBy === 'platform') {
            const map = new Map();
            for (const g of yearGames) {
                const key = (g.platform || '未分类').trim() || '未分类';
                if (!map.has(key)) map.set(key, []);
                map.get(key).push(g);
            }
            // 平台顺序：先按 this.platforms 配置顺序，再追加未在配置里的平台
            const orderedKeys = [];
            const seen = new Set();
            for (const p of this.platforms) {
                if (map.has(p.name)) { orderedKeys.push(p.name); seen.add(p.name); }
            }
            for (const k of map.keys()) {
                if (!seen.has(k)) orderedKeys.push(k);
            }
            return orderedKeys.map(key => {
                const platform = this.platforms.find(p => p.name === key);
                return {
                    key,
                    label: key,
                    color: platform ? platform.color : null,
                    games: map.get(key).slice().sort(byTime)
                };
            });
        }

        if (sortBy === 'rating') {
            // 固定顺序：10,9,8,7,6,5,4,3,2,1,无评分
            // 颜色：10❤ 粉红、9❤ 粉金、8❤ 粉紫、7❤ 粉蓝、6❤ 粉绿，其余灰；无评分也灰
            const colorMap = {
                r10: '#f472b6', // 粉红
                r9:  '#fbbf24', // 粉金
                r8:  '#c084fc', // 粉紫
                r7:  '#93c5fd', // 粉蓝
                r6:  '#86efac', // 粉绿
                r5:  '#cbd5e0',
                r4:  '#cbd5e0',
                r3:  '#cbd5e0',
                r2:  '#cbd5e0',
                r1:  '#cbd5e0',
                none:'#cbd5e0'
            };
            const buckets = new Map();
            const order = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
            for (const r of order) buckets.set(`r${r}`, { key: `r${r}`, label: `${r} ❤`, color: colorMap[`r${r}`], games: [] });
            buckets.set('none', { key: 'none', label: '无评分', color: colorMap.none, games: [] });
            for (const g of yearGames) {
                const r = g.rating ? parseInt(g.rating) : 0;
                const k = (r >= 1 && r <= 10) ? `r${r}` : 'none';
                buckets.get(k).games.push(g);
            }
            return Array.from(buckets.values()).filter(b => b.games.length > 0);
        }

        // completionDate 或其他：单组
        return [{ key: '_all', label: '', games: yearGames.slice().sort(byTime) }];
    }

    async renderGames() {
        const gamesList = document.getElementById('gamesList');

        if (this.games.length === 0) {
            gamesList.innerHTML = `
                <div class="no-games">
                    <i class="fas fa-gamepad"></i>
                    <h3>还没有游戏记录</h3>
                    <p>点击右上角的"+"按钮开始添加游戏吧！</p>
                </div>
            `;
            return;
        }

        // 按通关日期分组
        const gamesByYear = {};
        const gamesWithoutDate = [];
        
        this.games.forEach(game => {
            if (game.completionDate) {
                const year = new Date(game.completionDate).getFullYear();
                if (!gamesByYear[year]) {
                    gamesByYear[year] = [];
                }
                gamesByYear[year].push(game);
            } else {
                gamesWithoutDate.push(game);
            }
        });

        // 对每个年份的游戏进行排序
        Object.keys(gamesByYear).forEach(year => {
            gamesByYear[year] = this.sortGames(gamesByYear[year]);
        });
        
        // 对未通关游戏进行排序
        if (gamesWithoutDate.length > 0) {
            gamesWithoutDate.sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));
        }

        // 按年份排序（最新的在前）
        const sortedYears = Object.keys(gamesByYear).sort((a, b) => b - a);
        
        let html = '';

        // 渲染有通关日期的游戏（按年份分组，年份内可能再按平台/喜爱度分组）
        for (const year of sortedYears) {
            const yearGames = gamesByYear[year];

            // 根据 sortBy 决定是否在年份内再次分组
            const innerGroups = this.buildInnerGroups(yearGames);

            html += `
                <div class="year-section" data-year="${year}">
                    <div class="year-title">
                        <i class="fas fa-calendar"></i>
                        <span>${year}年通关游戏</span>
                        <span class="game-count">${yearGames.length}个</span>
                    </div>
                    <div class="year-chart">
                        <canvas id="monthlyChart-${year}" aria-label="${year} 每月通关柱状图" role="img"></canvas>
                    </div>
            `;

            for (const group of innerGroups) {
                const gameCards = await Promise.all(group.games.map(game => this.createGameCard(game)));

                if (innerGroups.length === 1) {
                    // 不分组：直接渲染 games-grid
                    html += `
                        <div class="games-grid">
                            ${gameCards.join('')}
                            <div class="add-game-card" onclick="gameTracker.openModal()" role="button" tabindex="0" aria-label="添加新游戏" title="添加新游戏">
                                <div class="add-game-content">
                                    <i class="fas fa-plus" aria-hidden="true"></i>
                                    <span>添加游戏</span>
                                </div>
                            </div>
                        </div>
                    `;
                } else {
                    // 分组：每个子组一个小标题 + games-grid
                    const titleStyle = group.color
                        ? `background:${group.color}; color:${this.isLightColor(group.color) ? '#1a202c' : '#ffffff'};`
                        : '';
                    html += `
                        <div class="inner-group" data-group="${this.escapeHtml(group.key)}">
                            <div class="inner-group-title" style="${titleStyle}">
                                <span>${this.escapeHtml(group.label)}</span>
                            </div>
                            <div class="games-grid">
                                ${gameCards.join('')}
                            </div>
                        </div>
                    `;
                }
            }

            // 「添加游戏」按钮：只在通关时间模式（单组）下放在年份底部；分组模式放到最后一个子组后面
            if (innerGroups.length > 1) {
                html += `
                    <div class="games-grid games-grid-addonly">
                        <div class="add-game-card" onclick="gameTracker.openModal()" role="button" tabindex="0" aria-label="添加新游戏" title="添加新游戏">
                            <div class="add-game-content">
                                <i class="fas fa-plus" aria-hidden="true"></i>
                                <span>添加游戏</span>
                            </div>
                        </div>
                    </div>
                `;
            }

            html += `</div>`;
        }

        // 渲染没有通关日期的游戏
        if (gamesWithoutDate.length > 0) {
            const gameCards = await Promise.all(gamesWithoutDate.map(game => this.createGameCard(game)));

            html += `
                <div class="year-section">
                    <div class="year-title">
                        <i class="fas fa-clock"></i>
                        <span>未通关游戏</span>
                        <span class="game-count">${gamesWithoutDate.length}个</span>
                    </div>
                    <div class="games-grid">
                        ${gameCards.join('')}
                        <div class="add-game-card" onclick="gameTracker.openModal()" role="button" tabindex="0" aria-label="添加新游戏" title="添加新游戏">
                            <div class="add-game-content">
                                <i class="fas fa-plus" aria-hidden="true"></i>
                                <span>添加游戏</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        gamesList.innerHTML = html;

        // 渲染每年每月通关数量柱状图
        try {
            for (const year of sortedYears) {
                const canvas = document.getElementById(`monthlyChart-${year}`);
                const container = canvas ? canvas.parentElement : null;
                if (!canvas || !container) continue;
                if (this.monthlyCharts[year]) {
                    try { this.monthlyCharts[year].destroy(); } catch (e) {}
                    this.monthlyCharts[year] = null;
                }
                if (this.chartsCollapsed) {
                    container.style.display = 'none';
                } else {
                    container.style.display = '';
                    this.monthlyCharts[year] = this.createMonthlyChart(canvas, gamesByYear[year], year);
                }
            }
        } catch (e) {
            console.error('渲染柱状图失败:', e);
        }
    }

    toggleCharts() {
        this.chartsCollapsed = !this.chartsCollapsed;
        localStorage.setItem('chartsCollapsed', JSON.stringify(this.chartsCollapsed));
        this.updateToggleChartsButton();
        // 重新渲染以应用显示/隐藏
        this.renderGames();
    }

    updateToggleChartsButton() {
        const btn = document.getElementById('toggleChartsBtn');
        if (!btn) return;
        if (this.chartsCollapsed) {
            btn.innerHTML = '<i class="fas fa-chart-column" aria-hidden="true"></i> 展开柱状图';
            btn.setAttribute('aria-label', '展开柱状图');
            btn.setAttribute('title', '展开柱状图');
        } else {
            btn.innerHTML = '<i class="fas fa-chart-column" aria-hidden="true"></i> 收起柱状图';
            btn.setAttribute('aria-label', '收起柱状图');
            btn.setAttribute('title', '收起柱状图');
        }
    }

    createMonthlyChart(canvasEl, yearGames, year) {
        const labels = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
        const ctx = canvasEl.getContext('2d');
        const gridColor = 'rgba(0,0,0,0.05)';
        const tickColor = '#718096';
        const palette = ['#667eea', '#764ba2', '#34d399', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6', '#10b981', '#f472b6', '#fb923c'];
        const monthCounts = new Array(12).fill(0);

        // 为每个游戏生成一个数据集，在其月份位置为1，实现堆叠
        const datasets = [];
        const games = yearGames.filter(g => g && g.completionDate && g.name)
            .sort((a, b) => new Date(a.completionDate) - new Date(b.completionDate));
        for (let i = 0; i < games.length; i++) {
            const game = games[i];
            const month = new Date(game.completionDate).getMonth();
            if (month < 0 || month > 11) continue;
            const data = new Array(12).fill(null);
            data[month] = 1;
            monthCounts[month]++;
            const platformClass = this.getPlatformClass(game.platform);
            const platform = this.platforms.find(p => p.id === platformClass);
            const color = platform && platform.color ? platform.color : palette[i % palette.length];
            datasets.push({
                label: String(game.name),
                data,
                // 由自定义插件绘制填充与描边，这里设为透明避免默认方角绘制
                backgroundColor: 'rgba(0,0,0,0)',
                borderColor: '#ffffff',
                borderWidth: 0,
                stack: 'stack1',
                // 记录实际颜色供插件使用
                cellColor: color,
                // 记录平台图标水印所需的图标类型与背景色
                platformIconKey: resolvePlatformIconKey(game.platform, platformClass),
                platformColor: color,
                maxBarThickness: 200,
                barThickness: 'flex',
                barPercentage: 1,
                categoryPercentage: 0.9,
                completionDate: game.completionDate
            });
        }

        // 固定单格高度，动态计算画布高度
        const maxCount = Math.max(0, ...monthCounts);
        const cellHeight =64; // 每个游戏格子的像素高度
        const verticalPadding = 24; // 上下绘图区内边距之和
        const xAxisReserve = 36; // 预留给 X 轴刻度/标签
        const chartHeight = Math.max(120, maxCount * cellHeight + verticalPadding + xAxisReserve);
        // 设置容器与画布高度，保证响应式不覆盖实际显示高度
        const container = canvasEl.parentElement;
        if (container && container.classList && container.classList.contains('year-chart')) {
            container.style.height = chartHeight + 'px';
        }
        canvasEl.style.height = chartHeight + 'px';
        // 同步绘图缓冲区高度以获得清晰渲染
        canvasEl.height = chartHeight;

        const roundedCellPlugin = {
            id: 'roundedCellPlugin',
            beforeDatasetsDraw(chart) {
                const { ctx } = chart;
                ctx.save();
                chart.data.datasets.forEach((ds, dsi) => {
                    const meta = chart.getDatasetMeta(dsi);
                    const fillColor = ds.cellColor || ds.backgroundColor || '#667eea';
                    const strokeColor = ds.borderColor || '#ffffff';
                    meta.data.forEach((rect, idx) => {
                        const val = ds.data[idx];
                        if (!val) return;
                        const left = rect.x - rect.width / 2;
                        const right = rect.x + rect.width / 2;
                        const top = Math.min(rect.y, rect.base);
                        const bottom = Math.max(rect.y, rect.base);
                        const width = Math.max(0, right - left);
                        const height = Math.max(0, bottom - top);
                        const r = Math.min(12, width / 2, height / 2);
                        // 绘制圆角矩形
                        ctx.beginPath();
                        ctx.moveTo(left + r, top);
                        ctx.lineTo(right - r, top);
                        ctx.quadraticCurveTo(right, top, right, top + r);
                        ctx.lineTo(right, bottom - r);
                        ctx.quadraticCurveTo(right, bottom, right - r, bottom);
                        ctx.lineTo(left + r, bottom);
                        ctx.quadraticCurveTo(left, bottom, left, bottom - r);
                        ctx.lineTo(left, top + r);
                        ctx.quadraticCurveTo(left, top, left + r, top);
                        ctx.closePath();
                        ctx.fillStyle = fillColor;
                        ctx.fill();
                        ctx.lineWidth = 2;
                        ctx.strokeStyle = strokeColor;
                        ctx.stroke();
                    });
                });
                ctx.restore();
            }
        };

        // 平台图标水印：在每个色块背景里铺一层浅色平台 logo，游戏名文字压在其上
        const platformWatermarkPlugin = {
            id: 'platformWatermarkPlugin',
            afterDatasetsDraw(chart) {
                const { ctx } = chart;
                ctx.save();
                chart.data.datasets.forEach((ds, dsi) => {
                    const iconKey = ds.platformIconKey;
                    const icon = PLATFORM_ICON_WATERMARKS[iconKey];
                    const path = getPlatformIconPath(iconKey);
                    if (!icon || !path) return;
                    const meta = chart.getDatasetMeta(dsi);
                    const [iconW, iconH] = icon.viewBox;
                    const ink = resolveWatermarkInk(ds.platformColor || ds.cellColor);
                    meta.data.forEach((rect, idx) => {
                        if (!ds.data[idx]) return;
                        const left = rect.x - rect.width / 2;
                        const right = rect.x + rect.width / 2;
                        const top = Math.min(rect.y, rect.base);
                        const bottom = Math.max(rect.y, rect.base);
                        const cellW = right - left;
                        const cellH = bottom - top;
                        if (cellW < 12 || cellH < 12) return;
                        const radius = Math.min(12, cellW / 2, cellH / 2);
                        // 图标放大后顺时针旋转 15 度，并整体向右偏移一点
                        const scale = (Math.min(cellW, cellH) * 2.25) / Math.max(iconW, iconH);
                        const centerX = left + cellW / 2;
                        const centerY = top + cellH / 2;
                        const shiftX = cellW * 0.08;
                        ctx.save();
                        // 裁剪到圆角色块内，避免图标溢出到相邻色块
                        ctx.beginPath();
                        ctx.moveTo(left + radius, top);
                        ctx.lineTo(right - radius, top);
                        ctx.quadraticCurveTo(right, top, right, top + radius);
                        ctx.lineTo(right, bottom - radius);
                        ctx.quadraticCurveTo(right, bottom, right - radius, bottom);
                        ctx.lineTo(left + radius, bottom);
                        ctx.quadraticCurveTo(left, bottom, left, bottom - radius);
                        ctx.lineTo(left, top + radius);
                        ctx.quadraticCurveTo(left, top, left + radius, top);
                        ctx.closePath();
                        ctx.clip();
                        ctx.globalAlpha = ink.alpha;
                        ctx.fillStyle = ink.color;
                        ctx.translate(centerX + shiftX, centerY);
                        ctx.rotate(Math.PI / 12);
                        ctx.scale(scale, scale);
                        ctx.translate(-iconW / 2, -iconH / 2);
                        ctx.fill(path);
                        ctx.restore();
                    });
                });
                ctx.restore();
            }
        };

        const segmentLabelPlugin = {
            id: 'segmentLabelPlugin',
            afterDatasetsDraw(chart) {
                const { ctx } = chart;
                const font = '12px Segoe UI, Tahoma, Geneva, Verdana, sans-serif';
                const lineHeight = 14; // px
                const padding = 3; // 内边距
                ctx.save();
                ctx.font = font;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = 'rgba(0,0,0,0.35)';
                ctx.shadowBlur = 2;
                ctx.shadowOffsetY = 1;

                const wrapToLines = (text, maxWidth, maxLines) => {
                    const measure = (s) => ctx.measureText(s).width;
                    if (maxWidth <= 2) return [];
                    const lines = [];
                    let current = '';
                    for (const ch of String(text)) {
                        const next = current + ch;
                        if (measure(next) <= maxWidth) {
                            current = next;
                        } else {
                            if (current.length > 0) lines.push(current);
                            current = ch;
                            if (lines.length >= maxLines) break;
                        }
                    }
                    if (lines.length < maxLines && current.length > 0) lines.push(current);
                    // 截断超出行数
                    if (lines.length > maxLines) lines.length = maxLines;
                    // 若仍有剩余需要标记省略号
                    const originalWidth = measure(text);
                    const displayedWidth = lines.reduce((w, line) => w + measure(line), 0);
                    if (lines.length > 0 && (lines.length === maxLines || displayedWidth < originalWidth)) {
                        const ellipsis = '…';
                        let last = lines[lines.length - 1];
                        while (last.length > 0 && measure(last + ellipsis) > maxWidth) {
                            last = last.slice(0, -1);
                        }
                        if (last.length === 0 && measure(ellipsis) <= maxWidth) {
                            lines[lines.length - 1] = ellipsis;
                        } else if (last.length > 0) {
                            lines[lines.length - 1] = last + ellipsis;
                        }
                    }
                    return lines;
                };

                chart.data.datasets.forEach((ds, dsi) => {
                    const meta = chart.getDatasetMeta(dsi);
                    meta.data.forEach((rect, idx) => {
                        const val = ds.data[idx];
                        if (!val) return;
                        const left = rect.x - rect.width / 2;
                        const right = rect.x + rect.width / 2;
                        const top = Math.min(rect.y, rect.base);
                        const bottom = Math.max(rect.y, rect.base);
                        const maxTextWidth = Math.max(0, rect.width - padding * 2);
                        const availableHeight = Math.max(0, (bottom - top) - padding * 2);
                        const maxLines = Math.floor(availableHeight / lineHeight);
                        if (maxLines <= 0 || maxTextWidth <= 2) return;

                        const lines = wrapToLines(String(ds.label || ''), maxTextWidth, Math.max(1, maxLines));
                        if (lines.length === 0) return;

                        const totalHeight = (lines.length - 1) * lineHeight;
                        const centerY = (top + bottom) / 2;
                        const startY = centerY - totalHeight / 2;
                        const centerX = (left + right) / 2;
                        for (let i = 0; i < lines.length; i++) {
                            ctx.fillText(lines[i], centerX, startY + i * lineHeight);
                        }
                    });
                });
                ctx.restore();
            }
        };

        return new Chart(ctx, {
            type: 'bar',
            data: { labels, datasets },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                layout: { padding: { top: 8, right: 8, left: 8, bottom: 0 } },
                interaction: { mode: 'nearest', intersect: true },
                scales: {
                    x: {
                        stacked: true,
                        grid: { display: false },
                        ticks: { color: tickColor }
                    },
                    y: {
                        stacked: true,
                        beginAtZero: true,
                        suggestedMin: 0,
                        suggestedMax: Math.max(1, maxCount),
                        grace: 0,
                        grid: { color: gridColor },
                        ticks: { precision: 0, stepSize: 1, color: tickColor }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        displayColors: true,
                        callbacks: {
                            title: (items) => {
                                const ds = items && items[0] ? items[0].dataset : null;
                                const d = ds && ds.completionDate ? new Date(ds.completionDate) : null;
                                if (!d) return items && items[0] ? items[0].label : '';
                                return d.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
                            },
                            label: (ctx) => String(ctx.dataset?.label || ''),
                            labelColor: (ctx) => ({
                                borderColor: '#ffffff',
                                backgroundColor: ctx.dataset && ctx.dataset.cellColor ? ctx.dataset.cellColor : '#667eea'
                            })
                        }
                    }
                }
            },
            plugins: [roundedCellPlugin, platformWatermarkPlugin, segmentLabelPlugin]
        });
    }

    async createGameCard(game) {
        // 获取平台颜色
        const platformClass = this.getPlatformClass(game.platform);
        const platform = this.platforms.find(p => p.id === platformClass);
        // 背景使用平台色，边框使用黑色
        const borderColor = '#1a1a1a';
        const bgColor = platform ? platform.color : '#4a5568';

        // 生成星级评分显示（只显示实心，没评分不显示）
        const specialRule = matchSpecialCardRule(game.name);
        const renderRating = () => {
            // 特殊游戏：固定显示指定 emoji（与评分无关）
            if (specialRule && specialRule.emoji) {
                return `<span class="card-rating">${specialRule.emoji}</span>`;
            }
            if (!game.rating) return '<span class="card-rating">&nbsp;</span>';
            // 特殊游戏：用 emoji 替代爱心，数量与评分一致
            if (specialRule && specialRule.emojis && specialRule.emojis.length) {
                const list = specialRule.emojis;
                const rating = Math.max(0, parseInt(game.rating, 10) || 0);
                const units = Array.from({ length: rating }, (_, i) => list[i % list.length]);
                const icons = units.join('');
                const extraClass = specialRule.ratingClass ? ` ${specialRule.ratingClass}` : '';
                // 图标总字符数交给 CSS，按评分栏实际宽度自适应缩放，避免溢出换行
                const glyphs = units.reduce((n, u) => n + [...u].length, 0);
                return `<span class="card-rating card-rating-emoji${extraClass}" style="--glyphs:${glyphs}">${icons}</span>`;
            }
            const stars = '❤'.repeat(game.rating);
            // 特殊游戏：附加自定义样式类（如改爱心颜色）
            const extraClass = specialRule && specialRule.ratingClass ? ` ${specialRule.ratingClass}` : '';
            return `<span class="card-rating${extraClass}">${stars}</span>`;
        };

        // 获取封面图片 - 用于背景和主图
        let coverHtml = '';
        let coverBgStyle = '';
        let coverData = null;
        const editKey = game.id || 'new';

        // 1. 优先使用内存中的 objectURL（新增上传的图片）
        if (this._objectUrlMap && this._objectUrlMap[editKey]) {
            coverData = this._objectUrlMap[editKey];
        } else if (this.originalImages && this.originalImages[editKey]) {
            coverData = URL.createObjectURL(this.originalImages[editKey]);
        }
        // 2. 旧的 cover 字段（dataURL，直接可用）
        else if (game.cover) {
            coverData = game.cover;
        }
        // 3. imageId - 异步获取数据库图片
        else if (game.imageId) {
            // 先设置占位符
            coverHtml = `<div class="card-cover-loading" data-image-id="${game.imageId}" style="width:100%;height:100%;background:rgba(0,0,0,0.2);display:flex;align-items:center;justify-content:center;border-radius:4px;"><span style="color:rgba(255,255,255,0.5);">加载中...</span></div>`;
            // 异步获取图片并设置背景
            (async () => {
                try {
                    const imageData = await this.getImage(game.imageId);
                    if (imageData) {
                        const card = document.querySelector(`.game-card[data-game-id="${game.id}"]`);
                        const cardMiddle = card ? card.querySelector('.card-middle') : null;
                        if (cardMiddle) {
                            // 只替换占位 div，保留 achievement-overlay 等其它子节点
                            const placeholder = cardMiddle.querySelector('.card-cover-loading');
                            const img = document.createElement('img');
                            img.src = imageData;
                            img.alt = '封面';
                            img.style.cssText = 'width: 100%; height: 100%; object-fit: cover; border-radius: 4px;';
                            if (placeholder) {
                                placeholder.replaceWith(img);
                            } else {
                                cardMiddle.insertBefore(img, cardMiddle.firstChild);
                            }
                        }
                        if (card) {
                            // 添加背景类和设置背景图片（通过CSS变量设置伪元素背景）
                            card.classList.add('has-background');
                            card.style.setProperty('--bg-image', `url('${imageData}')`);
                        }
                    }
                } catch (e) {
                    console.warn('获取封面图片失败:', e);
                }
            })();
        }

        // 判断是否有背景图片
        const hasBgClass = coverData ? 'has-background' : '';

        // 如果有封面数据，设置背景样式（通过CSS变量设置伪元素背景）
        if (coverData) {
            coverHtml = `<img src="${coverData}" alt="封面" style="width: 100%; height: 100%; object-fit: cover; border-radius: 4px;">`;
        }

        // 简化的纵向卡牌 - 分成上中下三部分
        const fullAchClass = game.fullAchievements ? 'full-achievement' : '';
        return `
            <div class="game-card ${hasBgClass} ${fullAchClass}"
                 data-game-id="${game.id}"
                 onclick="gameTracker.handleCardClick(event, ${game.id})"
                 style="--bg-image: url('${coverData || ''}'); border-color: ${borderColor}; background: ${bgColor};">
                ${game.fullAchievements ? '<div class="holo-overlay" aria-hidden="true"></div>' : ''}
                <div class="card-top">
                    <span class="card-title">${this.escapeHtml(game.name)}</span>
                    ${game.originalName ? `<span class="card-original-title">${this.escapeHtml(game.originalName)}</span>` : ''}
                </div>
                <div class="card-rating-bar">
                    ${renderRating()}
                </div>
                <div class="card-middle">
                    ${coverHtml}
                    ${game.fullAchievements ? `<div class="achievement-overlay" aria-hidden="true"><i class="fas fa-trophy"></i></div>` : ''}
                </div>
                <div class="card-bottom">
                    <div class="card-info-line card-platform-line">[${this.escapeHtml(game.platform || '')}]</div>
                    ${game.comment ? `<div class="card-info-line card-comment-line">${this.escapeHtml(game.comment)}</div>` : ''}
                    ${game.completionDate ? `<div class="card-info-line card-date-line">通关时间：${(() => { const d = new Date(game.completionDate); return `${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}`; })()}</div>` : ''}
                </div>
            </div>
        `;
    }

    handleCardClick(event, gameId) {
        // 打开编辑模态框
        this.openModal(gameId);
    }

    async editExistingCover(event, gameId) {
        event.preventDefault();
        event.stopPropagation();
        
        const game = this.games.find(g => g.id === gameId);
        if (!game) return;

        let imageData = null;
        if (game.imageId) {
            imageData = await this.getImage(game.imageId);
        }
        if (!imageData && game.cover) {
            imageData = game.cover;
        }
        
        if (imageData) {
            // 如果表单中的 previewImage 保存了原始源，在打开编辑器时优先使用
            const previewImage = document.getElementById('previewImage');
            const orig = previewImage ? previewImage.dataset.original : null;
            if (orig) {
                // 传入 dataURL/string 原始源
                this.openImageEditor(imageData, orig);
            } else {
                // 传入当前 imageData（回退）
                this.openImageEditor(imageData);
            }
        }
    }

    showNotification(message, type = 'info') {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 1000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            ${type === 'success' ? 'background: #48bb78;' : type === 'info' ? 'background: #4299e1;' : 'background: #e53e3e;'}
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // 显示通知
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // 自动隐藏
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // Bangumi 搜索功能
    async searchBangumi() {
        const keyword = document.getElementById('gameName').value.trim();
        const searchResults = document.getElementById('bangumiSearchResults');
        const searchBtn = document.getElementById('searchBangumiBtn');

        if (!keyword) {
            this.showNotification('请输入游戏名称', 'info');
            return;
        }

        // 显示加载状态
        searchBtn.disabled = true;
        searchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        searchResults.innerHTML = '<div class="bangumi-search-loading">搜索中...</div>';
        searchResults.classList.add('show');

        // 尝试搜索，如果服务器未运行则等待并重试
        let data = null;
        let searchSuccessful = false;
        
        for (let attempt = 0; attempt < 2; attempt++) {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 15000);

                const response = await fetch('http://localhost:3000/api/search', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        keyword: keyword,
                        sort: 'rank',
                        filter: {
                            type: [4] // 游戏类型
                        }
                    }),
                    signal: controller.signal
                });

                clearTimeout(timeoutId);

                if (!response.ok) {
                    throw new Error(`API 请求失败: ${response.status}`);
                }

                data = await response.json();
                console.log('Bangumi API 响应:', data); // 调试用
                searchSuccessful = true;
                break;

            } catch (error) {
                console.error('搜索请求失败:', error.message);
                
                // 如果是第一次尝试且服务器未运行，等待服务器启动后重试
                if (attempt === 0 && (error.message.includes('Failed to fetch') || error.message.includes('NetworkError') || error.name === 'TypeError')) {
                    console.log('服务器未运行，尝试启动...');
                    this.showNotification('正在启动服务器，请稍候...', 'info');
                    
                    // 等待服务器启动
                    await new Promise(resolve => setTimeout(resolve, 1500));
                    continue;
                }
                
                // 第二次尝试失败，显示错误
                throw error;
            }
        }

        if (!searchSuccessful || !data) {
            searchResults.innerHTML = '<div class="bangumi-search-error">搜索失败，请检查网络连接后重试</div>';
            searchBtn.disabled = false;
            searchBtn.innerHTML = '<i class="fas fa-search" aria-hidden="true"></i>';
            return;
        }

        // 清空之前的结果
        searchResults.innerHTML = '';

        // 检查 API 返回的数据结构
        let items = [];
        if (Array.isArray(data)) {
            items = data;
        } else if (data.data && Array.isArray(data.data)) {
            items = data.data;
        } else if (data.list && Array.isArray(data.list)) {
            items = data.list;
        } else {
            console.log('未知的响应格式:', data);
        }

        if (items.length === 0) {
            searchResults.innerHTML = '<div class="bangumi-search-empty">未找到相关游戏</div>';
            return;
        }

        // 渲染搜索结果
        items.forEach(subject => {
            const item = document.createElement('div');
            item.className = 'bangumi-search-item';

            // 获取封面图片
            const coverImage = subject.images?.common || subject.images?.large || '';
            const name = subject.name_cn || subject.name || '未知游戏';
            const nameCn = subject.name_cn && subject.name ? subject.name : '';

            item.innerHTML = `
                ${coverImage ? `<img src="${coverImage}" alt="${name}" onerror="this.style.display='none'">` : '<div style="width:50px;height:70px;background:#e2e8f0;border-radius:4px;"></div>'}
                <div class="bangumi-search-item-info">
                    <div class="bangumi-search-item-name">${this.escapeHtml(name)}</div>
                    ${nameCn ? `<div class="bangumi-search-item-name-cn">${this.escapeHtml(nameCn)}</div>` : ''}
                </div>
            `;

            // 点击选择结果
            item.addEventListener('click', () => {
                this.selectBangumiResult(subject);
            });

            searchResults.appendChild(item);
        });

        // 恢复按钮状态
        searchBtn.disabled = false;
        searchBtn.innerHTML = '<i class="fas fa-search" aria-hidden="true"></i>';
    }

    selectBangumiResult(subject) {
        // 填充游戏名称（优先使用中文名）
        const name = subject.name_cn || subject.name || '';
        document.getElementById('gameName').value = name;

        // 填充外文名（如果有中文名且有外文名）
        if (subject.name_cn && subject.name) {
            document.getElementById('gameOriginalName').value = subject.name;
        }

        // 下载并设置封面图片
        const coverImage = subject.images?.common || subject.images?.large || subject.images?.small || '';
        
        if (coverImage) {
            this.downloadAndSetCover(coverImage);
        }

        // 隐藏搜索结果
        document.getElementById('bangumiSearchResults').classList.remove('show');

        this.showNotification('已自动填充游戏信息', 'success');
    }

    async downloadAndSetCover(imageUrl) {
        try {
            // 使用 fetch 获取图片并转换为 dataURL
            const response = await fetch(imageUrl);
            if (!response.ok) {
                throw new Error('图片下载失败');
            }
            const blob = await response.blob();
            
            // 转换为 dataURL
            const reader = new FileReader();
            reader.onload = (e) => {
                const coverData = e.target.result;
                
                // 显示预览
                const coverPreview = document.getElementById('coverPreview');
                const previewImage = document.getElementById('previewImage');
                const fileUploadLabel = document.querySelector('.file-upload-label');
                
                previewImage.src = coverData;
                previewImage.dataset.original = coverData; // 保存原始图用于后续裁剪
                coverPreview.style.display = 'block';
                fileUploadLabel.style.display = 'none';
                
                // 设置为已选择文件状态（创建一个虚拟的 File 对象）
                const file = new File([blob], 'cover.jpg', { type: 'image/jpeg' });
                const dataTransfer = new DataTransfer();
                dataTransfer.items.add(file);
                document.getElementById('gameCover').files = dataTransfer.files;
                
                this.coverRemoved = false;
            };
            reader.readAsDataURL(blob);
        } catch (error) {
            console.error('设置封面失败:', error);
            this.showNotification('设置封面失败', 'error');
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }



    openSettingsModal() {
        document.getElementById('settingsModal').classList.add('show');
        document.body.style.overflow = 'hidden';
        this.renderPlatformList();
        this.loadProxyConfig();
    }

    async loadProxyConfig() {
        try {
            const r = await fetch('http://localhost:3000/api/proxy/config');
            if (!r.ok) return;
            const data = await r.json();
            document.getElementById('proxyEnabled').checked = !!data.enabled;
            document.getElementById('proxyHost').value = data.host || '';
            document.getElementById('proxyPort').value = data.port || '';
        } catch (e) {
            console.warn('加载代理配置失败：', e);
        }
    }

    async saveProxyConfig() {
        const enabled = document.getElementById('proxyEnabled').checked;
        const host = document.getElementById('proxyHost').value.trim();
        const port = document.getElementById('proxyPort').value.trim();
        if (enabled && (!host || !port)) {
            this.showNotification('启用代理时必须填写地址和端口', 'error');
            return;
        }
        try {
            const r = await fetch('http://localhost:3000/api/proxy/config', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ enabled, host, port })
            });
            const data = await r.json();
            if (!r.ok) {
                this.showNotification('保存失败：' + (data.error || r.status), 'error');
                return;
            }
            this.showNotification(enabled ? `已启用代理 ${host}:${port}` : '代理已关闭', 'success');
        } catch (e) {
            this.showNotification('保存代理配置失败：' + e.message, 'error');
        }
    }

    async testProxyConfig() {
        const resultEl = document.getElementById('proxyTestResult');
        resultEl.textContent = '测试中...';
        resultEl.style.color = '#4a5568';
        try {
            const r = await fetch('http://localhost:3000/api/proxy/test', { method: 'POST' });
            const data = await r.json();
            const lines = [];
            if (data.direct) {
                lines.push(`直连：${data.direct.ok ? `成功 (HTTP ${data.direct.status})` : '失败：' + (data.direct.error || 'HTTP ' + data.direct.status)}`);
            }
            if (data.proxy) {
                lines.push(`代理：${data.proxy.ok ? `成功 (HTTP ${data.proxy.status})` : '失败：' + (data.proxy.error || 'HTTP ' + data.proxy.status)}`);
            } else {
                lines.push('代理：未启用');
            }
            resultEl.innerHTML = lines.join('<br>');
            const allOk = (!data.proxy || data.proxy.ok);
            resultEl.style.color = allOk ? '#48bb78' : '#e53e3e';
        } catch (e) {
            resultEl.textContent = '测试失败：' + e.message;
            resultEl.style.color = '#e53e3e';
        }
    }

    closeSettingsModal() {
        document.getElementById('settingsModal').classList.remove('show');
        document.body.style.overflow = 'auto';
    }

    renderPlatformList() {
        const platformList = document.getElementById('platformList');
        platformList.innerHTML = this.platforms.map(platform => this.createPlatformItem(platform)).join('');
        this.initDragAndDrop();
    }

    initDragAndDrop() {
        const platformList = document.getElementById('platformList');
        let draggedItem = null;
        
        // 为每个平台项添加拖放事件
        const addDragEvents = (item) => {
            item.setAttribute('draggable', 'true');
            
            item.addEventListener('dragstart', () => {
                draggedItem = item;
                setTimeout(() => item.classList.add('dragging'), 0);
            });
            
            item.addEventListener('dragend', () => {
                draggedItem = null;
                item.classList.remove('dragging');
            });
            
            item.addEventListener('dragover', (e) => {
                e.preventDefault();
                if (!draggedItem || item === draggedItem) return;
                
                const rect = item.getBoundingClientRect();
                const midY = rect.top + rect.height / 2;
                
                if (e.clientY < midY) {
                    if (item.previousElementSibling !== draggedItem) {
                        platformList.insertBefore(draggedItem, item);
                    }
                } else {
                    if (item.nextElementSibling !== draggedItem) {
                        platformList.insertBefore(draggedItem, item.nextElementSibling);
                    }
                }
            });
        };
        
        // 初始化现有平台项的拖放事件
        platformList.querySelectorAll('.platform-item').forEach(addDragEvents);
        
        // 监听平台列表的拖放事件
        platformList.addEventListener('dragover', (e) => {
            e.preventDefault();
            const draggingItem = document.querySelector('.dragging');
            if (!draggingItem) return;
            
            // 如果拖到了列表的末尾
            const afterElement = this.getDragAfterElement(platformList, e.clientY);
            if (!afterElement) {
                platformList.appendChild(draggingItem);
            }
        });
        
        platformList.addEventListener('drop', async (e) => {
            e.preventDefault();
            const draggingItem = document.querySelector('.dragging');
            if (!draggingItem) return;
            
            try {
                await this.updatePlatformOrder();

            } catch (error) {
                console.error('更新平台顺序失败:', error);
                this.showNotification('更新平台顺序失败', 'error');
            }
        });
    }

    getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.platform-item:not(.dragging)')];
        
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    async updatePlatformOrder() {
        try {
            const platformItems = document.querySelectorAll('.platform-item');
            const newOrder = [];
            const seenIds = new Set(); // 用于检查重复ID
            let order = 0; // 用于记录顺序
            
            platformItems.forEach(item => {
                const platformId = item.dataset.platformId;
                if (!platformId) {
                    console.warn('找到没有ID的平台项');
                    return;
                }
                
                if (seenIds.has(platformId)) {
                    console.warn(`发现重复的平台ID: ${platformId}`);
                    return;
                }
                
                const platform = this.platforms.find(p => p.id === platformId);
                if (platform) {
                    // 创建平台对象的副本，并添加order属性
                    newOrder.push({
                        ...platform,
                        order: order++
                    });
                    seenIds.add(platformId);
                } else {
                    console.warn(`找不到ID为 ${platformId} 的平台`);
                }
            });
            
            // 确保所有平台都被包含
            if (newOrder.length !== this.platforms.length) {
                console.warn(`平台数量不匹配: 新=${newOrder.length}, 原=${this.platforms.length}`);
                throw new Error('平台数量不匹配');
            }
            

            
            this.platforms = newOrder;
            await this.savePlatforms();
            this.updatePlatformOptions();
            await this.renderGames();
            
            this.showNotification('平台顺序已更新！', 'success');
        } catch (error) {
            console.error('更新平台顺序失败:', error);
            this.showNotification('更新平台顺序失败', 'error');
            
            // 重新加载数据以恢复状态
            await this.loadData();
            this.renderPlatformList();
            this.updatePlatformOptions();
            await this.renderGames();
        }
    }

    createPlatformItem(platform) {
        return `
            <div class="platform-item" data-platform-id="${platform.id}">
                <div class="platform-icon" style="background: ${platform.color}">
                    <i class="fas fa-gamepad"></i>
                </div>
                <div class="platform-info">
                    <div class="platform-name">${this.escapeHtml(platform.name)}</div>
                    <div class="platform-color">${platform.color}</div>
                </div>
                <div class="platform-actions">
                    <button class="btn btn-secondary btn-sm" onclick="gameTracker.editPlatform('${platform.id}')" aria-label="编辑平台" title="编辑平台">
                        <i class="fas fa-edit" aria-hidden="true"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="gameTracker.deletePlatform('${platform.id}')" aria-label="删除平台" title="删除平台">
                        <i class="fas fa-trash" aria-hidden="true"></i>
                    </button>
                </div>
            </div>
        `;
    }

    editPlatform(platformId) {
        const platform = this.platforms.find(p => p.id === platformId);
        if (!platform) return;

        const platformItem = document.querySelector(`[data-platform-id="${platformId}"]`);
        platformItem.classList.add('editing');
        platformItem.setAttribute('draggable', 'false');
        
        platformItem.innerHTML = `
            <div class="platform-icon" style="background: ${platform.color}">
                <i class="fas fa-gamepad"></i>
            </div>
            <form class="platform-form" onsubmit="gameTracker.savePlatform('${platformId}', event)">
                <div class="form-group">
                    <label>平台名称</label>
                    <input type="text" value="${this.escapeHtml(platform.name)}" required>
                </div>
                <div class="form-group">
                    <label>颜色</label>
                    <input type="color" value="${platform.color}" onchange="this.nextElementSibling.style.background = this.value">
                    <div class="color-preview" style="background: ${platform.color}"></div>
                </div>
                <div class="platform-actions">
                    <button type="submit" class="btn btn-primary btn-sm" aria-label="保存平台" title="保存平台">
                        <i class="fas fa-save" aria-hidden="true"></i>
                    </button>
                    <button type="button" class="btn btn-secondary btn-sm" onclick="gameTracker.cancelEditPlatform('${platformId}')" aria-label="取消编辑" title="取消编辑">
                        <i class="fas fa-times" aria-hidden="true"></i>
                    </button>
                </div>
            </form>
        `;
    }

    savePlatform(platformId, event) {
        event.preventDefault();
        const form = event.target;
        const name = form.querySelector('input[type="text"]').value.trim();
        const color = form.querySelector('input[type="color"]').value;

        if (!name) {
            alert('请输入平台名称！');
            return;
        }

        const platformIndex = this.platforms.findIndex(p => p.id === platformId);
        if (platformIndex === -1) return;

        this.platforms[platformIndex] = {
            ...this.platforms[platformIndex],
            name: name,
            color: color
        };

        this.savePlatforms();
        this.renderPlatformList();
        this.updatePlatformOptions();
        this.renderGames();
        this.showNotification('平台设置已保存！', 'success');
    }

    cancelEditPlatform(platformId) {
        this.renderPlatformList();
    }

    deletePlatform(platformId) {
        if (this.platforms.length <= 1) {
            alert('至少需要保留一个平台！');
            return;
        }

        if (confirm('确定要删除这个平台吗？相关的游戏记录将保留。')) {
            this.platforms = this.platforms.filter(p => p.id !== platformId);
            this.savePlatforms();
            this.renderPlatformList();
            this.updatePlatformOptions();
            this.renderGames();
            this.showNotification('平台已删除！', 'success');
        }
    }

    addNewPlatform() {
        const newId = 'platform_' + Date.now();
        const newPlatform = {
            id: newId,
            name: '新平台',
            color: '#667eea',

        };

        this.platforms.push(newPlatform);
        this.savePlatforms();
        this.renderPlatformList();
        this.updatePlatformOptions();
        this.editPlatform(newId);
    }

    async savePlatforms() {
        try {

            
            // 创建新的事务
            const transaction = this.db.transaction(['platforms'], 'readwrite');
            const store = transaction.objectStore('platforms');
            
            // 清空现有数据
            const clearRequest = store.clear();
            await new Promise((resolve, reject) => {
                clearRequest.onsuccess = () => {
                    resolve();
                };
                clearRequest.onerror = () => {
                    console.error('清空平台数据失败:', clearRequest.error);
                    reject(clearRequest.error);
                };
            });
            
            // 保存所有平台数据
            for (let i = 0; i < this.platforms.length; i++) {
                const platform = this.platforms[i];
                const platformToSave = {
                    ...platform,
                    order: i // 确保order属性正确
                };
                
                const putRequest = store.put(platformToSave);
                await new Promise((resolve, reject) => {
                    putRequest.onsuccess = () => {
                        resolve();
                    };
                    putRequest.onerror = () => {
                        console.error(`保存平台 ${platform.name} 失败:`, putRequest.error);
                        reject(putRequest.error);
                    };
                });
            }
            
            // 等待事务完成
            await new Promise((resolve, reject) => {
                transaction.oncomplete = () => {
                    resolve();
                };
                transaction.onerror = () => {
                    console.error('平台数据保存事务失败:', transaction.error);
                    reject(transaction.error);
                };
                transaction.onabort = () => {
                    console.error('平台数据保存事务被中止');
                    reject(new Error('Transaction aborted'));
                };
            });
            

            
        } catch (error) {
            console.error('保存平台数据失败:', error);
            this.showNotification('保存平台数据失败', 'error');
            throw error;
        }
    }

    updatePlatformOptions() {
        const platformSelect = document.getElementById('gamePlatform');
        const currentValue = platformSelect.value;
        
        platformSelect.innerHTML = '<option value="">选择平台</option>' + 
            this.platforms.map(platform => 
                `<option value="${this.escapeHtml(platform.name)}" ${platform.name === currentValue ? 'selected' : ''}>${this.escapeHtml(platform.name)}</option>`
            ).join('');
    }

    initSortControls() {
        document.getElementById('sortBy').value = this.sortBy;
        document.getElementById('sortOrder').value = this.sortOrder;
    }

    updateSort() {
        this.sortBy = document.getElementById('sortBy').value;
        this.sortOrder = document.getElementById('sortOrder').value;
        
        // 保存排序设置到localStorage
        localStorage.setItem('sortBy', this.sortBy);
        localStorage.setItem('sortOrder', this.sortOrder);
        
        this.renderGames();
        this.showNotification('排序已更新！', 'info');
    }

    sortGames(games) {
        // 按通关时间排序（按 sortOrder 决定升降）
        // 平台/喜爱度模式下按平台名或 rating 分组，组内再按时间排（在 renderGames 处理）
        if (this.sortBy !== 'completionDate') {
            // 非时间排序模式：这里仅做兜底（renderGames 会接管分组逻辑）
            return games.sort((a, b) => {
                const ta = a.completionDate ? new Date(a.completionDate).getTime() : 0;
                const tb = b.completionDate ? new Date(b.completionDate).getTime() : 0;
                return this.sortOrder === 'asc' ? ta - tb : tb - ta;
            });
        }
        return games.sort((a, b) => {
            const ta = a.completionDate ? new Date(a.completionDate).getTime() : 0;
            const tb = b.completionDate ? new Date(b.completionDate).getTime() : 0;
            return this.sortOrder === 'asc' ? ta - tb : tb - ta;
        });
    }

    async exportData() {
        try {
            // 准备游戏数据，包含图片数据
            const gamesWithImages = [];
            for (const game of this.games) {
                const gameData = { ...game };
                
                // 如果有imageId，获取对应的图片数据
                if (game.imageId) {
                    try {
                        const imageData = await this.getImage(game.imageId);
                        if (imageData) {
                            gameData.cover = imageData; // 添加cover字段包含图片数据
                        }
                    } catch (error) {
                        console.error(`获取游戏 ${game.name} 的图片失败:`, error);
                    }
                }
                
                gamesWithImages.push(gameData);
            }
            
            const data = {
                games: gamesWithImages,
                platforms: this.platforms,
                sortBy: this.sortBy,
                sortOrder: this.sortOrder,
                exportDate: new Date().toISOString()
            };
            
            const dataStr = JSON.stringify(data, null, 2);
            const dataBlob = new Blob([dataStr], {type: 'application/json'});
            const url = URL.createObjectURL(dataBlob);
            
            const link = document.createElement('a');
            link.href = url;
            link.download = `game-tracker-data-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            
            this.showNotification('数据导出成功！', 'success');
        } catch (error) {
            console.error('导出数据失败:', error);
            this.showNotification('导出数据失败', 'error');
        }
    }

    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    
                    // 处理游戏数据，转换旧格式的封面
                    if (data.games && Array.isArray(data.games)) {

                        const processedGames = [];
                        
                        for (const game of data.games) {
                            const processedGame = { ...game };
                            
                            // 如果游戏有cover字段（来自新的导出格式或旧格式），转换为新格式
                            if (game.cover && !game.imageId) {
                                try {
                                    const imageId = `game_${game.id}_cover`;
                                    await this.saveImage(imageId, game.cover);
                                    processedGame.imageId = imageId;
                                    delete processedGame.cover; // 删除cover字段，使用imageId

                                } catch (error) {
                                    console.error(`转换游戏 ${game.name} 的封面失败:`, error);
                                    // 如果转换失败，保留原有的cover字段作为备用
                                }
                            }
                            
                            processedGames.push(processedGame);
                        }
                        
                        this.games = processedGames;
                        await this.saveGames();

                    }
                    
                    // 处理平台数据
                    if (data.platforms && Array.isArray(data.platforms)) {
                        // 为旧平台数据添加order属性，并删除icon字段
                        this.platforms = data.platforms.map((platform, index) => {
                            const { icon, ...platformWithoutIcon } = platform;
                            return {
                                ...platformWithoutIcon,
                                order: platform.order !== undefined ? platform.order : index
                            };
                        });
                        await this.savePlatforms();

                    }
                    
                    if (data.sortBy) {
                        this.sortBy = data.sortBy;
                        localStorage.setItem('sortBy', this.sortBy);
                    }
                    
                    if (data.sortOrder) {
                        this.sortOrder = data.sortOrder;
                        localStorage.setItem('sortOrder', this.sortOrder);
                    }
                    
                    this.updatePlatformOptions();
                    await this.renderGames();
                    this.initSortControls();
                    
                                this.showNotification('数据导入成功！', 'success');
        } catch (error) {
            console.error('导入数据失败:', error);
            this.showNotification('导入失败：文件格式不正确', 'error');
        }
    };
    reader.readAsText(file);
};
input.click();
}

    async clearAllData() {
        if (!confirm('确定要清理所有数据吗？\n\n这将删除：\n• 所有游戏记录\n• 所有平台设置\n• 所有图片数据\n\n此操作不可撤销！')) {
            return;
        }
        
        try {
            // 清空游戏数据
            this.games = [];
            await this.saveGames();
            
            // 清空平台数据，恢复默认平台
            this.platforms = this.getDefaultPlatforms();
            await this.savePlatforms();
            
            // 清空图片数据
            const transaction = this.db.transaction('images', 'readwrite');
            const store = transaction.objectStore('images');
            await new Promise((resolve, reject) => {
                const clearRequest = store.clear();
                clearRequest.onsuccess = () => resolve();
                clearRequest.onerror = () => reject(clearRequest.error);
            });
            
            // 重置排序设置
            this.sortBy = 'addedAt';
            this.sortOrder = 'desc';
            localStorage.setItem('sortBy', this.sortBy);
            localStorage.setItem('sortOrder', this.sortOrder);
            
            // 重置标题设置
            this.mainTitle = '今年又肝了多少游戏';
            this.subTitle = '年度通关游戏记录';
            localStorage.setItem('mainTitle', this.mainTitle);
            localStorage.setItem('subTitle', this.subTitle);
            
            // 更新界面
            this.updatePlatformOptions();
            await this.renderGames();
            this.updateTitles();
            this.initSortControls();
            this.closeSettingsModal();
            
            this.showNotification('所有数据已清理完成！', 'success');
        } catch (error) {
            console.error('清理数据失败:', error);
            this.showNotification('清理数据失败', 'error');
        }
    }
}

// 初始化应用
const gameTracker = new GameTracker(); 