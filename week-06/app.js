"use strict";

let language = "en";
function local(en, tr) { return language === "tr" ? tr : en; }

document.querySelectorAll(".trace").forEach(container => {
  container.append(document.getElementById("trace-template").content.cloneNode(true));
});
const translatable = [...document.querySelectorAll("[data-tr]")].map(element => ({
  element, english: element.textContent
}));
const languageButtons = [...document.querySelectorAll("[data-language]")];
const sections = [...document.querySelectorAll(".lesson")];
const links = [...document.querySelectorAll(".nav a")];
const previous = document.getElementById("previous");
const next = document.getElementById("next");
let sectionIndex = 0;

function readInputs(lab) {
  const fn = lab.querySelector("select")?.value;
  if (fn && fn !== "list_sum") {
    const n = lab.querySelector("[name=n]").valueAsNumber;
    if (!Number.isInteger(n) || n < 0 || n > 8) {
      return {error: ["Enter an integer from 0 to 8.", "0 ile 8 arasında bir tam sayı girin."]};
    }
    return {fn, n};
  }

  const raw = lab.querySelector("[name=values]").value.trim();
  const items = raw ? raw.split(",").map(item => item.trim()) : [];
  const max = fn ? 8 : 12;
  if (items.length > max || items.some(item => !/^-?\d{1,3}$/.test(item))) {
    return {error: [
      `Use up to ${max} comma-separated integers from −999 to 999. Clear the field for an empty list.`,
      `−999 ile 999 arasında en fazla ${max} tam sayıyı virgülle ayırın. Boş liste için alanı temizleyin.`
    ]};
  }
  const values = items.map(Number);
  if (fn) return {fn, values};
  const target = lab.querySelector("[name=target]").valueAsNumber;
  if (!Number.isInteger(target) || Math.abs(target) > 999) {
    return {error: ["Enter an integer target from −999 to 999.", "Aranan değer −999 ile 999 arasında bir tam sayı olmalı."]};
  }
  if (lab.id === "binary-lab" && values.some((v, i) => i > 0 && v < values[i - 1])) {
    return {error: ["Sort the list in ascending order first. Otherwise we might discard the target.", "Önce listeyi küçükten büyüğe sıralayın. Aksi hâlde aranan değeri de eleyebiliriz."]};
  }
  return {values, target};
}

function drawCells(container, values, {left = 0, right = values.length - 1, index, found} = {}) {
  container.replaceChildren();
  if (!values.length) container.textContent = "[]";
  values.forEach((value, i) => {
    const cell = document.createElement("div");
    const label = document.createElement("small");
    label.textContent = `[${i}]`;
    cell.append(label, String(value));
    if (found?.includes(i)) cell.className = "found";
    else if (i === index) cell.className = "inspected";
    else if (i < left || i > right) cell.className = "discarded";
    container.append(cell);
  });
}

const matches = document.getElementById("matches");
function showMatches() {
  const {values, target, error} = readInputs(matches);
  matches.querySelector(".results").hidden = Boolean(error);
  matches.querySelector(".trace-status").textContent = error ? local(...error) : "";
  if (error) return;

  const found = [];
  values.forEach((value, i) => { if (value === target) found.push(i); });
  drawCells(matches.querySelector(".cells"), values, {found});
  const answers = [found.length ? "True" : "False", found.length, found[0] ?? -1, found.at(-1) ?? -1];
  matches.querySelectorAll(".answers code").forEach((element, i) => element.textContent = answers[i]);
}
matches.addEventListener("input", showMatches);
matches.hidden = false;

// Use the same function definitions as the static examples. Line numbers start at 1.
function definition(name) {
  return document.getElementById(name + "-code").textContent.split("\n\n")[0];
}

