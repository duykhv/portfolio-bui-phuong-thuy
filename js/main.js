(() => {
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const html = document.documentElement, giam = matchMedia('(prefers-reduced-motion:reduce)').matches, TINH = giam && !html.classList.contains('bat');
const ng = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => Math.min(b, Math.max(a, v));

/* màn mở đầu: tự hết bằng CSS, chạm hoặc bấm phím thì bỏ qua */
const moDau = $('#mo-dau'); if (html.classList.contains('mo')) { const boQua = () => { html.classList.remove('mo'); moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); }; ['pointerdown', 'keydown', 'wheel'].forEach(k => addEventListener(k, boQua, { passive: true })); moDau.addEventListener('animationend', e => { if (e.target === moDau) { moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); } }); }

/* hiệu ứng luôn chạy; máy đang tắt hoạt ảnh thì có thêm nút để tắt */
if (giam) { const n = $('#hieuUng'); n.hidden = false; n.textContent = TINH ? 'Bật hiệu ứng' : 'Tắt hiệu ứng';
  n.onclick = () => { try { localStorage.setItem('hieu-ung', TINH ? '1' : '0') } catch (e) {} const u = new URL(location.href); u.searchParams.delete('hieuung'); if (TINH) u.searchParams.set('hieuung', '1'); u.hash = ''; location.href = u.href; }; }

