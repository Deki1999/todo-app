// ----- state & storage -----
const STORAGE_KEY = "todo.items.v1";
let items = load();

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

let currentFilter = "all"; // all | active | done

// ----- render -----
function render() {
  list.innerHTML = "";
  const filtered = items.filter(it =>
    currentFilter === "all" ? true :
    currentFilter === "active" ? !it.done : it.done
  );

  for (const it of filtered) {
    const li = document.createElement("li");
    if (it.done) li.classList.add("done");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = it.done;
    checkbox.addEventListener("change", () => {
      it.done = checkbox.checked;
      save(); render(); updateCount();
    });

    const text = document.createElement("div");
    text.className = "text";
    text.textContent = it.text;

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
  const active = items.filter(i => !i.done).length;
  countEl.textContent = `${active} aktivnih • ${items.length} ukupno`;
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

filters.forEach(btn => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    render();
  });
});

clearDoneBtn.addEventListener("click", () => {
  items = items.filter(i => !i.done);
  save(); render(); updateCount();
});

// initial
render();