function stackTrace({fn, n, values}) {
  const list = fn === "list_sum";
  const multiply = fn === "factorial";
  const op = multiply ? "*" : "+";
  const call = i => list ? `list_sum(values, ${i})` : `${fn}(${i})`;
  const code = definition(fn) + "\n" + (list ? `values = [${values.join(", ")}]\n` : "") + `print(${call(list ? 0 : n)})`;
  const printLine = code.split("\n").length;
  const frames = [];
  const stack = [];
  function visit(i) {
    const base = list ? i === values.length : i === 0;
    stack.push(call(i));
    frames.push({line: 2, rows: [...stack], note: base
      ? ["Base case reached.", "Durma koşulu sağlandı."]
      : ["Check the base case.", "Durma koşulunu kontrol et."]});

    let result = multiply ? 1 : 0;
    if (base) {
      stack[stack.length - 1] += ` → ${result}`;
      frames.push({line: 3, rows: [...stack], note: ["Return the base value.", "Başlangıç değerini döndür."]});
    } else {
      const value = list ? values[i] : i;
      const next = list ? i + 1 : i - 1;
      stack[stack.length - 1] += ` → ${value} ${op} ?`;
      frames.push({line: 4, rows: [...stack], note: [`Wait for ${call(next)}.`, `${call(next)} çağrısının sonucunu bekle.`]});
      const rest = visit(next);
      result = multiply ? value * rest : value + rest;
      stack[stack.length - 1] = `${call(i)} → ${value} ${op} ${rest} = ${result}`;
      frames.push({line: 4, rows: [...stack], note: ["Use the returned value.", "Dönen değeri kullan."]});
    }
    stack.pop();
    return result;
  }
  const result = visit(list ? 0 : n);
  frames.push({line: printLine, rows: [], output: result, note: ["All calls have returned.", "Tüm çağrılar tamamlandı."]});
  return {code, frames};
}

function linearTrace({values, target}) {
  const code = `${definition("linear")}\nvalues = [${values.join(", ")}]\nprint(linear_search(values, ${target}))`;
  const frames = [];
  let checks = 0;
  for (let i = 0; i < values.length; i++) {
    const rows = [`target = ${target}`, `i = ${i}`, `values[i] = ${values[i]}`];
    frames.push({line: 3, index: i, left: i, rows, checks: ++checks,
      note: [`Does ${values[i]} equal ${target}?`, `${values[i]} ile ${target} eşit mi?`]});
    if (values[i] === target) {
      frames.push({line: 4, left: i, found: [i], rows, checks, output: i,
        note: ["Return the first matching index.", "İlk eşleşmenin indeksini döndür."]});
      return {code, frames};
    }
  }
  frames.push({line: 5, left: values.length, rows: [`target = ${target}`], checks, output: -1,
    note: ["No match in the list.", "Listede eşleşme yok."]});
  return {code, frames};
}

function binaryTrace({values, target}) {
  const code = `${definition("binary")}\nvalues = [${values.join(", ")}]\nprint(binary_search(values, ${target}))`;
  let left = 0;
  let right = values.length - 1;
  let checks = 0;
  const frames = [];
  const bounds = () => [`target = ${target}`, `left = ${left}, right = ${right}`];
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const value = values[mid];
    const rows = [...bounds(), `mid = ${mid}, values[mid] = ${value}`];
    frames.push({line: 5, rows, left, right, index: mid, checks,
      note: ["Find the middle index.", "Orta indeksi hesapla."]});
    checks++;
    if (value === target) {
      frames.push({line: 7, rows, left, right, found: [mid], checks, output: mid,
        note: ["Return the matching index.", "Eşleşen indeksi döndür."]});
      return {code, frames};
    }
    if (value < target) {
      left = mid + 1;
      frames.push({line: 9, left, right, rows: [...bounds(), `left = ${mid} + 1`], checks,
        note: [`${value} < ${target}. Discard indices up to ${mid}.`, `${value} < ${target}. ${mid} dahil soldaki indeksleri ele.`]});
    } else {
      right = mid - 1;
      frames.push({line: 11, left, right, rows: [...bounds(), `right = ${mid} - 1`], checks,
        note: [`${value} > ${target}. Discard indices from ${mid} onward.`, `${value} > ${target}. ${mid} dahil sağdaki indeksleri ele.`]});
    }
  }
  frames.push({line: 12, left, right, rows: bounds(), checks, output: -1,
    note: ["left > right. No items remain.", "left > right. Aralıkta eleman kalmadı."]});
  return {code, frames};
}