/* đọc báo cáo ngay trong trang */
const hop = $('#hop'), kho = $('#hopTrang'); let nho = null, quaVT = false;
const tenTep = TEN.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/ /g, '-');
const moBai = (n, tr = 1) => { const [, ten, so] = BAI[n - 1]; $('#hopTen').textContent = `Bài ${n}. ${ten}`; const p = $('#hopPdf'); p.href = `assets/pdf/bai-${n}.pdf`; p.setAttribute('download', `${tenTep}-Bai-${n}.pdf`);
  $$('.hop-bai button').forEach(b => { const d = +b.dataset.bai === n; b.classList.toggle('dang', d); b.setAttribute('aria-pressed', d); });
  kho.replaceChildren(...Array.from({ length: so }, (_, i) => { const m = new Image(1240, 1754); m.loading = Math.abs(i + 1 - tr) < 2 ? 'eager' : 'lazy'; m.src = `assets/trang/b${n}-${i + 1}.webp`; m.alt = `Bài ${n}, trang ${i + 1} trên ${so}`; return m; }));
  if (!hop.open) { hop.showModal(); html.style.overflow = 'hidden'; if (!TINH && !quaVT) hop.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  kho.scrollTop = tr > 1 ? kho.children[tr - 1].offsetTop - kho.offsetTop - 6 : 0; };
document.addEventListener('click', e => { const b = e.target.closest('[data-bai]'); if (!b) return; if (!hop.contains(b)) nho = b; const mo = () => moBai(+b.dataset.bai, +(b.dataset.trang || 1));
  if (TINH || hop.open || !document.startViewTransition) return mo();
  /* trang nhỏ lớn dần thành báo cáo */
  const o = b.closest('.bai'), tu = b.matches('.nho') ? b : o && $('.nho', o); if (!tu) return mo(); quaVT = true; tu.style.viewTransitionName = 'bao-cao';
  const t = document.startViewTransition(() => { tu.style.viewTransitionName = ''; hop.style.viewTransitionName = 'bao-cao'; mo(); }); t.finished.finally(() => { hop.style.viewTransitionName = tu.style.viewTransitionName = ''; quaVT = false; }); });
$('#hopDong').onclick = () => hop.close(); hop.addEventListener('close', () => { html.style.overflow = ''; kho.replaceChildren(); nho && nho.focus({ preventScroll: true }); });
hop.addEventListener('click', e => { if (e.target === hop) hop.close(); });
const xem = $('#xem'); $$('[data-anh]').forEach(b => b.onclick = () => { const m = $('img', xem); m.src = b.dataset.anh; m.alt = $('img', b).alt; xem.showModal(); }); $('#xemDong').onclick = () => xem.close(); xem.addEventListener('click', e => { if (e.target === xem) xem.close(); });

/* mục đang xem */
const muc = $$('#nav nav a'), phan = muc.map(a => $(a.hash)), ket = $('#ket'); let DO = null, cho = false, cuV = -2;
const doc = () => { cho = false; if (!DO) DO = [...phan, ket].map(e => e.getBoundingClientRect().top + scrollY); const g = scrollY + innerHeight * .5, v = g > DO[3] ? -1 : g > DO[2] ? 2 : g > DO[1] ? 1 : g > DO[0] ? 0 : -1; html.classList.toggle('da-cuon', scrollY > 40);
  if (v !== cuV) { cuV = v; muc.forEach((a, k) => a.classList.toggle('dang', k === v)); } };
const goi = () => { if (!cho) { cho = true; requestAnimationFrame(doc); } }; addEventListener('scroll', goi, { passive: true }); new ResizeObserver(() => { DO = null; goi(); }).observe(document.body); addEventListener('resize', () => { DO = null; goi(); }); doc();
$$('[data-tre] > *').forEach(e => e.style.setProperty('--i', [...e.parentNode.children].indexOf(e)));

if (TINH) return;

/* chuyển động chỉ chạy ở phần đang trên màn hình */
html.classList.add('cd');
const xemVung = new IntersectionObserver(ds => ds.forEach(d => { d.target.classList.toggle('song', d.isIntersecting); if (d.intersectionRatio > .2 || d.intersectionRect.height > innerHeight * .34) d.target.classList.add('da'); }), { threshold: [0, .1, .21, .35] });
const vung = $$('.vung'); vung.forEach(e => xemVung.observe(e));
/* chuột: --mx --my của phần đang xem, từ -1 tới 1 */
let choC = false, mx = 0, my = 0; const theoChuot = []; addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!choC && theoChuot.length) { choC = true; requestAnimationFrame(() => { choC = false; theoChuot.forEach(f => f(mx, my)); }); } }, { passive: true });
/* nghiêng theo chuột: đặt --rx --ry --px --py */
const nghieng = (e, q, k) => { e.addEventListener('pointermove', v => { if (v.pointerType === 'touch') return; const r = e.getBoundingClientRect(), x = (v.clientX - r.left) / r.width * 2 - 1, y = (v.clientY - r.top) / r.height * 2 - 1, s = q.style; s.setProperty('--ry', (x * k).toFixed(2) + 'deg'); s.setProperty('--rx', (-y * k).toFixed(2) + 'deg'); s.setProperty('--px', x.toFixed(3)); s.setProperty('--py', y.toFixed(3)); }); e.addEventListener('pointerleave', () => ['--rx', '--ry', '--px', '--py'].forEach(n => q.style.removeProperty(n))); };

