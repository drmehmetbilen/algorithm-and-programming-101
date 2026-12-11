"use strict";

// Each frame represents a highlighted statement in the adjacent Python program.
function parkingTrace({hours, rate}) {
  const fee = hours * rate;
  const code = `def parking_fee(hours, hourly_rate):
    return hours * hourly_rate

fee = parking_fee(${hours}, ${rate})
print(fee)`;
  const local = `parking_fee(hours=${hours}, hourly_rate=${rate})`;
  return {code, frames: [
    [1, "module"],
    [4, "module → parking_fee"],
    [2, local + "\nreturn " + fee],
    [4, "module\nfee = " + fee],
    [5, "module\nfee = " + fee, String(fee)]
  ]};
}

function receiptTrace({mode, quantity}) {
  const amount = 12 * quantity;
  const returnsValue = mode === "return";
  const result = returnsValue ? String(amount) : "None";
  const code = `def receipt(quantity):
    amount = 12 * quantity
    ${returnsValue ? "return amount" : "print(amount)"}

result = receipt(${quantity})
print(result)`;
  const called = `receipt(quantity=${quantity})`;
  const locals = called + "\namount = " + amount;
  const output = returnsValue ? "" : String(amount);
  const finalOutput = returnsValue ? result : output + "\n" + result;
  return {code, frames: [
    [1, "module"],
    [5, "module → receipt"],
    [2, locals],
    [3, locals + "\nreturn " + result, output],
    [5, "module\nresult = " + result, output],
    [6, "module\nresult = " + result, finalOutput]
  ]};
}

function scoresTrace({groupA, groupB, placement}) {
  const inside = placement === "inside";
  const literal = scores => "[" + scores.join(", ") + "]";
  const code = `def count_passing(scores, pass_mark):
    count = 0
    for score in scores:
        if score >= pass_mark:
            count += 1
${inside ? "        " : "    "}return count

a = count_passing(${literal(groupA)}, 60)
b = count_passing(${literal(groupB)}, 85)
print(a, b)`;
  const frames = [[1, "module"]];
  const bindings = [];
  function call(scores, mark, name, line) {
    const scope = `count_passing(scores=${literal(scores)}, pass_mark=${mark})`;
    let count = 0;
    frames.push([line, "module → count_passing"], [2, scope + "\ncount = 0"]);
    for (const score of scores) {
      const state = scope + "\nscore = " + score + "\ncount = ";
      frames.push([3, state + count], [4, state + count]);
      if (score >= mark) {
        count++;
        frames.push([5, state + count]);
      }
      if (inside) break;
    }
    const result = inside && scores.length === 0 ? "None" : String(count);
    // An empty loop with the return inside it falls off the end of the body.
    if (result !== "None") frames.push([6, scope + "\nreturn " + result]);
    bindings.push(name + " = " + result);
    frames.push([line, ["module", ...bindings].join("\n")]);
    return result;
  }
  const a = call(groupA, 60, "a", 8);
  const b = call(groupB, 85, "b", 9);
  frames.push([10, ["module", ...bindings].join("\n"), a + " " + b]);
  return {code, frames};
}

function boxesTrace({cups, price}) {
  const boxes = Math.ceil(cups / 4);
  const cost = boxes * price;
  const code = `def boxes_needed(cups):
    return (cups + 3) // 4

def packing_cost(cups, box_price):
    boxes = boxes_needed(cups)
    return boxes * box_price

cost = packing_cost(${cups}, ${price})
print(cost)`;
  const packing = `packing_cost(cups=${cups}, box_price=${price})`;
  return {code, frames: [
    [1, "module"], [4, "module"],
    [8, "module → packing_cost"],
    [5, packing + "\n→ boxes_needed"],
    [2, `packing_cost → boxes_needed(cups=${cups})\nreturn ${boxes}`],
    [5, packing + "\nboxes = " + boxes],
    [6, packing + "\nreturn " + cost],
    [8, "module\ncost = " + cost],
    [9, "module\ncost = " + cost, String(cost)]
  ]};
}

function rentalTrace({minutes, formula}) {
  const options = {
    all: ["minutes * 2", minutes * 2],
    paid: ["max(0, minutes - 10) * 2", Math.max(0, minutes - 10) * 2],
    negative: ["(minutes - 10) * 2", (minutes - 10) * 2]
  };
  const [expression, amount] = options[formula];
  const expected = Math.max(0, minutes - 10) * 2;
  const code = `def rental_fee(minutes):
    return ${expression}

fee = rental_fee(${minutes})
print(fee)`;
  return {code, frames: [
    [1, "module"], [4, "module → rental_fee"],
    [2, `rental_fee(minutes=${minutes})\nreturn ${amount}`],
    [4, "module\nfee = " + amount], [5, "module\nfee = " + amount, String(amount)]
  ], expected};
}

let language = "en";
function local(en, tr) { return language === "tr" ? tr : en; }

const translatable = [...document.querySelectorAll("[data-tr]")].map(element => ({
  element, english: element.textContent
}));
const languageButtons = [...document.querySelectorAll("[data-language]")];
const sections = [...document.querySelectorAll(".lesson")];
const links = [...document.querySelectorAll(".nav a")];
const previous = document.getElementById("previous");
const next = document.getElementById("next");
let sectionIndex = 0;