function mountTrace(id, build) {
  const lab = document.getElementById(id);
  const get = selector => lab.querySelector(selector);
  const isStack = id === "stack-lab";
  const lines = get(".code-lines");
  const state = get(".state");
  if (isStack) state.classList.add("stack");
  let input, frames, current, timer;

  function render() {
    const error = input.error;
    const done = current === frames.length - 1;
    const status = get(".trace-status");
    get(".trace-layout").hidden = Boolean(error);
    get(".back").disabled = get(".reset").disabled = current === 0;
    get(".play").disabled = get(".finish").disabled = get(".step").disabled = Boolean(error) || done;
    get(".play").textContent = timer ? local("Pause", "Duraklat") : local("Run", "Çalıştır");
    get(".progress").textContent = error ? "" : `${current + 1} / ${frames.length}`;
    status.classList.toggle("error", Boolean(error));
    if (error) {
      status.textContent = local(...error);
      return;
    }
    const frame = frames[current];
    status.textContent = local(...frame.note);
    for (const item of lines.children) item.classList.toggle("current", item === lines.children[frame.line - 1]);
    if (isStack) {
      get(".state-title").textContent = local("Call stack · depth ", "Çağrı yığını · derinlik ") + frame.rows.length;
    } else {
      get(".state-title").textContent = local("Items checked · ", "Kontrol edilen eleman sayısı · ") + frame.checks;
      drawCells(get(".cells"), input.values, frame);
    }
    state.replaceChildren();
    for (const row of frame.rows) {
      const item = document.createElement("div");
      item.textContent = row;
      state.append(item);
    }
    get(".output code").textContent = frame.output ?? "—";
  }

  function pause() {
    clearInterval(timer);
    timer = null;
    get(".play").textContent = local("Run", "Çalıştır");
  }
  function reset() {
    pause();
    if (isStack) {
      const list = get("select").value === "list_sum";
      get("[name=n]").parentElement.hidden = list;
      get("[name=values]").parentElement.hidden = !list;
    }
    current = 0;
    input = readInputs(lab);
    frames = [];
    lines.replaceChildren();
    if (!input.error) {
      const trace = build(input);
      frames = trace.frames;
      for (const line of trace.code.split("\n")) {
        const item = document.createElement("li");
        item.textContent = line;
        lines.append(item);
      }
    }
    render();
  }
  function move(index) {
    current = index;
    if (current === frames.length - 1) pause();
    render();
  }
  get(".back").onclick = () => { pause(); move(current - 1); };
  get(".step").onclick = () => { pause(); move(current + 1); };
  get(".finish").onclick = () => move(frames.length - 1);
  get(".reset").onclick = reset;
  get(".play").onclick = () => {
    if (timer) { pause(); return; }
    timer = setInterval(() => move(current + 1), 1050);
    move(current + 1);
  };
  lab.addEventListener("input", reset);
  lab.hidden = false;
  reset();
  return {render, pause};
}

const traces = [
  mountTrace("stack-lab", stackTrace),
  mountTrace("linear-lab", linearTrace),
  mountTrace("binary-lab", binaryTrace)
];