/* hiệu ứng thêm: thanh tiến độ, chữ tiêu đề nhảy từng từ */
document.body.insertAdjacentHTML("beforeend", "<i class=\"tien\" aria-hidden=\"true\"></i>");
$$("main h2").forEach(h => { h.innerHTML = h.textContent.trim().split(/\s+/).map((t, k) => `<span class="tu" style="--k:${k}">${t}</span>`).join(" "); });
let soHat = 0; const ban = (html, x, y, kf, ms, ease = "ease-out") => { if (soHat > 46) return; soHat++; const e = document.createElement("i"); e.setAttribute("aria-hidden", "true"); e.innerHTML = html; e.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:60;will-change:transform`; document.body.append(e); const g = s => `translate(${x}px,${y}px) ${s}`; e.animate(kf.map(f => ({ ...f, transform: g(f.transform) })), { duration: ms, easing: ease, fill: "both" }).onfinish = () => { e.remove(); soHat--; }; };
let vx = -99, vy = 0; addEventListener("pointermove", e => { if (e.pointerType === "touch" || Math.hypot(e.clientX - vx, e.clientY - vy) < 46 || document.querySelector("dialog[open]")) return; vx = e.clientX; vy = e.clientY; vet(vx, vy); }, { passive: true });
document.addEventListener("click", e => { if (!document.querySelector("dialog[open]") && e.clientX) no(e.clientX, e.clientY); });
/* pháo hoa bằng phần tử nhỏ, tối đa ba quả một lúc */
let soPhao = 0;
const phaoHoa = (cha, x, y, mauP, hinh, tam) => {
  if (soPhao > 2) return; soPhao++;
  const N = 26, chon = () => mauP[Math.random() * mauP.length | 0], c = chon(), c2 = chon(), q = document.createElement('i');
  q.className = 'qua-phao'; q.style.cssText = `left:${x}px;top:${y}px;background:${c}`; cha.append(q);
  q.animate([{ transform: `translateY(${cha.offsetHeight * .45}px) scaleY(5)`, opacity: .2 }, { transform: 'scaleY(1)', opacity: 1 }], { duration: 850, easing: 'cubic-bezier(.1,.6,.3,1)' }).onfinish = () => {
    q.style.background = 'none'; let con = 0;
    q.insertAdjacentHTML('beforeend', `<b class="chop" style="background:radial-gradient(closest-side,${c}aa,${c}00)"></b>`);
    q.firstChild.animate([{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: 900, fill: 'both' });
    for (let i = 0; i < N; i++) for (const vong of i % 2 ? [1] : [1, .55]) {
      const t = i / N * 6.2832; let dx = Math.cos(t), dy = Math.sin(t);
      if (hinh === 'tim') { dx = Math.sin(t) ** 3; dy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16; }
      const s = tam * vong, e = document.createElement('b'); e.style.background = vong < 1 ? c2 : c; q.append(e); con++;
      e.animate([{ transform: 'scale(1.6)', opacity: 1, easing: 'cubic-bezier(.1,.7,.2,1)' }, { transform: `translate(${(dx * s).toFixed(1)}px,${(dy * s).toFixed(1)}px) scale(1)`, opacity: 1, offset: .55, easing: 'ease-in' }, { transform: `translate(${(dx * s * 1.08).toFixed(1)}px,${(dy * s + tam * .4).toFixed(1)}px) scale(.2)`, opacity: 0 }], { duration: ng(2100, 2800), easing: 'linear', fill: 'both' }).onfinish = () => { if (!--con) { q.remove(); soPhao--; } };
    }
  };
};
const ANH = (n, s, r = 1) => `<img src="assets/img/${n}.webp" alt="" style="display:block;width:${s}px;max-width:none;margin:${-s / 2 * r}px 0 0 ${-s / 2}px">`, HOA = () => ANH(['hoavang', 'hoavang', 'bonc', 'la'][Math.random() * 4 | 0], ng(14, 28));
/* chuột rắc sao và bọt kem đánh răng */
let lanV = 0; const BOT = s => `<b style="display:block;width:${s}px;height:${s}px;margin:${-s / 2}px;border-radius:50%;background:radial-gradient(circle at 34% 30%,#fff 0 14%,#c9f5ea88 30%,#8fdccb66 70%,#eafff8cc)"></b>`;
const vet = (x, y) => { if (lanV++ % 3) ban(ANH('bonc', ng(10, 24)), x, y, [{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${ng(-20, 20)}px,${ng(4, 26)}px) scale(1) rotate(50deg)`, opacity: 1, offset: .4 }, { transform: `translate(${ng(-30, 30)}px,${ng(40, 80)}px) scale(.1) rotate(160deg)`, opacity: 0 }], ng(800, 1200)); else ban(BOT(ng(10, 22)), x, y, [{ transform: 'scale(.3)', opacity: 1 }, { transform: `translate(${ng(-30, 30)}px,${ng(-90, -50)}px) scale(1.2)`, opacity: 0 }], ng(1100, 1600)); };
/* sao, hoa, lá tung rồi rơi */
const toe = (x, y, n = 14, k = 1) => { for (let i = 0; i < n; i++) { const dx = ng(-160, 160) * k, h = ng(60, 170) * k; ban(HOA(), x, y, [{ transform: 'scale(.3)', opacity: 1, easing: 'cubic-bezier(.1,.6,.5,1)' }, { transform: `translate(${dx * .6}px,${-h}px) rotate(${ng(-160, 160)}deg)`, opacity: 1, offset: .36, easing: 'cubic-bezier(.4,0,.8,.7)' }, { transform: `translate(${dx}px,${ng(90, 190) * k}px) rotate(${ng(-460, 460)}deg)`, opacity: 0 }], ng(1300, 2100), 'linear'); } };
/* bấm: một ngôi sao vàng nở */
const no = (x, y) => { ban(ANH('sao', 130), x, y, [{ transform: 'scale(.05) rotate(-40deg)', opacity: 1 }, { transform: 'scale(1) rotate(12deg)', opacity: 1, offset: .5 }, { transform: 'scale(1.25) rotate(30deg)', opacity: 0 }], 800, 'cubic-bezier(.1,.7,.3,1)'); toe(x, y, 6, .6); };
const giua = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; };
const saoBang = (x, y, d, dai = 170) => ban(`<b style="display:block;width:${dai}px;height:3px;margin:-1px 0 0 ${-dai}px;border-radius:3px;background:linear-gradient(90deg,#fff0,#ffe9a6 70%,#fff)"></b>`, x, y, [{ transform: `rotate(${d > 0 ? 24 : 156}deg) translateX(0) scaleX(.2)`, opacity: 0 }, { transform: `rotate(${d > 0 ? 24 : 156}deg) translateX(${innerWidth * .2}px) scaleX(1)`, opacity: 1, offset: .4 }, { transform: `rotate(${d > 0 ? 24 : 156}deg) translateX(${innerWidth * .5}px) scaleX(.6)`, opacity: 0 }], 1300, 'ease-in');

