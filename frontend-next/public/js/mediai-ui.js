/* ════════════════════════════════════════════════════════════════════
   mediai-ui.js · lớp tương tác cho giao diện MediAI (Clinical Blue)
   ────────────────────────────────────────────────────────────────────
   Nạp SAU app.js. Không đổi API, schema hay logic AI: chỉ
     • bọc switchModule()/showToast()/initBrainCustom3D() để thêm hành vi
       giao diện rồi gọi lại đúng hàm gốc,
     • đọc các giá trị app.js đã ghi vào DOM (trạng thái server, độ tin
       cậy) để vẽ lại cho đẹp, không tự sinh số liệu,
     • nối các nút điều khiển 3D vào OrbitControls sẵn có.
   ════════════════════════════════════════════════════════════════════ */
(function () {
    'use strict';
    if (window.__mediaiUI) return;
    window.__mediaiUI = true;

    var root = document.documentElement;
    var CLINICAL = { eeg: 1, brain: 1, lung: 1, blood: 1, spine: 1, breast: 1 };
    var MODULE_INFO = {
        eeg:    { name: 'Điện não',       img: 'ui/brain-loading.webp' },
        brain:  { name: 'U não MRI',      img: 'ui/brain-loading.webp' },
        lung:   { name: 'U phổi CT',      img: 'ui/lung.webp' },
        blood:  { name: 'Xét nghiệm máu', img: 'ui/blood.webp' },
        spine:  { name: 'Cột sống',       img: 'ui/spine.webp' },
        breast: { name: 'Ung thư vú',     img: 'ui/breast.webp' },
    };
    var now = function () { return performance.now(); };
    var $ = function (id) { return document.getElementById(id); };

    function setTheme(name) {
        root.setAttribute('data-module', name);
        root.setAttribute('data-ui', CLINICAL[name] ? 'clinical' : 'legacy');
    }
    function currentModule() {
        var vis = document.querySelector('.module-container:not(.hidden)');
        return vis ? vis.id.replace('module-', '') : 'eeg';
    }

    /* ── 1. Theo dõi tải thật: fetch GET + GLB ─────────────────────── */
    var pendingFetch = [];   // { t, done }
    var pendingGLB = [];     // { t, url, done }

    if (typeof window.fetch === 'function') {
        var _fetch = window.fetch;
        window.fetch = function (input, init) {
            var method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
            var p = _fetch.apply(this, arguments);
            if (method === 'GET') {
                var rec = { t: now(), done: false };
                pendingFetch.push(rec);
                var end = function () { rec.done = true; };
                p.then(end, end);
            }
            return p;
        };
    }

    function brainStageLoading() {
        var stage = $('brainCustom3DStage');
        if (!stage) return;
        var busy = pendingGLB.some(function (r) { return !r.done && /\/models\/brain/.test(r.url); });
        stage.classList.toggle('is-loading-model', busy);
    }

    if (window.THREE && THREE.GLTFLoader && THREE.GLTFLoader.prototype.load) {
        var _load = THREE.GLTFLoader.prototype.load;
        THREE.GLTFLoader.prototype.load = function (url, onLoad, onProgress, onError) {
            var rec = { t: now(), url: String(url || ''), done: false };
            pendingGLB.push(rec);
            brainStageLoading();
            var fin = function () { rec.done = true; brainStageLoading(); };
            var isBrain = /\/models\/brain/.test(rec.url);
            return _load.call(this, url,
                function () {
                    fin();
                    var r = onLoad ? onLoad.apply(this, arguments) : undefined;
                    if (isBrain) setTimeout(function () { refit(); }, 0);
                    return r;
                },
                onProgress,
                function () { fin(); if (onError) return onError.apply(this, arguments); }
            );
        };
    }

    // mô hình 3D thuộc từng chuyên khoa (GLB của chuyên khoa khác tải nền không chặn màn chờ)
    var MODULE_GLB = { brain: /\/models\/brain/, lung: /lungs?\.glb/, spine: /spine\.glb/ };

    // Chỉ chờ các yêu cầu đã bắt đầu trong khoảng [since, lúc bắt đầu chờ]:
    // app.js có gọi trạng thái định kỳ, các lần gọi mới không được giữ màn chờ.
    function waitFor(list, since, cap, match) {
        return new Promise(function (resolve) {
            var start = now();
            (function poll() {
                var busy = list.some(function (r) { return !r.done && r.t >= since && r.t <= start && (!match || match.test(r.url)); });
                if (!busy || now() - start > cap) return resolve();
                setTimeout(poll, 60);
            })();
        });
    }
    var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    // 2 khung hình để layout mới kịp vẽ; tab nền không chạy rAF nên có hạn chờ
    var frames = function () {
        return Promise.race([
            new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(r); }); }),
            sleep(120),
        ]);
    };

    /* ── 2. LoadingScreen chuyển chuyên khoa ──────────────────────── */
    var loader = $('mxLoader');
    var loaderToken = 0;
    var loaderShownAt = 0;
    var MIN_VISIBLE = 2000; // ms màn chờ hiện tối thiểu, đủ để người dùng kịp nhìn

    function loaderStep(step, state) {
        if (!loader) return;
        var li = loader.querySelector('[data-step="' + step + '"]');
        if (!li) return;
        li.classList.toggle('is-active', state === 'active');
        li.classList.toggle('is-done', state === 'done');
        var done = loader.querySelectorAll('.mx-loader-steps .is-done').length;
        var bar = $('mxLoaderBar');
        if (bar) bar.style.width = Math.round(done / 3 * 100) + '%';
    }

    function showLoader(name) {
        if (!loader) return;
        var info = MODULE_INFO[name] || MODULE_INFO.eeg;
        var img = $('mxLoaderImg');
        if (img && img.getAttribute('src') !== info.img) img.setAttribute('src', info.img);
        var sub = $('mxLoaderSub');
        if (sub) sub.textContent = 'MediAI đang tải dữ liệu và mô hình chuyên khoa ' + info.name;
        ['data', 'ai', 'ui'].forEach(function (s) { loaderStep(s, 'pending'); });
        loader.classList.remove('is-done');
        // khởi động lại animation lưới an toàn 15 s mà không làm màn chờ nháy
        loader.style.animation = 'none';
        void loader.offsetWidth;
        loader.style.animation = '';
        loader.classList.add('is-active');
        loaderShownAt = now();
    }

    function prepare(name, since, settle) {
        var token = ++loaderToken;
        var alive = function () { return token === loaderToken; };
        loaderStep('data', 'active');
        return frames()
            .then(function () { return sleep(settle); })              // để app.js kịp khởi động fetch/GLB
            .then(function () { return waitFor(pendingFetch, since, 4000); })
            .then(function () {
                if (!alive()) return Promise.reject('stale');
                loaderStep('data', 'done');
                loaderStep('ai', 'active');
                var re = MODULE_GLB[name];
                return re ? waitFor(pendingGLB, since, 8000, re) : null;
            })
            .then(function () {
                if (!alive()) return Promise.reject('stale');
                loaderStep('ai', 'done');
                loaderStep('ui', 'active');
                var mod = $('module-' + name);
                var imgs = mod ? Array.prototype.slice.call(mod.querySelectorAll('.mx-hero-art, .mx-empty-art')) : [];
                var decodes = imgs.map(function (im) { return im.decode ? im.decode().catch(function () {}) : null; });
                var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : null;
                return Promise.race([Promise.all(decodes.concat([fonts])), sleep(2500)]).then(frames);
            })
            .then(function () {
                if (!alive()) return Promise.reject('stale');
                loaderStep('ui', 'done');
                loader.classList.add('is-done');
                var wait = Math.max(0, MIN_VISIBLE - (now() - loaderShownAt));
                return sleep(wait);
            })
            .then(function () {
                if (alive() && loader) loader.classList.remove('is-active');
            })
            .catch(function () { /* một lần chuyển mới đã thay thế lần này */ });
    }

    /* bọc switchModule: theme + màn chờ, sau đó gọi đúng hàm gốc */
    var _switch = window.switchModule;
    if (typeof _switch === 'function') {
        window.switchModule = function (name) {
            var from = currentModule();
            var initial = !window.__mxBooted;
            setTheme(name);
            if (from !== name && !initial) showLoader(name);
            var r = _switch.apply(this, arguments);
            if (from !== name && !initial) prepare(name, now() - 5, 160);
            return r;
        };
    }

    function boot() {
        var name = currentModule();
        // hash router của app.js có thể đã chạy trước hoặc sau: đồng bộ lại
        var h = (location.hash || '').replace(/^#/, '').toLowerCase();
        if (MODULE_INFO[h] && h !== name && typeof _switch === 'function') { _switch(h); name = h; }
        setTheme(name);
        if (loader && loader.classList.contains('is-active')) {
            var info = MODULE_INFO[name];
            var bimg = $('mxLoaderImg');
            if (bimg && info && bimg.getAttribute('src') !== info.img) bimg.setAttribute('src', info.img);
            var sub = $('mxLoaderSub');
            if (sub && info) sub.textContent = 'MediAI đang tải dữ liệu và mô hình chuyên khoa ' + info.name;
            loaderShownAt = now(); // lần đầu cũng tính đủ MIN_VISIBLE từ lúc này
            loaderStep('data', 'active');
            // lần đầu: chờ thêm 260 ms vì app.js khởi tạo não 3D sau DOMContentLoaded + 200 ms
            prepare(name, 0, 260).then(function () { window.__mxBooted = true; });
        } else {
            window.__mxBooted = true;
        }
    }

    /* ── 3. StatusBadge: suy trạng thái từ chữ app.js ghi ra ───────── */
    function watchStatus(textId, badgeId, dotId) {
        var text = $(textId), badge = $(badgeId), dot = $(dotId);
        if (!text || !badge) return;
        var initial = text.textContent;
        var sync = function () {
            if (text.textContent === initial) return; // app.js chưa trả lời
            var off = (dot && dot.classList.contains('offline')) || /offline/i.test(text.textContent);
            badge.setAttribute('data-state', off ? 'off' : 'on');
            badge.setAttribute('title', text.textContent + (badge.tagName === 'BUTTON' ? ' · bấm để kiểm tra lại' : ''));
        };
        new MutationObserver(sync).observe(text, { childList: true, characterData: true, subtree: true });
        if (dot) new MutationObserver(sync).observe(dot, { attributes: true, attributeFilter: ['class'] });
    }

    /* ── 4. Header: thông báo trong phiên + menu tài khoản ─────────── */
    var notices = [];
    var unread = 0;
    function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
    function renderNotices() {
        var list = $('mxNotices'), badge = $('mxBellBadge');
        if (badge) { badge.hidden = unread === 0; badge.textContent = unread > 9 ? '9+' : String(unread); }
        if (!list) return;
        if (!notices.length) return;
        list.innerHTML = notices.slice(0, 12).map(function (n) {
            return '<li class="is-' + n.type + '"><span class="mx-n-dot"></span><div>' +
                '<span class="mx-n-msg">' + esc(n.msg) + '</span>' +
                '<time>' + n.mod + ' · ' + n.time + '</time></div></li>';
        }).join('');
    }
    var _toast = window.showToast;
    if (typeof _toast === 'function') {
        window.showToast = function (message, type) {
            try {
                var tmp = document.createElement('div');
                tmp.innerHTML = String(message);
                notices.unshift({
                    msg: tmp.textContent.trim(),
                    type: type || 'info',
                    mod: (MODULE_INFO[currentModule()] || {}).name || '',
                    time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
                });
                var pop = $('mxBellPop');
                if (!pop || pop.hidden) unread++;
                renderNotices();
            } catch (e) { /* không chặn toast gốc */ }
            return _toast.apply(this, arguments);
        };
    }

    function wireDrop(btnId, popId, onOpen) {
        var btn = $(btnId), pop = $(popId);
        if (!btn || !pop) return;
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            var open = pop.hidden;
            document.querySelectorAll('.mx-pop').forEach(function (p) { p.hidden = true; });
            document.querySelectorAll('.mx-bell, .mx-user').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
            pop.hidden = !open;
            btn.setAttribute('aria-expanded', String(open));
            if (open && onOpen) onOpen();
        });
    }
    function closePops() {
        document.querySelectorAll('.mx-pop').forEach(function (p) { p.hidden = true; });
        document.querySelectorAll('.mx-bell, .mx-user').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    }

    /* ── 5. U não: chọn chế độ dữ liệu = mở đúng input với bộ lọc ──── */
    function wireBrainModes() {
        var input = $('brainFileInput');
        if (!input) return;
        var original = input.getAttribute('accept');
        document.querySelectorAll('.mx-mode-pick [data-pick]').forEach(function (b) {
            b.addEventListener('click', function () {
                input.setAttribute('accept', b.getAttribute('data-pick') === '2d' ? 'image/png,image/jpeg,image/*' : '.nii,.nii.gz');
                input.click();
            });
        });
        var restore = function () { input.setAttribute('accept', original); };
        input.addEventListener('change', restore);
        window.addEventListener('focus', function () { setTimeout(restore, 300); });
    }

    /* ── 6. Điều khiển 3D (OrbitControls của app.js) ───────────────── */
    // Cùng công thức "vừa khung" app.js dùng sau khi tải GLB (theo FOV dọc).
    // Khung 3D mới có thể là dạng dọc (aspect < 1) nên cần lùi camera theo
    // tỉ lệ để não không bị cắt hai bên. Chỉ đổi khoảng cách, không đổi mô hình.
    function fit(aspect) {
        var cam = window.brainCustomCamera;
        var b = window._brainBounds || { x: 7, y: 6, z: 8 };
        var maxDim = Math.max(b.x, b.y, b.z);
        var fov = cam ? cam.fov : 40;
        var vDist = maxDim / Math.tan((fov / 2) * Math.PI / 180) * 1.35;
        var a = aspect || (cam && cam.aspect) || 1;
        var dist = vDist / Math.min(1, a);
        return { maxDim: maxDim, vDist: vDist, dist: dist, len: Math.hypot(maxDim * 0.4, dist), vLen: Math.hypot(maxDim * 0.4, vDist) };
    }
    function refit(prevAspect) {
        var cam = window.brainCustomCamera, c = window.brainCustomControls;
        if (!cam || !c) return;
        var now = fit(cam.aspect), old = fit(prevAspect || cam.aspect);
        var d = cam.position.distanceTo(c.target);
        var near = function (x, y) { return Math.abs(x - y) / y < 0.03; };
        // chỉ chỉnh khi camera còn ở vị trí mặc định (người dùng chưa zoom)
        if (!(near(d, now.vLen) || near(d, old.len))) return;
        var off = cam.position.clone().sub(c.target).setLength(now.len);
        cam.position.copy(c.target).add(off);
        c.update();
    }
    function setPressed(kind, on) {
        var btn = document.querySelector('#mxVizTools [data-viz="' + kind + '"]');
        if (btn) btn.setAttribute('aria-pressed', String(!!on));
    }
    function syncTools() {
        var c = window.brainCustomControls;
        setPressed('rotate', c ? c.autoRotate : true);
        setPressed('pan', c && window.THREE && c.mouseButtons && c.mouseButtons.LEFT === THREE.MOUSE.PAN);
        var stage = $('brainCustom3DStage');
        var custom = stage && !stage.hidden;
        document.querySelectorAll('#mxVizTools .viz-tool').forEach(function (b) {
            if (b.getAttribute('data-viz') === 'fullscreen') return;
            b.disabled = !custom;
            b.title = custom ? b.title.replace(/ \(chỉ cho Brain 3D\)$/, '') : b.title.replace(/( \(chỉ cho Brain 3D\))?$/, ' (chỉ cho Brain 3D)');
        });
    }
    function resizeBrain3D() {
        var stage = $('brainCustom3DStage');
        var r = window.brainCustomRenderer, cam = window.brainCustomCamera;
        if (!stage || !r || !cam) return;
        var rect = stage.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) return;
        var prev = cam.aspect;
        r.setSize(rect.width, rect.height, false);
        cam.aspect = rect.width / rect.height;
        cam.updateProjectionMatrix();
        refit(prev);
    }
    function wireVizTools() {
        var bar = $('mxVizTools');
        if (!bar) return;
        bar.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-viz]');
            if (!btn || btn.disabled) return;
            var kind = btn.getAttribute('data-viz');
            var c = window.brainCustomControls, cam = window.brainCustomCamera;
            if (kind === 'fullscreen') {
                var stage = $('brainVizStage');
                if (!stage) return;
                if (document.fullscreenElement) document.exitFullscreen();
                else if (stage.requestFullscreen) stage.requestFullscreen().catch(function () {});
                return;
            }
            if (!c || !cam) return;
            var f = fit();
            if (kind === 'rotate') {
                c.autoRotate = !c.autoRotate;
            } else if (kind === 'zoom-in' || kind === 'zoom-out') {
                var off = cam.position.clone().sub(c.target);
                var len = off.length() * (kind === 'zoom-in' ? 0.8 : 1.25);
                len = Math.max(f.maxDim * 0.9, Math.min(f.len * 3, len));
                off.setLength(len);
                cam.position.copy(c.target).add(off);
                c.update();
            } else if (kind === 'pan') {
                var pan = c.mouseButtons.LEFT !== THREE.MOUSE.PAN;
                c.mouseButtons.LEFT = pan ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
                if (c.touches) c.touches.ONE = pan ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
                var st = $('brainCustom3DStage');
                if (st) st.style.cursor = pan ? 'move' : '';
            } else if (kind === 'reset') {
                c.target.set(0, 0, 0);
                cam.position.set(0, f.maxDim * 0.4, f.dist);
                cam.lookAt(0, 0, 0);
                c.update();
            }
            syncTools();
        });
        // nút chế độ Brain 3D ↔ Glass Brain: chỉ đồng bộ trạng thái nút
        document.addEventListener('click', function (e) {
            if (e.target.closest && e.target.closest('.brain-3d-mode')) setTimeout(syncTools, 80);
        });
        document.addEventListener('fullscreenchange', function () { setTimeout(resizeBrain3D, 60); });
        var stage = $('brainCustom3DStage');
        if (stage && typeof ResizeObserver !== 'undefined') {
            var raf = 0;
            new ResizeObserver(function () {
                cancelAnimationFrame(raf);
                raf = requestAnimationFrame(resizeBrain3D);
            }).observe(stage);
        }
        // app.js tạo lại camera/controls mỗi lần phân tích → đồng bộ lại nút
        var _init = window.initBrainCustom3D;
        if (typeof _init === 'function') {
            window.initBrainCustom3D = function () {
                var r = _init.apply(this, arguments);
                var st = $('brainCustom3DStage');
                if (st) st.style.cursor = '';
                setTimeout(syncTools, 30);
                return r;
            };
        }
        syncTools();
    }

    /* ── 7. Vòng độ tin cậy: đọc #brainConfidence do app.js ghi ────── */
    function wireConfidence() {
        var src = $('brainConfidence'), ring = $('mxConfRing'), arc = $('mxConfArc'), val = $('mxConfValue');
        if (!src || !ring || !arc || !val) return;
        var sync = function () {
            var m = /(-?\d+(?:[.,]\d+)?)\s*%/.exec(src.textContent || '');
            if (!m) {
                ring.setAttribute('data-state', 'empty');
                arc.style.strokeDasharray = '0 100';
                val.textContent = 'Chưa có';
                return;
            }
            var pct = Math.max(0, Math.min(100, parseFloat(m[1].replace(',', '.'))));
            ring.setAttribute('data-state', 'value');
            val.textContent = src.textContent.trim();
            arc.style.strokeDasharray = pct + ' 100'; // transition CSS lo phần chuyển động
        };
        new MutationObserver(sync).observe(src, { childList: true, characterData: true, subtree: true });
        sync();
    }

    /* ── 8. Chart.js: đổi màu lưới/nhãn tối sang tông sáng ─────────── */
    function wireCharts() {
        var Base = window.Chart;
        if (typeof Base !== 'function' || Base.__mxThemed) return;
        var INK = 'oklch(0.4 0.058 257)';
        var GRID = 'oklch(0.55 0.08 255 / 0.12)';
        var isLightOnDark = function (c) {
            return typeof c === 'string' && /^(#f1f5f9|#e2e8f0|#cbd5e1|#fff|#ffffff|white|rgba\(255,\s*255,\s*255)/i.test(c.trim());
        };
        var fixScale = function (s) {
            if (!s || typeof s !== 'object') return;
            ['grid', 'angleLines'].forEach(function (k) {
                if (s[k] && isLightOnDark(s[k].color)) s[k].color = GRID;
            });
            if (s.pointLabels && isLightOnDark(s.pointLabels.color)) s.pointLabels.color = INK;
            if (s.ticks && s.ticks.color === '#64748b') s.ticks.color = 'oklch(0.52 0.045 255)';
        };
        var theme = function (cfg) {
            if (!cfg || !cfg.options || root.getAttribute('data-ui') !== 'clinical') return cfg;
            var o = cfg.options;
            if (o.scales) Object.keys(o.scales).forEach(function (k) { fixScale(o.scales[k]); });
            var lg = o.plugins && o.plugins.legend && o.plugins.legend.labels;
            if (lg && isLightOnDark(lg.color)) lg.color = INK;
            return cfg;
        };
        function Themed(item, cfg) { return new Base(item, theme(cfg)); }
        Object.setPrototypeOf(Themed, Base);
        Themed.prototype = Base.prototype;
        Themed.__mxThemed = true;
        window.Chart = Themed;
    }

    /* ── khởi động ─────────────────────────────────────────────────── */
    wireCharts();
    function ready() {
        watchStatus('modelStatusText', 'modelStatusBtn', 'modelDot');
        watchStatus('mcpStatusText', 'mcpStatusBtn', 'mcpDot');
        wireDrop('mxBell', 'mxBellPop', function () { unread = 0; renderNotices(); });
        wireDrop('mxUser', 'mxUserPop');
        document.addEventListener('click', function (e) {
            if (!e.target.closest || !e.target.closest('.mx-drop')) closePops();
        });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePops(); });
        wireBrainModes();
        wireVizTools();
        wireConfidence();
        boot();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
    else ready();
})();