const growth = document.getElementById("growth");
function drawGrowth() {
  const n = Number(document.getElementById("size").value);
  const showPairs = document.getElementById("include-pairs").checked;
  const max = showPairs ? 1024 : 32;
  const x = i => 42 + (i - 1) * 13;
  const y = count => 204 - (count / max) * 190;
  const series = [i => 1, i => Math.floor(Math.log2(i)), i => i, i => i * i];
  document.getElementById("size-value").value = n;
  const plot = document.getElementById("plot");
  plot.replaceChildren();
  function add(tag, attributes, text = "") {
    const node = document.createElementNS(plot.namespaceURI, tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    node.textContent = text;
    plot.append(node);
  }
  for (let i = 0; i <= max; i += max / 4) {
    add("line", {x1: x(1), y1: y(i), x2: x(32), y2: y(i)});
    add("text", {x: 34, y: y(i) + 5, "text-anchor": "end"}, i);
  }
  for (const i of [1, 8, 16, 24, 32]) add("text", {x: x(i), y: 227, "text-anchor": "middle"}, i);
  add("text", {x: 466, y: 227}, "n");
  add("line", {x1: x(n), y1: 8, x2: x(n), y2: y(0), class: "marker"});

  growth.querySelectorAll(".counts > div").forEach((row, index) => {
    const count = series[index];
    row.querySelector("output").value = count(n);
    const visible = index < 3 || showPairs;
    row.classList.toggle("off", !visible);
    if (!visible) return;
    const points = [];
    for (let i = 1; i <= 32; i++) points.push(`${x(i)},${y(count(i))}`);
    const color = getComputedStyle(row).getPropertyValue("--series");
    add("polyline", {points: points.join(" "), stroke: color});
    add("circle", {cx: x(n), cy: y(count(n)), r: 5, fill: color});
  });
}
growth.hidden = false;
growth.addEventListener("input", drawGrowth);
drawGrowth();

function positionLabel() {
  document.getElementById("position").textContent = local("Section ", "Bölüm ") + (sectionIndex + 1) + " / " + sections.length;
}
function setLanguage(value) {
  language = value === "tr" ? "tr" : "en";
  document.documentElement.lang = language;
  translatable.forEach(({element, english}) => {
    element.textContent = local(english, element.dataset.tr);
  });
  document.querySelector(".nav").setAttribute("aria-label", local("Lesson sections", "Ders bölümleri"));
  languageButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.language === language)));
  showMatches();
  traces.forEach(trace => trace.render());
  positionLabel();
  try { localStorage.setItem("algorithm101-language", language); } catch { /* Storage is optional. */ }
}
function showSection(focus = false) {
  const index = sections.findIndex(section => "#" + section.id === location.hash);
  sectionIndex = Math.max(0, index);
  sections.forEach((section, i) => section.classList.toggle("active", i === sectionIndex));
  links.forEach((link, i) => {
    if (i === sectionIndex) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  previous.disabled = sectionIndex === 0;
  next.disabled = sectionIndex === sections.length - 1;
  positionLabel();
  traces.forEach(trace => trace.pause());
  if (focus) {
    links[sectionIndex].scrollIntoView({block: "nearest", inline: "nearest"});
    window.scrollTo(0, 0);
    sections[sectionIndex].querySelector("h1,h2").focus({preventScroll: true});
  }
}

previous.addEventListener("click", () => { location.hash = sections[sectionIndex - 1].id; });
next.addEventListener("click", () => { location.hash = sections[sectionIndex + 1].id; });
window.addEventListener("hashchange", () => showSection(true));
document.addEventListener("visibilitychange", () => { if (document.hidden) traces.forEach(trace => trace.pause()); });
document.querySelector(".skip").addEventListener("click", event => {
  event.preventDefault();
  document.getElementById("main").focus();
});
languageButtons.forEach(button => {
  button.disabled = false;
  button.addEventListener("click", () => setLanguage(button.dataset.language));
});

let saved = "en";
try { saved = localStorage.getItem("algorithm101-language") || "en"; } catch { /* Use English by default. */ }
document.body.classList.add("enhanced");
document.querySelector(".lesson-footer").hidden = false;
showSection();
setLanguage(saved);