/* màn đầu: sao băng, lớp cảnh lệch theo chuột, hiệp sĩ bay một vòng khi bấm */
{
  const dau = $('#dau'), h = $('.v-hiep'), hi = $('.bac', h), lop = [[$('.dom-dom'), 14], [$('.bui'), -20], [hi, 26]]; let ban_ = false;
  const mua = () => { if (dau.classList.contains('song') && !document.hidden && !$('dialog[open]') && scrollY < innerHeight * .5) saoBang(innerWidth * ng(0, .8), innerHeight * ng(.02, .3), 1, ng(110, 230)); setTimeout(mua, ng(1100, 2600)); }; setTimeout(mua, 3000);
  theoChuot.push((x, y) => { if (!dau.classList.contains('song')) return; const a = x / innerWidth * 2 - 1, b = y / innerHeight * 2 - 1; lop.forEach(([e, k]) => { e.style.translate = `${(a * k).toFixed(1)}px ${(b * k * .6).toFixed(1)}px`; }); });
  h.addEventListener('click', () => { if (ban_) return; ban_ = true; const w = innerWidth, H = innerHeight, a = hi.animate([{ transform: 'none' }, { transform: `translate(${w * .3}px,${-H * .04}px) rotate(-14deg)`, offset: .18 }, { transform: `translate(${w * .75}px,${H * .1}px) rotate(16deg)`, offset: .36 }, { transform: `translate(${-w * .8}px,${H * .34}px) rotate(-6deg)`, offset: .361 }, { transform: `translate(${-w * .25}px,${H * .14}px) rotate(-18deg)`, offset: .75 }, { transform: 'none' }], { duration: 3600, easing: 'ease-in-out' }); const t = setInterval(() => { const [x, y, r] = giua(hi); if (x > 0 && x < w) toe(x - r.width * .4, y + 10, 3, .4); }, 130); a.onfinish = () => { clearInterval(t); ban_ = false; }; });
  $$('.bui img').forEach(b => { b.style.pointerEvents = 'auto'; b.addEventListener('pointerenter', () => { const [x, y] = giua(b); toe(x, y - 20, 6, .6); }); });
}
$$('.st-hinh').forEach(b => b.addEventListener('click', () => { b.animate([{ transform: 'none' }, { transform: 'translateY(-22px) rotate(-9deg) scale(1.07)' }, { transform: 'scale(1.07,.92)' }, { transform: 'none' }], { duration: 750, easing: 'ease-out' }); const [x, y] = giua(b); toe(x, y, 13); }));
$$('.mon').forEach(m => m.addEventListener('pointerenter', () => { const [x, y, r] = giua(m); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; ban(ANH('bonc', ng(16, 30)), x, y, [{ transform: 'scale(.2)', opacity: 0 }, { transform: `translate(${Math.cos(a) * r.width * .36}px,${Math.sin(a) * r.width * .36}px) scale(1)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * r.width * .48}px,${Math.sin(a) * r.width * .48}px) scale(0) rotate(90deg)`, opacity: 0 }], 900); } }));

