// @ts-nocheck

// ----- state & storage -----
const STORAGE_KEY = "todo.items.v1";
let items = load();
let sortActiveFirst = false; // aktivni gore kada je true

// ----- storage helpers -----
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}
function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
}

// ----- elements -----
const form = document.querySelector("#form");
const input = document.querySelector("#input");
const list = document.querySelector("#list");
const filters = document.querySelectorAll(".filters button");
const countEl = document.querySelector("#count");
const clearDoneBtn = document.querySelector("#clearDone");
const sortBtn = document.querySelector("#sortBtn");

// obavezni elementi – bacimo jasnu grešku ako fale
if (!form) throw new Error("Nedostaje #form u HTML-u");
if (!input) throw new Error("Nedostaje #input u HTML-u");
if (!list) throw new Error("Nedostaje #list u HTML-u");
if (!countEl) throw new Error("Nedostaje #count u HTML-u");
if (!clearDoneBtn) throw new Error("Nedostaje #clearDone u HTML-u");

let currentFilter = "all"; // all | active | done

// ----- edit helper -----
function startEdit(item, li, textEl) {
  li.classList.add("editing");
  const edit = document.createElement("input");
  edit.type = "text";
  edit.value = item.text;
  edit.setAttribute("aria-label", "Izmeni zadatak");

  li.replaceChild(edit, textEl);
  edit.focus();
  edit.select();

  const cancel = () => {
    li.classList.remove("editing");
    render();
  };

  const commit = () => {
    const val = edit.value.trim();
    if (!val) {
      items = items.filter(x => x.id !== item.id);
    } else {
      item.text = val;
    }
    save(); render(); updateCount();
  };

  edit.addEventListener("keydown", (e) => {
    if (e.key === "Enter") commit();
    if (e.key === "Escape") cancel();
  });
  edit.addEventListener("blur", commit);
}

// ----- render -----
function render() {
  list.innerHTML = "";

  // kopija zbog sortiranja bez mutiranja originala
  let view = [...items];

  if (sortActiveFirst) {
    // nedovršeni (done=false) gore
    view.sort((a, b) => Number(a.done) - Number(b.done));
  }

  // filtriranje
  const filtered = view.filter(it =>
    currentFilter === "all" ? true :
    currentFilter === "active" ? !it.done : it.done
  );

  for (const it of filtered) {
    const li = document.createElement("li");
    if (it.done) li.classList.add("done");

    // checkbox
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = it.done;
    checkbox.addEventListener("change", () => {
      it.done = checkbox.checked;
      save(); render(); updateCount();
    });

    // tekst (dvoklik za edit)
    const text = document.createElement("div");
    text.className = "text";
    text.textContent = it.text;
    text.addEventListener("dblclick", () => startEdit(it, li, text));

    // obriši
    const del = document.createElement("button");
    del.className = "item-btn";
    del.textContent = "Obriši";
    del.addEventListener("click", () => {
      items = items.filter(x => x.id !== it.id);
      save(); render(); updateCount();
    });

    li.append(checkbox, text, del);
    list.appendChild(li);
  }

  updateFilterUI();
  updateCount();
}

function updateFilterUI() {
  filters.forEach(b => b.classList.toggle("active", b.dataset.filter === currentFilter));
}

function updateCount() {
  const total = items.length;
  const done = items.filter(i => i.done).length;
  const active = total - done;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  countEl.textContent = `${active} aktivnih • ${total} ukupno • ${pct}% urađeno`;
}

// ----- events -----
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = (input.value || "").trim();
  if (!text) return;
  items.unshift({ id: crypto.randomUUID(), text, done: false });
  input.value = "";
  save(); render(); updateCount();
});

// ESC briše unos (opciono)
input.addEventListener("keydown", (e) => {
  if (e.key === "Escape") input.value = "";
});

// filteri
filters.forEach(btn => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    render();
  });
});

// obriši završene
clearDoneBtn.addEventListener("click", () => {
  items = items.filter(i => !i.done);
  save(); render(); updateCount();
});

// sortiranje aktivnih gore
if (sortBtn) {
  sortBtn.addEventListener("click", () => {
    sortActiveFirst = !sortActiveFirst;
    sortBtn.textContent = sortActiveFirst ? "Sort: aktivni gore ✓" : "Sort: aktivni gore";
    render();
  });
}

// ----- initial -----
render();