function mountPrediction(node) {
  const input = document.createElement("textarea");
  input.rows = 2;
  input.spellcheck = false;
  input.setAttribute("autocapitalize", "off");
  const labelText = document.createElement("span");
  const label = document.createElement("label");
  label.className = "field";
  label.append(labelText, input);
  const button = document.createElement("button");
  button.type = "button";
  const status = document.createElement("p");
  status.setAttribute("role", "status");
  node.append(label, button, status);
  let checked = false;
  function render() {
    labelText.textContent = local("Predict the printed lines", "Ekrana yazılacak satırları tahmin edin");
    button.textContent = local("Check output", "Çıktıyı kontrol et");
    status.textContent = "";
    if (!checked) return;
    if (!input.value.trim()) {
      status.textContent = local("Enter your prediction first.", "Önce tahmininizi yazın.");
    } else if (input.value.trimEnd() === node.dataset.output) {
      status.textContent = local("Correct.", "Doğru.");
    } else {
      status.textContent = local("Compare the values and their line order.", "Değerleri ve satır sırasını kontrol edin.");
    }
  }
  button.addEventListener("click", () => { checked = true; render(); });
  input.addEventListener("input", () => { checked = false; render(); });
  return render;
}

function readArguments(fields) {
  const values = {};
  for (const field of fields) {
    if (field.type === "number") {
      if (!field.value || !field.checkValidity() || !Number.isSafeInteger(field.valueAsNumber)) return null;
      values[field.name] = field.valueAsNumber;
    } else if (field.type === "text") {
      const text = field.value.trim();
      const items = text ? text.split(",").map(item => item.trim()) : [];
      if (items.length > 8 || items.some(item => !/^\d+$/.test(item) || Number(item) > 100)) return null;
      values[field.name] = items.map(Number);
    } else {
      values[field.name] = field.value;
    }
  }
  return values;
}

function mountTrace(id, build) {
  const lab = document.getElementById(id + "-lab");
  const fields = [...lab.querySelectorAll("input,select")];
  const lines = lab.querySelector(".code-lines");
  const state = lab.querySelector(".locals");
  const output = lab.querySelector(".stdout");
  const status = lab.querySelector(".trace-status");
  const controls = lab.querySelector(".controls");
  const buttons = {};
  for (const action of ["back", "step", "run", "finish", "reset"]) {
    const button = document.createElement("button");
    button.type = "button";
    if (action === "step") button.className = "primary";
    buttons[action] = button;
    controls.append(button);
  }

  let program, cursor = -1, timer = null;
  function render() {
    const frame = program?.frames[cursor];
    const last = program && cursor === program.frames.length - 1;
    Array.from(lines.children).forEach((line, index) => {
      const active = index + 1 === frame?.[0];
      line.classList.toggle("current", active);
      if (active) line.setAttribute("aria-current", "step");
      else line.removeAttribute("aria-current");
    });
    state.textContent = frame?.[1] ?? "—";
    output.textContent = frame?.[2] || "—";
    buttons.back.textContent = local("Back", "Geri");
    buttons.step.textContent = local("Step", "Adım");
    buttons.run.textContent = timer ? local("Pause", "Duraklat") : local("Run", "Çalıştır");
    buttons.finish.textContent = local("Show result", "Sonucu göster");
    buttons.reset.textContent = local("Reset", "Sıfırla");
    buttons.back.disabled = cursor < 0;
    buttons.run.disabled = buttons.step.disabled = buttons.finish.disabled = !program || last;
    status.classList.toggle("error", !program);
    if (!program) {
      status.textContent = id === "scores"
        ? local("Enter up to 8 scores from 0 to 100, separated by commas, or leave the class empty.", "0–100 arasında en fazla 8 puanı virgülle ayırın veya sınıfı boş bırakın.")
        : local("Enter whole numbers within the limits shown.", "Belirtilen aralıkta tam sayılar girin.");
    } else {
      status.textContent = local("Step ", "Adım ") + (cursor + 1) + " / " + program.frames.length;
      if (last && program.expected !== undefined) {
        status.textContent += output.textContent === String(program.expected)
          ? local(" · Matches the rule for this input.", " · Bu girdi için sonuç kurala uygun.")
          : local(" · Expected fee: ", " · Beklenen ücret: ") + program.expected;
      }
    }
  }
  function stop() { clearInterval(timer); timer = null; }
  function pause() { stop(); render(); }
  function move(position) { stop(); cursor = position; render(); }
  function step() {
    cursor++;
    if (cursor === program.frames.length - 1) stop();
    render();
  }
  function reset() {
    stop();
    const args = readArguments(fields);
    program = args ? build(args) : null;
    cursor = -1;
    lines.replaceChildren();
    for (const source of (program?.code || "# Enter valid inputs.").split("\n")) {
      const line = document.createElement("li");
      line.textContent = source;
      lines.append(line);
    }
    render();
  }
  buttons.back.addEventListener("click", () => move(cursor - 1));
  buttons.step.addEventListener("click", () => move(cursor + 1));
  buttons.finish.addEventListener("click", () => move(program.frames.length - 1));
  buttons.reset.addEventListener("click", reset);
  buttons.run.addEventListener("click", () => {
    if (timer) { pause(); return; }
    timer = setInterval(step, 750);
    step();
  });
  fields.forEach(field => field.addEventListener("input", reset));
  lab.hidden = false;
  reset();
  return {render, pause};
}

const predictions = [...document.querySelectorAll(".prediction")].map(mountPrediction);
const traces = [
  mountTrace("parking", parkingTrace), mountTrace("receipt", receiptTrace),
  mountTrace("scores", scoresTrace), mountTrace("boxes", boxesTrace), mountTrace("rental", rentalTrace)
];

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
  predictions.forEach(render => render());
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