/* trò đánh răng: cọ lớp bẩn, vi khuẩn bỏ chạy */
{
  const K = $('.to-khung'), cv = $('canvas', K), g = cv.getContext('2d'), but = $('.to-but'), tin = $('.gx-tin'), co = new Image(), bam_ = new Image(), VK = $$('.vk', K), RG = [[169, 372, 1.55], [370, 372, 1.55], [590, 372, 1.55], [816, 372, 1.55], [1036, 372, 1.55]], O = [];
  RG.forEach(([x, y, k]) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) O.push([x + a * 26 * k, y + b * 38 * k - 6]); });
  let da = new Set(), xong = false, tu = 0, cx = null, cy = null, lanB = 0; co.src = 'assets/img/co.webp';
  const bao = () => { const con = VK.filter(v => !v.classList.contains('chay')).length; tin.textContent = xong ? 'Sạch bong! Răng sáng bóng rồi.' : da.size ? `Sạch ${Math.round(da.size / O.length * 100)}%, còn ${con} vi khuẩn` : 'Năm vi khuẩn đang bám răng'; };
  const lai = () => { tu++; xong = false; da.clear(); cx = null; K.classList.remove('to-xong'); VK.forEach(v => v.classList.remove('chay')); g.globalCompositeOperation = 'source-over'; if (bam_.complete && bam_.naturalWidth) g.drawImage(bam_, 0, 0, 1200, 720); bao(); };
  bam_.onload = lai; bam_.src = 'assets/img/ban.webp'; bao();
  const cham = (x, y) => { const s = 180; g.globalCompositeOperation = 'destination-out'; g.save(); g.translate(x, y); g.rotate(Math.random() * 6.28); g.drawImage(co, -s / 2, -s / 2, s, s); g.restore(); O.forEach((o, i) => { if (Math.hypot(o[0] - x, o[1] - y) < 70) da.add(i); });
    VK.forEach((v, i) => { if (!v.classList.contains('chay') && Math.hypot((v.offsetLeft + v.offsetWidth / 2) / K.clientWidth * 1200 - x, (v.offsetTop + v.offsetHeight / 2) / K.clientHeight * 720 - y) < 95) { v.style.setProperty('--cx', (i < 2 ? -1 : 1) * 300 + '%'); v.classList.add('chay'); } });
    if (lanB++ % 4 === 0) { const r = K.getBoundingClientRect(); ban(BOT(ng(12, 34)), r.left + (x + ng(-50, 50)) / 1200 * r.width, r.top + (y + ng(-30, 30)) / 720 * r.height, [{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${ng(-20, 20)}px,${ng(-110, -50)}px) scale(1.2)`, opacity: 0 }], ng(900, 1500)); } };
  const di = (x, y) => { if (xong) return; if (cx === null) cham(x, y); else { const n = Math.max(1, Math.ceil(Math.hypot(x - cx, y - cy) / 36)); for (let i = 1; i <= n; i++) cham(cx + (x - cx) * i / n, cy + (y - cy) * i / n); } cx = x; cy = y; if (da.size >= O.length * .94) { xong = true; K.classList.add('to-xong'); K.classList.remove('cam'); VK.forEach(v => v.classList.add('chay')); const r = K.getBoundingClientRect(); RG.forEach(([a, b], i) => setTimeout(() => ban(ANH('sao', 90), r.left + (a + 60) / 1200 * r.width, r.top + (b - 120) / 720 * r.height, [{ transform: 'scale(0) rotate(-60deg)', opacity: 1 }, { transform: 'scale(1) rotate(10deg)', opacity: 1, offset: .5 }, { transform: 'scale(.2) rotate(60deg)', opacity: 0 }], 1100), 500 + i * 160)); setTimeout(() => toe(r.left + r.width / 2, r.top + r.height * .4, 18, 1.3), 700); } bao(); };
  const cho = (x, y, t = 0) => { but.style.transform = `translate(${(x / 1200 * K.clientWidth).toFixed(1)}px,${(y / 720 * K.clientHeight).toFixed(1)}px) rotate(${(Math.sin(t || x * .08) * 5).toFixed(1)}deg)`; };
  const vi = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1200, (e.clientY - r.top) / r.height * 720]; };
  cv.addEventListener('pointerdown', e => { tu++; cv.setPointerCapture(e.pointerId); cx = null; const p = vi(e); K.classList.add('cam'); cho(...p); di(...p); });
  cv.addEventListener('pointermove', e => { const p = vi(e); if (e.pointerType === 'mouse' || e.buttons) { if (!xong) K.classList.add('cam'); cho(...p); } if (e.buttons) di(...p); });
  cv.addEventListener('pointerup', () => { cx = null; }); cv.addEventListener('pointerleave', () => K.classList.remove('cam'));
  $('#toLai').addEventListener('click', lai);
  $('#toGiup').addEventListener('click', () => { if (xong) lai(); const m = ++tu, t0 = performance.now(), T = 5600; cx = null; K.classList.add('cam'); const b = t => { if (m !== tu || xong) return; const p = Math.min(1, Math.max(0, (t - t0) / T)), h = p * 5, k = Math.min(4, Math.floor(h)), f = h - k, r = RG[k], x = r[0] + Math.sin(f * 44) * 62 * r[2], y = r[1] + (f - .5) * 200 * r[2]; if (f < .06) cx = null; cho(x, y); di(x, y); if (p < 1) requestAnimationFrame(b); else K.classList.remove('cam'); }; requestAnimationFrame(b); });
}
const CA_TU = false, LINH_VAT = '<img src="assets/img/rang.webp" alt="">';
/* phần nào hiện lần đầu: hiệp sĩ bay ngang, chùm sao băng, hoặc gió cuốn hoa lá */
let lanG = 0; const GIO = () => {
  const w = innerWidth, H = innerHeight, k = lanG++ % 3, d = lanG % 2 ? 1 : -1;
  if (k === 0) { const s = kep(w * .17, 130, 400), y = H * ng(.2, .5); ban(ANH('hiep', s, .53), -s, y, [{ transform: 'translate(0,80px) rotate(-8deg)' }, { transform: `translate(${w * .5}px,-30px) rotate(4deg)`, offset: .5 }, { transform: `translate(${w + s * 2}px,-120px) rotate(-10deg)` }], 2600, 'linear'); for (let i = 1; i < 16; i++) setTimeout(() => ban(HOA(), -s + (w + s * 2) * i / 17, y + ng(0, 50), [{ transform: 'scale(.3)', opacity: 1 }, { transform: `translate(${ng(-30, 30)}px,${ng(70, 150)}px) rotate(${ng(-300, 300)}deg)`, opacity: 0 }], 1300), 2600 * i / 17); }
  else if (k === 1) for (let i = 0; i < 9; i++) setTimeout(() => saoBang(w * ng(-.1, .6), H * ng(0, .5), 1, ng(120, 260)), i * 130);
  else for (let i = 0; i < 20; i++) setTimeout(() => ban(HOA(), d > 0 ? -30 : w + 30, H * ng(.2, .85), [{ transform: 'rotate(0deg)', opacity: 1 }, { transform: `translate(${d * w * .5}px,${ng(-140, 40)}px) rotate(300deg)`, opacity: 1, offset: .5 }, { transform: `translate(${d * w * 1.08}px,${ng(-40, 160)}px) rotate(${ng(500, 900)}deg)`, opacity: .6 }], ng(1800, 2800), 'cubic-bezier(.3,.2,.6,.8)'), i * 65);
};
/* thắp chòm sao răng */
{
  const san = $('#ket'), c = $('.chom'), S = $$('.s', c), N = $$('.noi', c), troi = $('.troi-dem'); let i = 0, nghi = false;
  const thap = (x, y) => {
    if (nghi || i >= S.length) return; const k = i++, r = san.getBoundingClientRect(), [sx, sy] = giua(S[k]), tx = sx - r.left, ty = sy - r.top, e = document.createElement('i');
    e.style.cssText = 'position:absolute;left:0;top:0;width:34px;margin:-17px'; e.innerHTML = '<img src="assets/img/bonc.webp" alt="" style="width:100%">'; troi.append(e);
    e.animate([{ transform: `translate(${x}px,${y}px) scale(.4)`, opacity: 0 }, { transform: `translate(${(x + tx) / 2}px,${Math.min(y, ty) - 70}px) scale(1.5) rotate(180deg)`, opacity: 1, offset: .5 }, { transform: `translate(${tx}px,${ty}px) scale(.8) rotate(360deg)`, opacity: 1 }], { duration: 750, easing: 'ease-in-out' }).onfinish = () => {
      e.remove(); S[k].classList.add('sang'); if (k) N[k - 1].classList.add('sang');
      if (k === S.length - 1) { N[k].classList.add('sang'); c.classList.add('du'); nghi = true; const M = ['#f7c65a', '#fff3c4', '#8fdccb', '#e8714f']; [[.16, .3, 'tron'], [.84, .26, 'tim'], [.24, .5, 'tim'], [.78, .5, 'tron']].forEach(([a, b, h], j) => setTimeout(() => phaoHoa(troi, a * innerWidth, b * san.offsetHeight, M, h, kep(innerWidth * .07, 56, 170)), 300 + j * 900)); setTimeout(() => { c.classList.remove('du'); [...S, ...N].forEach(v => v.classList.remove('sang')); i = 0; nghi = false; }, 8500); }
    };
  };
  san.addEventListener('click', e => { if (e.target.closest('a')) return; const r = san.getBoundingClientRect(); thap(e.clientX, e.clientY - r.top); });
  const tuDong = () => { if (san.classList.contains('song') && !document.hidden && !$('dialog[open]') && san.getBoundingClientRect().top < innerHeight * .5) thap(innerWidth * ng(.05, .95), san.offsetHeight * ng(.5, .9)); setTimeout(tuDong, ng(900, 1500)); }; tuDong();
}
/* lớp hiệu ứng thứ hai */
{
  /* tên: từng chữ nhún, rê chuột vào thì bật lên */
  const h = $('.my'); let k = 0; h.setAttribute('aria-label', h.textContent.trim().normalize('NFC').replace(/\s+/g, ' '));
  const tach = n => [...n.childNodes].forEach(c => {
    if (c.nodeType !== 3) return tach(c);
    const f = document.createDocumentFragment();
    c.textContent.normalize('NFC').split(/(\s+)/).forEach(t => {
      if (!t) return; if (!t.trim()) return f.append(' ');
      const w = document.createElement('span'); w.className = 'tu-ten'; w.setAttribute('aria-hidden', 'true');
      (CA_TU ? [t] : [...t]).forEach(x => { const s = document.createElement('i'); s.className = 'kt'; s.style.setProperty('--k', k++); s.textContent = x; w.append(s); });
      f.append(w);
    });
    c.replaceWith(f);
  });
  tach(h);
  $$('.kt').forEach(s => s.addEventListener('pointerenter', () => s.animate([{ translate: '0 0', rotate: '0deg' }, { translate: '0 -.2em', rotate: ng(-14, 14) + 'deg', offset: .35 }, { translate: '0 .04em', rotate: '0deg', offset: .72 }, { translate: '0 0', rotate: '0deg' }], { duration: 620, easing: 'ease-out' })));

  /* nút hút nhẹ theo chuột */
  $$('main .nut').forEach(n => {
    n.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = n.getBoundingClientRect(); n.style.translate = `${((e.clientX - r.left - r.width / 2) * .22).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .3).toFixed(1)}px`; });
    n.addEventListener('pointerleave', () => { n.style.translate = ''; });
  });

  /* thẻ tổng kết nghiêng 3D */
  $$('.bon article').forEach(a => nghieng(a, a, 5));

  /* lộ trình sáu bài ở mép phải */
  document.body.insertAdjacentHTML('beforeend', `<nav class="lo-trinh" aria-label="Sáu bài tập"><i class="ray"></i>${BAI.map(([n, t], i) => `<a href="#bai-${n}" style="top:${i * 20}%" aria-label="Bài ${n}: ${t}"><b>${n}</b><span>Bài ${n}</span></a>`).join('')}<i class="linh-vat">${LINH_VAT}</i></nav>`);
  const lo = $('.lo-trinh'), lv = $('.linh-vat'), cham = $$('.lo-trinh a'), bai = $$('.bai'), ten = $('.ten'), canh1 = $('#dau .canh');
  let moc = null, choL = false, cuP = -1, H = innerHeight;
  const chay = () => {
    choL = false; const y = scrollY;
    if (!moc) { H = innerHeight; moc = bai.map(b => b.getBoundingClientRect().top + scrollY); }
    const g = y + H * .35; let p = 0;
    for (let i = 0; i < 6; i++) if (g >= moc[i]) p = i + (i < 5 ? kep((g - moc[i]) / (moc[i + 1] - moc[i]), 0, 1) : 0);
    lo.classList.toggle('hien-lo', y > H * .6);
    if (Math.abs(p - cuP) > .002) { lv.style.transform = `translateY(${(p / 5 * lo.offsetHeight).toFixed(1)}px)`; const d = g >= moc[0] ? Math.floor(p + .001) : -1; cham.forEach((a, i) => a.classList.toggle('qua', i <= d)); cuP = p; }
    /* màn đầu lùi dần khi cuộn */
    if (y < H * 1.1) { const c = y / H; ten.style.translate = `0 ${(y * .3).toFixed(1)}px`; ten.style.opacity = kep(1.15 - c * 1.5, 0, 1); canh1.style.scale = (1 + c * .1).toFixed(4); }
  };
  const goiL = () => { if (!choL) { choL = true; requestAnimationFrame(chay); } }, lamMoi = () => { moc = null; cuP = -1; goiL(); };
  addEventListener('scroll', goiL, { passive: true }); addEventListener('resize', lamMoi); new ResizeObserver(lamMoi).observe(document.body); chay();

  /* phần nào hiện lần đầu thì có một đợt gió */
  new MutationObserver(ds => ds.forEach(d => { const v = d.target; if (v.matches('.vung.da') && v.id !== 'dau' && !v.dataset.gio) { v.dataset.gio = 1; if (!$('dialog[open]')) GIO(); } })).observe($('main'), { subtree: true, attributes: true, attributeFilter: ['class'] });
}

})();
