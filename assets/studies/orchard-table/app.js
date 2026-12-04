(function () {
  const { packs, allowance } = JSON.parse(
      document.getElementById("inventory-data").textContent,
    ),
    get = (id) => document.getElementById(id),
    key = "orchard-table.current-bag.v1";
  const bag = {};
  let stored = {},
    saveOK = true;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed))
          stored = parsed;
      } catch {
        /* An incomplete save starts a new bag. */
      }
    }
  } catch {
    saveOK = false;
  }
  const tint = [
    "#d2dfba",
    "#c1d3a8",
    "#edd1b4",
    "#e3dfbf",
    "#ccdbbf",
    "#e8c7b7",
  ];
  packs.forEach((p, i) => {
    bag[p.id] = Math.max(
      0,
      Math.min(p.stock, Number.isInteger(stored[p.id]) ? stored[p.id] : 0),
    );
    const e = document.createElement("article");
    e.className = "card";
    e.innerHTML =
      '<div class="plate" style="--tint:' +
      tint[i] +
      '"><canvas aria-hidden="true"></canvas><span class="price">' +
      p.tokens +
      " " +
      (p.tokens === 1 ? "TOKEN" : "TOKENS") +
      '</span></div><div class="body"><h3>' +
      p.name +
      '</h3><div class="size">' +
      p.size +
      '</div><div class="bottom"><span class="stock"></span><button id="add-' +
      p.id +
      '" aria-label="Add ' +
      p.name +
      " " +
      p.size +
      '">+ Add</button></div></div>';
    get("cards").append(e);
    drawProduce(e.querySelector("canvas"), p.id);
    e.querySelector("button").onclick = () => change(p, 1);
  });
  function change(p, n) {
    const focus = document.activeElement.id;
    bag[p.id] = Math.max(0, Math.min(p.stock, bag[p.id] + n));
    try {
      localStorage.setItem(key, JSON.stringify(bag));
      saveOK = true;
    } catch {
      saveOK = false;
    }
    paint();
    const target = get(focus);
    if (target && !target.disabled) target.focus({ preventScroll: true });
    else if (focus.startsWith("add-")) {
      const next = [...get("cards").querySelectorAll("button:enabled")];
      (
        next.find(
          (b) =>
            get(focus).compareDocumentPosition(b) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        ) ||
        next[0] ||
        get("bagTab")
      ).focus({ preventScroll: true });
    } else
      (
        get("minus-" + p.id) ||
        get("entries").querySelector("button") ||
        (matchMedia("(max-width:700px)").matches
          ? get("invTab")
          : get("add-" + p.id))
      ).focus({ preventScroll: true });
    get("status").textContent =
      p.name +
      ", " +
      p.size +
      ", " +
      bag[p.id] +
      " in bag. " +
      get("balance").textContent +
      " " +
      get("unit").textContent;
  }
  function paint() {
    let cost = 0,
      count = 0;
    get("entries").replaceChildren();
    packs.forEach((p) => {
      let qty = bag[p.id],
        left = p.stock - qty;
      const add = get("add-" + p.id);
      add.disabled = !left;
      add.textContent = left ? "+ Add" : "All in bag";
      add.previousElementSibling.textContent = left + " in stock";
      if (!qty) return;
      count += qty;
      cost += p.tokens * qty;
      const row = document.createElement("div");
      row.className = "entry";
      row.innerHTML =
        '<div class="row"><b>' +
        p.name +
        "</b><span>" +
        qty * p.tokens +
        " tk</span></div><small>" +
        p.size +
        " · " +
        p.tokens +
        (p.tokens === 1 ? " token each" : " tokens each") +
        '</small><div class="edit"><button>−</button><output>' +
        qty +
        '</output><button>+</button><button class="remove">Remove</button></div>';
      get("entries").append(row);
      row.querySelectorAll("button").forEach((b, i) => {
        b.id = ["minus-", "plus-", "remove-"][i] + p.id;
        b.setAttribute(
          "aria-label",
          ["Decrease", "Increase", "Remove"][i] + " " + p.name + " " + p.size,
        );
        b.disabled = i === 1 && !left;
        b.onclick = () => change(p, [-1, 1, -qty][i]);
      });
    });
    if (!count)
      get("entries").innerHTML =
        '<div class="empty"><svg viewBox="0 0 60 55" aria-hidden="true" fill="none" stroke="#73816a" stroke-width="1.8" stroke-linejoin="round"><path d="M12 23h37l-4 26H16zM19 24c0-25 24-25 24 0M9 23h43v5H9zM20 32l2 13m5-13 1 13m6-13-1 13m8-13-2 13"/></svg><b>Your bag is empty</b><span>Add a pack from the inventory.</span></div>';
    const left = allowance - cost;
    get("balance").textContent = Math.abs(left);
    get("unit").textContent =
      (Math.abs(left) === 1 ? "token" : "tokens") +
      (left < 0 ? " over" : " left");
    get("bag").classList.toggle("over", left < 0);
    get("packs").textContent = count + " " + (count === 1 ? "pack" : "packs");
    get("navCount").textContent =
      "· " + Math.abs(left) + (left < 0 ? " over" : " left");
    get("used").textContent = cost + " of " + allowance + " tokens used";
    get("meter").innerHTML = Array.from(
      { length: allowance },
      (_, i) => '<i class="' + (i < cost ? "on" : "") + '"></i>',
    ).join("");
    get("saved").textContent = saveOK
      ? "✓  Bag saved on this device"
      : "Storage unavailable · keep this tab open";
  }
  function view(b, jump = false) {
    document.body.classList.toggle("bagView", b);
    get("bagTab").setAttribute("aria-pressed", String(b));
    get("invTab").setAttribute("aria-pressed", String(!b));
    if (jump && !matchMedia("(max-width:700px)").matches)
      get(b ? "bag" : "inventory").scrollIntoView({ block: "nearest" });
    else window.scrollTo(0, 0);
  }
  get("invTab").onclick = () => view(false, true);
  get("bagTab").onclick = () => view(true, true);
  view(false);
  paint();
})();
