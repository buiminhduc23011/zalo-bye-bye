"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // src/style.css
  var style_default;
  var init_style = __esm({
    "src/style.css"() {
      style_default = ":host{all:initial;position:fixed;right:16px;top:16px;z-index:2147483647;display:block;width:min(384px,95vw);font:14px/1.45 system-ui;color:#182942;color-scheme:light}\n*{box-sizing:border-box}\nmain{background:white;border:1px solid #d7dfeb;border-radius:20px;box-shadow:0 12px 52px #102c5636;overflow:auto;max-height:94vh}\nheader,footer,section{padding:16px 20px}\nheader,.row,label{display:flex;align-items:center;gap:10px}\nheader,.row{justify-content:space-between}\nheader{background:#102d50;color:white;font-size:18px;font-weight:700}\nheader button{background:#ffffff20;color:white;padding:4px 10px}\nsection{display:grid;gap:12px}\np{margin:0;color:#53647d;font-size:13px}\nbutton,input,textarea{font:inherit;accent-color:#0067da}\nbutton{border:0;font-weight:600;cursor:pointer;border-radius:10px;padding:10px;color:#0858b3;background:#eaf3ff}\nbutton:disabled{opacity:.48;cursor:default}\nbutton:hover:enabled{filter:brightness(.95)}\ntextarea{width:100%;border:1px solid #a4b5cb;border-radius:10px;padding:10px;resize:vertical}\ntextarea:focus{outline:2px solid #187def}\nlabel{cursor:pointer;overflow-wrap:anywhere}\ninput{width:17px;height:17px;flex:none}\n#list{max-height:30vh;overflow:auto}\n#list label{padding:9px 2px;border-top:1px solid #edf1f6}\n#list label:has(:checked){background:#eff7ff}\nfooter{background:#f6f9fd;display:grid;gap:10px}\n#go{background:#0067da;color:white}\n#go.warn{background:#b82e35}\n#status{color:#29496d;white-space:pre-line;overflow-wrap:anywhere;max-height:125px;overflow:auto}\n[hidden]{display:none!important}\n";
    }
  });

  // src/slider.ts
  function locate(data, w, h) {
    function pixel(x, y) {
      const i = 4 * (Math.round(y) * w + Math.round(x));
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (Math.min(r, g, b) > 246) return "white";
      if (b > 180 && b - r > 75 && b - g > 45) return "blue";
      if (r >= 110 && r <= 215 && Math.max(r, g, b) - Math.min(r, g, b) < 20) return "grey";
      return "";
    }
    const hits = [];
    for (let y = 11; y < h - 11; y++) for (let x = 18; x < w - 18; x++) {
      const track = pixel(x, y);
      if (track !== "grey" && track !== "blue") continue;
      const checked = track === "blue", side = checked ? 1 : -1;
      if (![-10, 0, 10].every((dx) => [-6, 6].every((dy) => pixel(x + dx, y + dy) === track))) continue;
      if (![-3, 0, 3].every((dx) => [-2, 0, 2].every((dy) => pixel(x + side * 7 + dx, y + dy) === "white" && pixel(x - side * 7 + dx, y + dy) === track))) continue;
      if (![-15, 15].every((dx) => pixel(x + dx, y) === track)) continue;
      if ([-11, 11].some((dy) => pixel(x, y + dy) === track)) continue;
      hits.push({ x, y, checked });
    }
    const first = hits[0];
    if (!first || hits.some((p) => p.checked !== first.checked || Math.abs(p.x - first.x) > 4 || Math.abs(p.y - first.y) > 4))
      throw new UnstableSlider("Kh\xF4ng th\u1EA5y r\xF5 c\xF4ng t\u1EAFc. \u0110\u1EB7t thu ph\xF3ng Zalo v\u1EC1 100% v\xE0 ki\u1EC3m tra l\u1EA1i.");
    return hits[Math.floor(hits.length / 2)];
  }
  async function readSlider(dialog, caption) {
    await new Promise((resolve) => setTimeout(resolve, Math.max(0, 620 - (performance.now() - lastCapture))));
    if (document.hidden || !dialog.isConnected) throw Error("H\u1ED9p tho\u1EA1i \u0111\xE3 \u0111\u1ED5i.");
    const moving = () => new UnstableSlider("H\u1ED9p tho\u1EA1i ch\u01B0a \u1ED5n \u0111\u1ECBnh. \u0110\xE3 d\u1EEBng tr\u01B0\u1EDBc khi x\xE1c nh\u1EADn.");
    if (!dialog.contains(caption)) throw moving();
    const d = dialog.getBoundingClientRect(), c = caption.getBoundingClientRect();
    const stable = () => {
      const now = dialog.getBoundingClientRect(), current = caption.getBoundingClientRect();
      return dialog.isConnected && dialog.contains(caption) && !document.hidden && Math.abs(now.right - d.right) <= 1 && Math.abs(now.top - d.top) <= 1 && Math.abs(current.top - c.top) <= 1 && Math.abs(current.left - c.left) <= 1;
    };
    await new Promise((resolve) => setTimeout(resolve, 150));
    if (!stable()) throw moving();
    const area = {
      x: Math.round(d.right) - 112,
      y: Math.round(c.top + c.height / 2) - 20,
      w: 112,
      h: 60,
      vw: innerWidth,
      vh: innerHeight
    };
    if (area.x < c.left || area.y < d.top || area.y + area.h > d.bottom) throw Error("V\u1ECB tr\xED c\xF4ng t\u1EAFc kh\xF4ng r\xF5.");
    lastCapture = performance.now();
    const data = await chrome.runtime.sendMessage({ type: "switch", area }).catch(() => null);
    if (!data || data.length !== area.w * area.h * 4) throw Error("Kh\xF4ng \u0111\u1ECDc \u0111\u01B0\u1EE3c h\xECnh c\xF4ng t\u1EAFc. B\u1EA5m l\u1EA1i bi\u1EC3u t\u01B0\u1EE3ng ti\u1EC7n \xEDch tr\xEAn tab Zalo.");
    if (!stable() || innerWidth !== area.vw || innerHeight !== area.vh) throw moving();
    const hit = locate(data, area.w, area.h);
    const x = area.x + hit.x, y = area.y + hit.y;
    const box = document.elementFromPoint(x, y);
    if (!box || !dialog.contains(box)) throw Error("C\xF3 l\u1EDBp kh\xE1c che c\xF4ng t\u1EAFc. Ki\u1EC3m tra l\u1EA1i h\u1ED9p tho\u1EA1i.");
    const description = "Ch\u1EC9 tr\u01B0\u1EDFng/ph\xF3 nh\xF3m bi\u1EBFt b\u1EA1n r\u1EDDi nh\xF3m";
    const compact = (s) => s.normalize("NFC").replace(/\s+/g, "").replace(/\.$/, "");
    const expected = compact(caption.innerText + description);
    let row = caption;
    while (row && row !== dialog) {
      const r = row.getBoundingClientRect();
      if (row.contains(box) && compact(row.innerText) === expected && r.height <= 120 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) break;
      row = row.parentElement;
    }
    const rect = box.getBoundingClientRect();
    if (!row || row === dialog || box.closest('a,button[type="submit"],[disabled],[aria-disabled="true"]') || box.closest("button,[role=button]")?.contains(dialog))
      throw Error("Kh\xF4ng x\xE1c minh \u0111\u01B0\u1EE3c v\xF9ng b\u1EA5m im l\u1EB7ng (" + box.localName + " " + Math.round(rect.width) + "\xD7" + Math.round(rect.height) + ").");
    const activate = () => {
      if (!stable() || document.elementFromPoint(x, y) !== box || !row.contains(box) || compact(row.innerText) !== expected)
        throw Error("V\xF9ng b\u1EA5m \u0111\xE3 \u0111\u1ED5i tr\u01B0\u1EDBc khi b\u1EADt im l\u1EB7ng.");
      box.dispatchEvent(new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
        composed: true,
        view: window,
        clientX: x,
        clientY: y,
        detail: 1
      }));
    };
    return { box, checked: hit.checked, activate };
  }
  var UnstableSlider, lastCapture;
  var init_slider = __esm({
    "src/slider.ts"() {
      "use strict";
      UnstableSlider = class extends Error {
      };
      lastCapture = -Infinity;
    }
  });

  // src/zalo.ts
  function inner(list) {
    return list.filter((e) => !list.some((other) => other !== e && e.contains(other)));
  }
  function rows(root) {
    const result = /* @__PURE__ */ new Map();
    const excluded = dialogs + ', [contenteditable="true"],.chat-message,[data-message-id],script,style';
    for (const row of find(root, cards)) {
      if (row.offsetHeight > 150 || row.closest(excluded)) continue;
      const name = row.querySelector(names);
      if (name && label(name)) result.set(row, label(name));
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const count = /\d[\d.,]*\s*thành viên/i;
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
      if (!/thành|viên/i.test(text.nodeValue ?? "")) continue;
      const anchor = text.parentElement;
      if (!anchor || !visible(anchor) || anchor.closest(excluded)) continue;
      let title = "", row = null;
      for (let p = anchor; p && p !== root; p = p.parentElement) {
        if (p.offsetHeight > 150) break;
        const raw = p.innerText?.normalize("NFC") ?? "";
        const index = raw.search(count);
        if (index < 0) continue;
        if ((raw.match(/thành viên/gi)?.length ?? 0) > 1) break;
        if (!title) title = clean(raw.slice(0, index).trim().split(/\r?\n/).at(-1) ?? "");
        if (!title) continue;
        row = p;
        if (p.matches(cards) || p.offsetHeight >= 56) break;
      }
      if (row && !result.has(row)) result.set(row, title);
    }
    const nested = /* @__PURE__ */ new Set();
    for (const el of result.keys())
      for (let p = el.parentElement; p && p !== root; p = p.parentElement) nested.add(p);
    return [...result].filter(([el]) => !nested.has(el)).map(([el, name]) => ({ el, name }));
  }
  function scroller(first, last) {
    for (let p = first.parentElement; p; p = p.parentElement)
      if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight) return p;
    let parent = first.parentElement;
    while (!parent.contains(last) && parent.parentElement) parent = parent.parentElement;
    return parent;
  }
  async function scan(check, progress) {
    const initial = rows(document);
    const first = initial[0];
    if (!first) throw Error("Ch\u01B0a nh\u1EADn di\u1EC7n \u0111\u01B0\u1EE3c nh\xF3m. M\u1EDF Danh b\u1EA1 \u2192 Danh s\xE1ch nh\xF3m v\xE0 c\u1ED9ng \u0111\u1ED3ng tr\xEAn Zalo Web ti\u1EBFng Vi\u1EC7t r\u1ED3i qu\xE9t l\u1EA1i.");
    const root = scroller(first.el, initial.at(-1).el);
    const original = root.scrollTop;
    const positions = /* @__PURE__ */ new Map();
    try {
      root.scrollTop = 0;
      for (let i = 0; i < 500; i++) {
        await sleep(200);
        check();
        if (!root.isConnected || !root.clientHeight) throw Error("Danh s\xE1ch \u0111\xE3 thay \u0111\u1ED5i. H\xE3y qu\xE9t l\u1EA1i.");
        for (const { el, name } of rows(root)) {
          const pos = el.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop;
          const prev = positions.get(name);
          positions.set(name, prev !== void 0 && Math.abs(pos - prev) > 5 ? NaN : pos);
        }
        progress(positions.size);
        if (root.scrollTop + root.clientHeight >= root.scrollHeight - 1) return { root, positions };
        root.scrollTop += Math.max(1, Math.floor(root.clientHeight * 0.8));
      }
      throw Error("Danh s\xE1ch qu\xE1 d\xE0i, ch\u01B0a qu\xE9t xong.");
    } finally {
      root.scrollTop = original;
    }
  }
  function one(items, reason) {
    if (items.length !== 1) throw Error(reason);
    return items[0];
  }
  function actions(root) {
    const selector = root === document ? '[role="menuitem"],[role="menu"] *,[class*="popover" i] *,[class*="menu" i] *,[class*="menu-item"],[class*="dropdown" i] *' : 'button,[role="button"],.z-btn,div,span';
    return inner(find(root, selector).filter((e) => leaveText.test(label(e)) && (root === document || !/và xóa trò chuyện/i.test(label(e)))));
  }
  async function waitFor(probe, check, message, attempts = 30) {
    for (let i = 0; i < attempts; i++) {
      await sleep(100);
      check();
      const value = probe();
      if (value) return value;
    }
    throw Error(message);
  }
  function fullRow(column, root) {
    let row = column;
    while (row.parentElement && row.parentElement !== root && !row.matches(cards)) {
      const parent = row.parentElement;
      if (parent.offsetHeight > 150 || (parent.innerText.match(/thành viên/gi)?.length ?? 0) !== 1) break;
      row = parent;
    }
    return row;
  }
  function menuButton(row) {
    const dots = /^(?:\.{3}|…|⋯|•••)$/;
    const candidates = find(row, menus + ',button,[role="button"],i,span,div,svg');
    const buttons = /* @__PURE__ */ new Set();
    for (const el of candidates) {
      const text = clean(el.textContent ?? "");
      const hint = el.getAttribute("aria-label") || el.getAttribute("title") || "";
      if (text && !dots.test(text) && !/^(tùy chọn|thêm tùy chọn)$/i.test(text)) continue;
      const circles = el.matches("svg") && el.querySelectorAll("circle").length === 3;
      if (!el.matches(menus) && !dots.test(text) && !dots.test(hint) && !circles && !/^(more options|thêm tùy chọn)$/i.test(hint)) continue;
      const button = el.closest('button,[role="button"],[aria-haspopup="menu"],.z-btn') ?? el;
      if (button === row || !row.contains(button) || button.matches(':disabled,[aria-disabled="true"]') || typeof button.click !== "function") continue;
      buttons.add(button);
    }
    const choices = inner([...buttons]);
    return choices.length === 1 ? choices[0] : void 0;
  }
  function openDialogs() {
    const found = find(document, dialogs);
    for (const heading of inner(find(document, "div,span,h2,h3,strong").filter((e) => e.childElementCount < 3 && (clean(e.textContent ?? "") === genericTitle || communityTitle.test(clean(e.textContent ?? "")))))) {
      for (let p = heading.parentElement; p && p !== document.body; p = p.parentElement) {
        if (p.offsetWidth > 800 || p.offsetHeight > 650) break;
        if ((label(p).includes(genericBody) || communityBody.test(label(p))) && actions(p).length && label(p).includes("H\u1EE7y")) {
          found.push(p);
          break;
        }
      }
    }
    return inner([...new Set(found)]);
  }
  function switchState(box) {
    if (box instanceof HTMLInputElement) return box.indeterminate ? void 0 : box.checked;
    const state = box.getAttribute("aria-checked") ?? box.getAttribute("data-state");
    if (state === "true" || state === "checked" || state === "on") return true;
    if (state === "false" || state === "unchecked" || state === "off") return false;
    const rect = box.getBoundingClientRect();
    const rgb = getComputedStyle(box).backgroundColor.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
    if (!rgb || rect.width < 24 || rect.width > 65 || rect.height > 36 || rect.width < 1.4 * rect.height) return;
    const [, r, g, b] = rgb.map(Number);
    const thumbs = find(box, "*").filter((e) => {
      const t = e.getBoundingClientRect();
      return t.width >= 8 && t.width <= rect.height && Math.abs(t.height - t.width) < 2;
    });
    const centers = thumbs.map((e) => {
      const t = e.getBoundingClientRect();
      return (t.left + t.width / 2 - rect.left) / rect.width;
    });
    for (const pseudo of ["::before", "::after"]) {
      const style = getComputedStyle(box, pseudo);
      const width = parseFloat(style.width);
      if (style.content === "none" || style.position !== "absolute" || !(width >= 8 && width <= rect.height) || Math.abs(parseFloat(style.height) - width) > 2 || getComputedStyle(box).position === "static") continue;
      const left = parseFloat(style.left);
      const shift = style.transform === "none" ? 0 : new DOMMatrix(style.transform).m41;
      centers.push((left + shift + width / 2) / rect.width);
    }
    if (centers.length !== 1) return;
    const center = centers[0];
    if (center > 0.6 && center < 1 && b > r + 60 && b > g + 35) return true;
    if (center > 0 && center < 0.4 && Math.max(r, g, b) - Math.min(r, g, b) < 28) return false;
  }
  async function verify(dialog, name, tracked, community) {
    const body = clean(dialog.innerText);
    const exact = find(dialog, "b,strong,span,div,h3").some((e) => label(e) === name);
    const communityDialog = community && tracked && /^Rời (?:khỏi )?cộng đồng/i.test(body) && communityBody.test(body) && body.includes("H\u1EE7y") && actions(dialog).some((e) => communityTitle.test(label(e)));
    const generic = communityDialog || tracked && body.startsWith(genericTitle) && body.includes(genericBody) && body.includes("Ch\u1EC9 tr\u01B0\u1EDFng/ph\xF3 nh\xF3m bi\u1EBFt b\u1EA1n r\u1EDDi nh\xF3m") && body.includes("H\u1EE7y");
    if (!generic && !exact && !['"' + name + '"', "\u201C" + name + "\u201D"].some((n) => body.includes(n)))
      throw Error("Kh\xF4ng x\xE1c minh \u0111\u01B0\u1EE3c t\xEAn nh\xF3m trong h\u1ED9p tho\u1EA1i.");
    if (/trưởng nhóm|trưởng cộng đồng|chuyển quyền|giải tán/i.test(body)) throw Error("C\u1EA7n ki\u1EC3m tra quy\u1EC1n tr\u01B0\u1EDFng nh\xF3m.");
    if (communityDialog && !/im lặng/i.test(body) && !dialog.querySelector('input,[role="switch"],[role="checkbox"],[class*="switch" i],[class*="toggle" i]'))
      return { box: dialog, checked: true };
    const caption = one(inner(find(dialog, "label,span,div,p").filter((e) => /^(rời (khỏi )?(nhóm|cộng đồng) )?(trong )?im lặng$/i.test(label(e)))), "Kh\xF4ng x\xE1c minh \u0111\u01B0\u1EE3c ch\u1EBF \u0111\u1ED9 im l\u1EB7ng.");
    for (let p = caption; p; p = p.parentElement) {
      const boxes = Array.from(p.querySelectorAll('input[type="checkbox"],[role="checkbox"],[role="switch"]'));
      if (p instanceof HTMLLabelElement && p.control && !boxes.includes(p.control)) boxes.push(p.control);
      if (!boxes.length) {
        boxes.push(...find(p, "div,span,button,i").filter((e) => !e.textContent?.trim() && switchState(e) !== void 0));
      }
      if (!boxes.length && p === dialog) break;
      if (!boxes.length) continue;
      const box = one(inner(boxes), "C\xF3 nhi\u1EC1u t\xF9y ch\u1ECDn, kh\xF4ng th\u1EC3 x\xE1c \u0111\u1ECBnh \xF4 im l\u1EB7ng.");
      const checked = switchState(box);
      if (checked === void 0) throw Error("Kh\xF4ng x\xE1c \u0111\u1ECBnh \u0111\u01B0\u1EE3c tr\u1EA1ng th\xE1i c\xF4ng t\u1EAFc im l\u1EB7ng.");
      return { box, checked };
    }
    if (generic) return readSlider(dialog, caption);
    throw Error("Kh\xF4ng \u0111\u1ECDc \u0111\u01B0\u1EE3c tr\u1EA1ng th\xE1i \xF4 im l\u1EB7ng.");
  }
  async function readStable(dialog, name, tracked, check, report, community = false) {
    for (let attempt = 1; ; attempt++) {
      check();
      if (one(openDialogs(), "H\u1ED9p tho\u1EA1i \u0111\xE3 \u0111\u1ED5i.") !== dialog) throw Error("H\u1ED9p tho\u1EA1i \u0111\xE3 \u0111\u1ED5i.");
      try {
        const state = await verify(dialog, name, tracked(), community);
        check();
        if (one(openDialogs(), "H\u1ED9p tho\u1EA1i \u0111\xE3 \u0111\u1ED5i.") !== dialog || !dialog.contains(state.box))
          throw Error("H\u1ED9p tho\u1EA1i \u0111\xE3 \u0111\u1ED5i.");
        return state;
      } catch (error) {
        if (!(error instanceof UnstableSlider) || attempt >= 5) throw error;
        check();
        report("\u0110ang ch\u1EDD c\xF4ng t\u1EAFc \u1ED5n \u0111\u1ECBnh \u0111\u1EC3 \u0111\u1ECDc l\u1EA1i (" + (attempt + 1) + "/5).");
        await sleep(200);
      }
    }
  }
  async function inspectSwitch() {
    const dialog = one(openDialogs(), "H\xE3y m\u1EDF \u0111\xFAng m\u1ED9t h\u1ED9p tho\u1EA1i R\u1EDDi nh\xF3m tr\xEAn Zalo.");
    const state = await readStable(dialog, "__inspect_only__", () => true, () => {
    }, () => {
    });
    return state.checked ? "C\xF4ng t\u1EAFc im l\u1EB7ng \u0111ang B\u1EACT. Ch\u01B0a r\u1EDDi nh\xF3m." : "C\xF4ng t\u1EAFc im l\u1EB7ng \u0111ang T\u1EAET. Ch\u01B0a r\u1EDDi nh\xF3m.";
  }
  async function leave(groups, name, check, report) {
    let interrupted = false;
    const interrupt = (event) => {
      if (event.isTrusted) interrupted = true;
    };
    const guard = () => {
      check();
      if (interrupted) throw Error("C\xF3 thao t\xE1c kh\xE1c tr\xEAn Zalo. \u0110\xE3 d\u1EEBng \u0111\u1EC3 tr\xE1nh r\u1EDDi nh\u1EA7m nh\xF3m.");
    };
    const watch = () => {
      document.addEventListener("pointerdown", interrupt, true);
      document.addEventListener("keydown", interrupt, true);
    };
    try {
      await leaveRow(groups, name, guard, report, watch);
    } finally {
      document.removeEventListener("pointerdown", interrupt, true);
      document.removeEventListener("keydown", interrupt, true);
    }
  }
  async function leaveRow(groups, name, check, report, watch) {
    const { root, positions } = groups;
    const pos = positions.get(name);
    if (!root.isConnected || pos === void 0 || !Number.isFinite(pos) || openDialogs().length || actions(document).length)
      throw Error("H\xE3y \u0111\xF3ng menu ho\u1EB7c h\u1ED9p tho\u1EA1i \u0111ang m\u1EDF r\u1ED3i qu\xE9t l\u1EA1i.");
    root.scrollTop = Math.max(0, pos - root.clientHeight / 2);
    await sleep(350);
    check();
    const target = () => fullRow(one(rows(root).filter((r) => r.name === name), "Kh\xF4ng t\xECm th\u1EA5y duy nh\u1EA5t m\u1ED9t nh\xF3m kh\u1EDBp.").el, root);
    const row = target();
    for (const type of ["mouseover", "mouseenter", "mousemove"])
      row.dispatchEvent(new MouseEvent(type, { bubbles: type !== "mouseenter" }));
    await sleep(120);
    check();
    if (target() !== row) throw Error("Danh s\xE1ch \u0111\xE3 \u0111\u1ED5i. H\xE3y qu\xE9t l\u1EA1i.");
    const menu = menuButton(row);
    if (menu) {
      watch();
      menu.click();
    } else report("Trong 30 gi\xE2y, b\u1EA5m d\u1EA5u \u22EF b\xEAn ph\u1EA3i nh\xF3m \u201C" + name + "\u201D tr\xEAn Zalo. Ti\u1EC7n \xEDch s\u1EBD ti\u1EBFp t\u1EE5c t\u1EF1 \u0111\u1ED9ng.");
    const action = await waitFor(() => actions(document)[0], check, "MenuTimeout", menu ? 35 : 300).catch(async (error) => {
      if (error.message !== "MenuTimeout") throw error;
      check();
      if (openDialogs().length || target() !== row) throw Error("Giao di\u1EC7n \u0111\xE3 \u0111\u1ED5i.");
      const popups = () => find(document, '[role="menu"],[role="menuitem"],[class*="popover" i],[class*="context-menu" i]');
      if (popups().length || menu?.getAttribute("aria-expanded") === "true") {
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true }));
        await sleep(300);
        check();
        if (menu && row.contains(menu) && menu.getAttribute("aria-expanded") === "true" && !openDialogs().length)
          menu.click();
        await sleep(250);
      }
      check();
      if (popups().length || openDialogs().length || actions(document).length || menu?.getAttribute("aria-expanded") === "true")
        throw Error("Kh\xF4ng \u0111\xF3ng \u0111\u01B0\u1EE3c menu. \u0110\xE3 d\u1EEBng \u0111\u1EC3 tr\xE1nh ch\u1ECDn nh\u1EA7m.");
      throw new SkipItem("Kh\xF4ng th\u1EA5y m\u1EE5c r\u1EDDi nh\xF3m ho\u1EB7c c\u1ED9ng \u0111\u1ED3ng");
    });
    if (one(actions(document), "Menu kh\xF4ng r\xF5 r\xE0ng.") !== action || target() !== row || openDialogs().length)
      throw Error("Giao di\u1EC7n \u0111\xE3 \u0111\u1ED5i.");
    const community = communityTitle.test(label(action));
    action.click();
    report("\u0110ang ki\u1EC3m tra h\u1ED9p tho\u1EA1i c\u1EE7a \u201C" + name + "\u201D.");
    const dialog = await waitFor(() => openDialogs()[0], check, "Kh\xF4ng nh\u1EADn di\u1EC7n \u0111\u01B0\u1EE3c h\u1ED9p tho\u1EA1i r\u1EDDi nh\xF3m.");
    await sleep(250);
    check();
    const tracked = () => !!menu && target() === row && row.contains(menu);
    if (one(openDialogs(), "H\u1ED9p tho\u1EA1i \u0111\xE3 \u0111\u1ED5i.") !== dialog) throw Error("H\u1ED9p tho\u1EA1i \u0111\xE3 \u0111\u1ED5i.");
    const state = await readStable(dialog, name, tracked, check, report, community);
    check();
    if (target() !== row || !dialog.contains(state.box)) throw Error("Giao di\u1EC7n \u0111\xE3 \u0111\u1ED5i.");
    if (!state.checked) {
      report("\u0110ang b\u1EADt im l\u1EB7ng cho \u201C" + name + "\u201D.");
      if ("activate" in state) state.activate();
      else state.box.click();
    }
    await sleep(350);
    check();
    if (!(await readStable(dialog, name, tracked, check, report, community)).checked)
      throw Error("Ch\u01B0a b\u1EADt \u0111\u01B0\u1EE3c ch\u1EBF \u0111\u1ED9 im l\u1EB7ng.");
    check();
    if (target() !== row || one(openDialogs(), "H\u1ED9p tho\u1EA1i \u0111\xE3 \u0111\u1ED5i.") !== dialog) throw Error("Giao di\u1EC7n \u0111\xE3 \u0111\u1ED5i.");
    const text = one(actions(dialog), "Kh\xF4ng x\xE1c \u0111\u1ECBnh \u0111\u01B0\u1EE3c n\xFAt x\xE1c nh\u1EADn.");
    const confirm = text.closest('button,[role="button"],.z-btn') ?? text;
    if (!confirm || confirm.matches(':disabled,[aria-disabled="true"]')) throw Error("N\xFAt x\xE1c nh\u1EADn kh\xF4ng kh\u1EA3 d\u1EE5ng.");
    confirm.click();
    await waitFor(() => !visible(dialog) && !openDialogs().length && root.isConnected && !rows(root).some((r) => r.name === name), check, "\u0110\xE3 b\u1EA5m x\xE1c nh\u1EADn nh\u01B0ng ch\u01B0a r\xF5 k\u1EBFt qu\u1EA3. H\xE3y qu\xE9t l\u1EA1i.", 60);
  }
  var sleep, clean, lower, visible, find, label, menus, cards, names, dialogs, leaveText, SkipItem, genericTitle, genericBody, communityTitle, communityBody;
  var init_zalo = __esm({
    "src/zalo.ts"() {
      "use strict";
      init_slider();
      sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      clean = (s) => s.normalize("NFC").replace(/\s+/g, " ").trim();
      lower = (s) => clean(s).toLocaleLowerCase("vi");
      visible = (e) => !!e.getClientRects().length && getComputedStyle(e).visibility === "visible";
      find = (root, selector) => Array.from(root.querySelectorAll(selector)).filter(visible);
      label = (e) => clean(e.innerText || e.getAttribute("aria-label") || e.title || "");
      menus = '[aria-haspopup="menu"],[aria-label*="T\xF9y ch\u1ECDn"],[title*="T\xF9y ch\u1ECDn"],[title="Th\xEAm"],[class*="more" i],[class*="ellipsis" i],[data-id*="more" i],[class*="three-dot" i],[class*="icon-option" i],[data-id*="option" i]';
      cards = '[data-group-id],.group-item,.group-list-item,.group-card,.contact-group-item,[class*="group-item-container"]';
      names = '[data-group-name],.group-name,.group-item-name,.group-title,[class*="group-name"],[class*="groupName"]';
      dialogs = '[role="dialog"],[aria-modal="true"],.z-modal,.z-modal-dialog,.modal-dialog,.z-dialog';
      leaveText = /^rời (?:khỏi )?(?:nhóm|cộng đồng)(?: và xóa trò chuyện)?$/i;
      SkipItem = class extends Error {
      };
      genericTitle = "R\u1EDDi nh\xF3m v\xE0 x\xF3a tr\xF2 chuy\u1EC7n";
      genericBody = "B\u1EA1n s\u1EBD kh\xF4ng th\u1EC3 xem l\u1EA1i tin nh\u1EAFn trong nh\xF3m n\xE0y sau khi r\u1EDDi nh\xF3m.";
      communityTitle = /^Rời (?:khỏi )?cộng đồng(?: và xóa trò chuyện)?$/i;
      communityBody = /Bạn sẽ không thể xem lại tin nhắn trong cộng đồng này sau khi rời (?:cộng đồng|nhóm)\.?/i;
    }
  });

  // src/panel.ts
  var require_panel = __commonJS({
    "src/panel.ts"() {
      init_style();
      init_zalo();
      var host = document.createElement("div");
      host.id = "zbb-panel";
      var shadow = host.attachShadow({ mode: "closed" });
      shadow.innerHTML = "<style>" + style_default + `</style>
<main lang="vi">
<header>Zalo Bye Bye \xB7 0.1.7 <button id="close" aria-label="\u0110\xF3ng">\u2715</button></header>
<section>
<p>M\u1EDF Danh b\u1EA1 \u2192 Danh s\xE1ch nh\xF3m v\xE0 c\u1ED9ng \u0111\u1ED3ng. Gi\u1EEF nguy\xEAn tab khi ch\u1EA1y.</p>
<button id="scan">Qu\xE9t danh s\xE1ch nh\xF3m</button>
<b>T\u1EEB kh\xF3a trong t\xEAn nh\xF3m</b>
<textarea id="query" rows="2" placeholder="STI, D\u1EF1 \xE1n A"></textarea>
<p>Nh\u1EADp m\u1ED7i c\u1EE5m tr\xEAn m\u1ED9t d\xF2ng ho\u1EB7c ng\u0103n b\u1EB1ng d\u1EA5u ph\u1EA9y. Ch\u1EC9 c\u1EA7n kh\u1EDBp m\u1ED9t c\u1EE5m.</p>
<div class="row"><label><input id="all" type="checkbox">Ch\u1ECDn t\u1EA5t c\u1EA3 k\u1EBFt qu\u1EA3</label><b id="count"></b></div>
<div id="list"></div>
</section>
<footer>
<button id="inspect">\u0110\u1ECDc c\xF4ng t\u1EAFc \u0111ang m\u1EDF (kh\xF4ng r\u1EDDi)</button>
<p id="status" role="status">Ch\u1EC9 x\xE1c nh\u1EADn khi ki\u1EC3m tra \u0111\u01B0\u1EE3c t\xEAn nh\xF3m v\xE0 \xF4 im l\u1EB7ng. Qu\u1EA3n tr\u1ECB vi\xEAn v\u1EABn c\xF3 th\u1EC3 bi\u1EBFt b\u1EA1n \u0111\xE3 r\u1EDDi.</p>
<button id="go" disabled>R\u1EDDi trong im l\u1EB7ng</button>
<button id="stop" hidden>D\u1EEBng</button>
</footer>
</main>`;
      var get = (id) => shadow.getElementById(id);
      var query = get("query");
      var all = get("all");
      var list = get("list");
      var status = get("status");
      var go = get("go");
      var groups;
      var busy = false;
      var stopped = false;
      var reviewing = false;
      var selected = /* @__PURE__ */ new Set();
      function matches() {
        const terms = query.value.split(/[,\n;]+/).map(lower).filter(Boolean);
        return [...groups?.positions.keys() ?? []].filter((name) => !terms.length || terms.some((t) => lower(name).includes(t)));
      }
      function update() {
        const available = matches().filter((name) => Number.isFinite(groups?.positions.get(name)));
        all.disabled = busy || reviewing || !available.length;
        all.checked = !!available.length && available.length === selected.size;
        all.indeterminate = !!selected.size && !all.checked;
        go.disabled = busy || !selected.size;
        go.classList.toggle("warn", reviewing);
        go.textContent = (reviewing ? "X\xE1c nh\u1EADn r\u1EDDi " : "R\u1EDDi trong im l\u1EB7ng \xB7 ") + selected.size + " nh\xF3m";
      }
      function render() {
        list.replaceChildren();
        const filtered = matches();
        get("count").textContent = filtered.length + " / " + (groups?.positions.size ?? 0);
        for (const name of filtered) {
          if (reviewing && !selected.has(name)) continue;
          const label2 = document.createElement("label"), box = document.createElement("input");
          const duplicate = !Number.isFinite(groups?.positions.get(name));
          box.type = "checkbox";
          box.checked = selected.has(name);
          box.disabled = duplicate || busy || reviewing;
          box.onchange = () => {
            box.checked ? selected.add(name) : selected.delete(name);
            update();
          };
          label2.append(box, name + (duplicate ? " (tr\xF9ng t\xEAn)" : ""));
          list.append(label2);
        }
        get("stop").hidden = !busy && !reviewing;
        get("stop").textContent = busy ? "D\u1EEBng" : "Quay l\u1EA1i";
        get("inspect").hidden = busy || reviewing;
        query.disabled = get("scan").disabled = get("close").disabled = busy || reviewing;
        update();
      }
      function check() {
        if (stopped || document.hidden || !host.isConnected) throw Error("\u0110\xE3 d\u1EEBng.");
      }
      async function run(job) {
        busy = true;
        reviewing = stopped = false;
        render();
        try {
          await job();
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          status.textContent = (status.textContent?.startsWith("\u0110ang qu\xE9t") ? "" : status.textContent + "\n") + message;
        } finally {
          busy = false;
          render();
        }
      }
      get("close").onclick = () => host.remove();
      get("inspect").onclick = () => void run(async () => {
        status.textContent = "\u0110ang \u0111\u1ECDc c\xF4ng t\u1EAFc\u2026";
        status.textContent = await inspectSwitch();
      });
      get("stop").onclick = () => {
        if (busy) {
          stopped = true;
          return;
        }
        reviewing = false;
        status.textContent = "Ki\u1EC3m tra danh s\xE1ch \u0111\xE3 ch\u1ECDn.";
        render();
      };
      get("scan").onclick = () => {
        groups = void 0;
        selected.clear();
        status.textContent = "\u0110ang qu\xE9t\u2026";
        void run(async () => {
          groups = await scan(check, (size) => {
            status.textContent = "\u0110ang qu\xE9t\u2026 " + size + " t\xEAn nh\xF3m";
          });
          status.textContent = "\u0110\xE3 \u0111\u1ECDc " + groups.positions.size + " t\xEAn nh\xF3m. Nh\xF3m tr\xF9ng t\xEAn s\u1EBD b\u1ECB b\u1ECF qua.";
        });
      };
      query.oninput = () => {
        selected.clear();
        render();
      };
      all.onchange = () => {
        selected.clear();
        if (all.checked) {
          for (const name of matches()) if (Number.isFinite(groups?.positions.get(name))) selected.add(name);
        }
        render();
      };
      go.onclick = () => {
        if (!reviewing) {
          reviewing = true;
          status.textContent = "X\xE1c nh\u1EADn m\u1ED9t l\u1EA7n cho c\u1EA3 l\u01B0\u1EE3t. C\u1ED9ng \u0111\u1ED3ng m\u1EB7c \u0111\u1ECBnh r\u1EDDi im l\u1EB7ng. Zalo s\u1EBD x\xF3a tr\xF2 chuy\u1EC7n, b\u1EA1n kh\xF4ng th\u1EC3 xem l\u1EA1i tin nh\u1EAFn. Tr\u01B0\u1EDFng v\xE0 ph\xF3 nh\xF3m v\u1EABn bi\u1EBFt b\u1EA1n r\u1EDDi. Gi\u1EEF nguy\xEAn tab khi ch\u1EA1y.";
          render();
          list.scrollTop = 0;
          return;
        }
        const snapshot = groups;
        const queue = [...selected].sort((a, b) => snapshot.positions.get(b) - snapshot.positions.get(a));
        void run(async () => {
          host.style.left = "16px";
          const skipped = [];
          let sent = 0;
          try {
            for (const name of queue) {
              check();
              const report = (message) => {
                status.textContent = "\u0110\xE3 x\u1EED l\xFD " + sent + "/" + queue.length + " \xB7 B\u1ECF qua " + skipped.length + ". " + message;
              };
              report("\u0110ang ki\u1EC3m tra " + name);
              try {
                await leave(snapshot, name, check, report);
              } catch (error) {
                if (!(error instanceof SkipItem)) throw error;
                skipped.push(name + " \u2014 " + error.message);
                continue;
              }
              sent++;
              selected.delete(name);
              snapshot.positions.delete(name);
            }
            if (!skipped.length) groups = void 0;
            status.textContent = "Ho\xE0n t\u1EA5t. \u0110\xE3 g\u1EEDi y\xEAu c\u1EA7u r\u1EDDi " + sent + "/" + queue.length + ". " + (skipped.length ? "B\u1ECF qua " + skipped.length + " m\u1EE5c.\n" + skipped.join("\n") : "Qu\xE9t l\u1EA1i \u0111\u1EC3 ki\u1EC3m tra.");
          } finally {
            host.style.left = "";
          }
        });
      };
      if (!document.getElementById(host.id)) {
        document.documentElement.append(host);
        render();
      }
    }
  });
  require_panel();
})();
