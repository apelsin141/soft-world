(function () {
  var CART_KEY = "mm-cart";
  var THEME_KEY = "mm-theme";
  var CODE_KEY = "mm-order-code";

  var CATALOG_PRICES = {
    "chair": { title: "Перетяжка стула", price: 1200, unit: "шт" },
    "pouf": { title: "Перетяжка пуфа или банкетки", price: 1800, unit: "шт" },
    "armchair": { title: "Перетяжка кресла", price: 4500, unit: "шт" },
    "sofa-straight": { title: "Перетяжка прямого дивана", price: 9500, unit: "ед." },
    "sofa-corner": { title: "Перетяжка углового дивана", price: 14500, unit: "ед." },
    "kitchen-corner": { title: "Перетяжка кухонного уголка", price: 6500, unit: "ед." },
    "headboard": { title: "Перетяжка изголовья кровати", price: 7500, unit: "ед." },
    "bed-full": { title: "Перетяжка кровати целиком", price: 12500, unit: "ед." },
    "ppu-seat": { title: "Замена наполнителя (ППУ) сиденья", price: 3200, unit: "усл." },
    "ppu-sofa": { title: "Полная замена ППУ дивана", price: 5800, unit: "усл." },
    "frame-repair": { title: "Ремонт каркаса и усиление", price: 2500, unit: "усл." },
    "mechanism": { title: "Замена или ремонт механизма", price: 3500, unit: "усл." },
    "springs": { title: "Замена пружинного блока", price: 4200, unit: "усл." },
    "legs": { title: "Фурнитура и заглушки на ножки", price: 900, unit: "компл." },
    "custom-bed": { title: "Кровать с мягким изголовьем на заказ", price: 28000, unit: "ед." },
    "custom-sofa": { title: "Диван по индивидуальным размерам", price: 38000, unit: "ед." },
    "custom-chair": { title: "Кресло на заказ", price: 14000, unit: "шт" },
    "custom-chairs": { title: "Кухонные стулья на заказ (комплект 4 шт)", price: 22000, unit: "компл." }
  };

  var FURNITURE_TYPES = [
    { id: "chair", name: "Стул", base: 1200, note: "от 1 200 ₽" },
    { id: "pouf", name: "Пуф / банкетка", base: 1800, note: "от 1 800 ₽" },
    { id: "armchair", name: "Кресло", base: 4500, note: "от 4 500 ₽" },
    { id: "sofa-straight", name: "Прямой диван", base: 9500, note: "от 9 500 ₽" },
    { id: "sofa-corner", name: "Угловой диван", base: 14500, note: "от 14 500 ₽" },
    { id: "kitchen-corner", name: "Кухонный уголок", base: 6500, note: "от 6 500 ₽" },
    { id: "headboard", name: "Изголовье / кровать", base: 7500, note: "от 7 500 ₽" }
  ];

  var FABRIC_TYPES = [
    { id: "velour", name: "Велюр", mult: 1.0, desc: "Мягкий бархатистый ворс, глубокий цвет" },
    { id: "matting", name: "Рогожка", mult: 1.05, desc: "Рельефное переплетение, спокойная фактура" },
    { id: "ecoleather", name: "Экокожа", mult: 1.12, desc: "Матовая поверхность, простой уход" },
    { id: "anticlaw", name: "Антикоготь", mult: 1.18, desc: "Плотный флок для домов с питомцами" },
    { id: "jacquard", name: "Жаккард", mult: 1.15, desc: "Износостойкое плотное плетение" }
  ];

  var SWATCHES = [
    { id: "graphite", name: "Графит", hex: "#373a40", shade: "#25282d", light: "#4d525a" },
    { id: "sand", name: "Тёплый песок", hex: "#c7b69e", shade: "#a8957b", light: "#dbd0be" },
    { id: "sage", name: "Шалфей", hex: "#7d8c7c", shade: "#606e5f", light: "#98a797" },
    { id: "ocean", name: "Океанский синий", hex: "#3f586c", shade: "#2b3e4e", light: "#577389" },
    { id: "terracotta", name: "Терракота", hex: "#a6634b", shade: "#844b37", light: "#be7d65" },
    { id: "cappuccino", name: "Капучино", hex: "#7e685a", shade: "#614e43", light: "#998273" },
    { id: "milk", name: "Молочный", hex: "#e5e1d8", shade: "#cbc5b8", light: "#f2efe9" },
    { id: "emerald", name: "Изумруд", hex: "#2f5d50", shade: "#1f4238", light: "#457769" }
  ];

  var EXTRAS = [
    { id: "ppu", name: "Замена наполнителя (ППУ)", price: 3200 },
    { id: "mechanism", name: "Ремонт каркаса или механизма", price: 2800 },
    { id: "tufting", name: "Каретная стяжка / декоративный кант", price: 2500 },
    { id: "delivery", name: "Вывоз, доставка и сборка (Новороссийск)", price: 0, label: "Бесплатно" }
  ];

  function formatRub(val) {
    return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₽";
  }

  function loadCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (e) {}
    updateCartBadges(cart);
  }

  function updateCartBadges(cart) {
    var total = 0;
    Object.keys(cart).forEach(function (k) {
      total += cart[k] || 0;
    });
    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      el.textContent = total;
    });
  }

  function showToast(msg) {
    var toast = document.getElementById("toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "toast";
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.classList.remove("show");
    }, 2600);
  }

  function initTheme() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var root = document.documentElement;
      var current = root.getAttribute("data-theme");
      var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      var isDark = current ? current === "dark" : prefersDark;
      var next = isDark ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {}
    });
  }

  function initMenu() {
    var toggle = document.getElementById("menu-toggle");
    var drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) return;
    toggle.addEventListener("click", function () {
      var open = drawer.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        drawer.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  function initStatusBadge() {
    var badges = document.querySelectorAll("[data-status-badge]");
    if (!badges.length) return;
    var now = new Date();
    var utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    var msk = new Date(utcMs + 3 * 3600000);
    var day = msk.getDay();
    var minutes = msk.getHours() * 60 + msk.getMinutes();
    var isOpen = false;
    var text = "Закрыто";

    if (day >= 1 && day <= 5) {
      if (minutes >= 540 && minutes < 1080) {
        isOpen = true;
        text = "Открыто до 18:00";
      } else if (minutes < 540) {
        text = "Откроется в 09:00";
      } else if (day === 5) {
        text = "Откроется в сб в 09:00";
      } else {
        text = "Откроется завтра в 09:00";
      }
    } else if (day === 6) {
      if (minutes >= 540 && minutes < 900) {
        isOpen = true;
        text = "Открыто до 15:00";
      } else if (minutes < 540) {
        text = "Откроется в 09:00";
      } else {
        text = "Откроется в пн в 09:00";
      }
    } else {
      text = "Выходной · откроется в пн в 09:00";
    }

    badges.forEach(function (badge) {
      badge.classList.remove("open", "closed");
      badge.classList.add(isOpen ? "open" : "closed");
      var label = badge.querySelector("[data-status-text]");
      if (label) label.textContent = text;
    });
  }

  function initProgressAndParallax() {
    var bar = document.getElementById("progress-bar");
    var heroImg = document.querySelector(".hero-img");
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function onScroll() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) {
        var pct = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
        bar.style.width = pct.toFixed(1) + "%";
      }
      if (heroImg && !reduced && window.innerWidth > 760) {
        var shift = Math.min(60, scrollTop * 0.14);
        heroImg.style.transform = "scale(1.04) translate3d(0," + shift.toFixed(1) + "px,0)";
      } else if (heroImg && window.innerWidth <= 760) {
        heroImg.style.transform = "none";
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();
  }

  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  function initCatalog() {
    var tabWrap = document.querySelector(".tabs");
    if (tabWrap) {
      var btns = Array.prototype.slice.call(tabWrap.querySelectorAll(".tab-btn"));
      var indicator = tabWrap.querySelector(".tab-indicator");
      var panels = Array.prototype.slice.call(document.querySelectorAll(".catalog-panel"));

      function moveIndicator(activeBtn) {
        if (!indicator || !activeBtn) return;
        indicator.style.width = activeBtn.offsetWidth + "px";
        indicator.style.transform = "translateX(" + (activeBtn.offsetLeft - 4) + "px)";
      }

      btns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var target = btn.getAttribute("data-tab");
          btns.forEach(function (b) { b.classList.remove("active"); });
          btn.classList.add("active");
          panels.forEach(function (p) {
            p.classList.toggle("active", p.getAttribute("data-panel") === target);
          });
          moveIndicator(btn);
        });
      });

      var initial = tabWrap.querySelector(".tab-btn.active") || btns[0];
      setTimeout(function () { moveIndicator(initial); }, 40);
      window.addEventListener("resize", function () {
        var cur = tabWrap.querySelector(".tab-btn.active");
        moveIndicator(cur);
      });
    }

    var controls = document.querySelectorAll("[data-service-control]");
    if (!controls.length) return;

    function renderControls() {
      var cart = loadCart();
      controls.forEach(function (box) {
        var id = box.getAttribute("data-service-control");
        var qty = cart[id] || 0;
        if (qty <= 0) {
          box.innerHTML = '<button class="add-btn" type="button" data-action="inc" data-id="' + id + '">В расчёт</button>';
        } else {
          box.innerHTML =
            '<div class="qty-control">' +
            '<button class="qty-btn" type="button" aria-label="Уменьшить" data-action="dec" data-id="' + id + '">&minus;</button>' +
            '<span class="qty-val">' + qty + '</span>' +
            '<button class="qty-btn" type="button" aria-label="Увеличить" data-action="inc" data-id="' + id + '">+</button>' +
            '</div>';
        }
      });
    }

    document.addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-action][data-id]");
      if (!btn || !btn.closest("[data-service-control]")) return;
      var id = btn.getAttribute("data-id");
      var action = btn.getAttribute("data-action");
      var cart = loadCart();
      var item = CATALOG_PRICES[id];
      if (action === "inc") {
        cart[id] = (cart[id] || 0) + 1;
        if (item) showToast("Добавлено: " + item.title);
      } else if (action === "dec") {
        cart[id] = Math.max(0, (cart[id] || 0) - 1);
        if (cart[id] === 0) delete cart[id];
      }
      saveCart(cart);
      renderControls();
    });

    renderControls();
  }

  function getOrCreateCode() {
    try {
      var existing = localStorage.getItem(CODE_KEY);
      if (existing && /^MM-\d{4}$/.test(existing)) return existing;
    } catch (e) {}
    var num = Math.floor(1000 + Math.random() * 9000);
    var code = "MM-" + num;
    try {
      localStorage.setItem(CODE_KEY, code);
    } catch (e) {}
    return code;
  }

  function initOrder() {
    var root = document.getElementById("order-app");
    if (!root) return;

    var state = {
      furniture: "sofa-straight",
      fabric: "velour",
      swatch: "graphite",
      extras: { delivery: true },
      name: "",
      phone: "",
      comment: ""
    };

    var code = getOrCreateCode();
    var codeEl = document.getElementById("order-code");
    if (codeEl) codeEl.textContent = code;

    var furnitureBox = document.getElementById("furniture-choices");
    var fabricBox = document.getElementById("fabric-choices");
    var swatchBox = document.getElementById("swatch-choices");
    var extrasBox = document.getElementById("extras-choices");

    if (furnitureBox) {
      furnitureBox.innerHTML = FURNITURE_TYPES.map(function (f) {
        return '<button type="button" class="choice-chip' + (f.id === state.furniture ? ' active' : '') + '" data-furniture="' + f.id + '">' +
          '<strong>' + f.name + '</strong><span>' + f.note + '</span></button>';
      }).join("");
    }

    if (fabricBox) {
      fabricBox.innerHTML = FABRIC_TYPES.map(function (f) {
        return '<button type="button" class="choice-chip' + (f.id === state.fabric ? ' active' : '') + '" data-fabric="' + f.id + '">' +
          '<strong>' + f.name + '</strong><span>' + f.desc + '</span></button>';
      }).join("");
    }

    if (swatchBox) {
      swatchBox.innerHTML = SWATCHES.map(function (s) {
        return '<button type="button" class="swatch-btn' + (s.id === state.swatch ? ' active' : '') + '" data-swatch="' + s.id + '">' +
          '<span class="swatch-dot" style="background:' + s.hex + '"></span><span>' + s.name + '</span></button>';
      }).join("");
    }

    if (extrasBox) {
      extrasBox.innerHTML = EXTRAS.map(function (x) {
        var checked = state.extras[x.id] ? " checked" : "";
        var priceText = x.label ? x.label : "+ от " + formatRub(x.price);
        return '<label class="extra-item">' +
          '<span class="extra-left"><input type="checkbox" data-extra="' + x.id + '"' + checked + '>' + x.name + '</span>' +
          '<span class="extra-price">' + priceText + '</span></label>';
      }).join("");
    }

    function updatePreview() {
      var sw = SWATCHES.filter(function (s) { return s.id === state.swatch; })[0] || SWATCHES[0];
      var fab = FABRIC_TYPES.filter(function (f) { return f.id === state.fabric; })[0] || FABRIC_TYPES[0];
      var fur = FURNITURE_TYPES.filter(function (f) { return f.id === state.furniture; })[0] || FURNITURE_TYPES[0];

      document.querySelectorAll("[data-sofa-main]").forEach(function (el) { el.setAttribute("fill", sw.hex); });
      document.querySelectorAll("[data-sofa-shade]").forEach(function (el) { el.setAttribute("fill", sw.shade); });
      document.querySelectorAll("[data-sofa-light]").forEach(function (el) { el.setAttribute("fill", sw.light); });

      var pTitle = document.getElementById("preview-title");
      var pMeta = document.getElementById("preview-meta");
      if (pTitle) pTitle.textContent = fur.name;
      if (pMeta) pMeta.textContent = fab.name + " · " + sw.name;
    }

    function calcSummary() {
      var fur = FURNITURE_TYPES.filter(function (f) { return f.id === state.furniture; })[0] || FURNITURE_TYPES[0];
      var fab = FABRIC_TYPES.filter(function (f) { return f.id === state.fabric; })[0] || FABRIC_TYPES[0];
      var sw = SWATCHES.filter(function (s) { return s.id === state.swatch; })[0] || SWATCHES[0];

      var configPrice = Math.round((fur.base * fab.mult) / 100) * 100;
      var extrasTotal = 0;
      var extrasNames = [];
      EXTRAS.forEach(function (x) {
        if (state.extras[x.id]) {
          extrasTotal += x.price;
          extrasNames.push(x.name);
        }
      });

      var cart = loadCart();
      var cartTotal = 0;
      var cartLines = [];
      Object.keys(cart).forEach(function (k) {
        var qty = cart[k];
        var item = CATALOG_PRICES[k];
        if (qty > 0 && item) {
          var sub = item.price * qty;
          cartTotal += sub;
          cartLines.push({ id: k, title: item.title, qty: qty, price: sub });
        }
      });

      var grandTotal = configPrice + extrasTotal + cartTotal;

      var sFur = document.getElementById("sum-furniture");
      var sFab = document.getElementById("sum-fabric");
      var sColor = document.getElementById("sum-color");
      var sExt = document.getElementById("sum-extras");
      var sTot = document.getElementById("sum-total");
      var cartBox = document.getElementById("order-cart-items");

      if (sFur) sFur.textContent = fur.name + " (от " + formatRub(configPrice) + ")";
      if (sFab) sFab.textContent = fab.name;
      if (sColor) sColor.textContent = sw.name;
      if (sExt) sExt.textContent = extrasNames.length ? extrasNames.join(", ") : "Нет";
      if (sTot) sTot.textContent = "от " + formatRub(grandTotal);

      if (cartBox) {
        if (!cartLines.length) {
          cartBox.innerHTML = "";
        } else {
          var html = '<div style="font-size:12px;color:var(--ink-muted);margin-bottom:4px;">Выбранные позиции из каталога:</div>';
          cartLines.forEach(function (line) {
            html += '<div class="cart-item-row">' +
              '<div class="cart-item-info"><strong>' + line.title + '</strong><span>' + line.qty + ' × от ' + formatRub(line.price / line.qty) + '</span></div>' +
              '<div class="qty-control">' +
              '<button class="qty-btn" type="button" data-cart-dec="' + line.id + '">&minus;</button>' +
              '<span class="qty-val">' + line.qty + '</span>' +
              '<button class="qty-btn" type="button" data-cart-inc="' + line.id + '">+</button>' +
              '</div></div>';
          });
          html += '<button class="clear-link" type="button" id="clear-cart-btn">Очистить позиции из каталога</button>';
          cartBox.innerHTML = html;
        }
      }

      return {
        code: code,
        fur: fur,
        fab: fab,
        sw: sw,
        extrasNames: extrasNames,
        cartLines: cartLines,
        grandTotal: grandTotal
      };
    }

    function buildMessage() {
      var data = calcSummary();
      var lines = [
        "Заявка " + data.code + " — Мягкий Мир (Новороссийск)",
        "Мебель: " + data.fur.name,
        "Ткань: " + data.fab.name,
        "Цвет: " + data.sw.name
      ];
      if (data.extrasNames.length) {
        lines.push("Дополнительно: " + data.extrasNames.join(", "));
      }
      if (data.cartLines.length) {
        lines.push("Из каталога:");
        data.cartLines.forEach(function (l) {
          lines.push("- " + l.title + " x" + l.qty);
        });
      }
      lines.push("Ориентир стоимости: от " + formatRub(data.grandTotal));
      if (state.name.trim()) lines.push("Имя: " + state.name.trim());
      if (state.phone.trim()) lines.push("Телефон: " + state.phone.trim());
      if (state.comment.trim()) lines.push("Комментарий: " + state.comment.trim());
      return lines.join("\n");
    }

    root.addEventListener("click", function (ev) {
      var fBtn = ev.target.closest("[data-furniture]");
      if (fBtn) {
        state.furniture = fBtn.getAttribute("data-furniture");
        furnitureBox.querySelectorAll(".choice-chip").forEach(function (b) {
          b.classList.toggle("active", b === fBtn);
        });
        updatePreview();
        calcSummary();
        return;
      }

      var fabBtn = ev.target.closest("[data-fabric]");
      if (fabBtn) {
        state.fabric = fabBtn.getAttribute("data-fabric");
        fabricBox.querySelectorAll(".choice-chip").forEach(function (b) {
          b.classList.toggle("active", b === fabBtn);
        });
        updatePreview();
        calcSummary();
        return;
      }

      var sBtn = ev.target.closest("[data-swatch]");
      if (sBtn) {
        state.swatch = sBtn.getAttribute("data-swatch");
        swatchBox.querySelectorAll(".swatch-btn").forEach(function (b) {
          b.classList.toggle("active", b === sBtn);
        });
        updatePreview();
        calcSummary();
        return;
      }

      var decBtn = ev.target.closest("[data-cart-dec]");
      if (decBtn) {
        var did = decBtn.getAttribute("data-cart-dec");
        var cart = loadCart();
        cart[did] = Math.max(0, (cart[did] || 0) - 1);
        if (cart[did] === 0) delete cart[did];
        saveCart(cart);
        calcSummary();
        return;
      }

      var incBtn = ev.target.closest("[data-cart-inc]");
      if (incBtn) {
        var iid = incBtn.getAttribute("data-cart-inc");
        var cart2 = loadCart();
        cart2[iid] = (cart2[iid] || 0) + 1;
        saveCart(cart2);
        calcSummary();
        return;
      }

      if (ev.target.id === "clear-cart-btn") {
        saveCart({});
        calcSummary();
        showToast("Список из каталога очищен");
      }
    });

    root.addEventListener("change", function (ev) {
      var cb = ev.target.closest("[data-extra]");
      if (!cb) return;
      state.extras[cb.getAttribute("data-extra")] = cb.checked;
      calcSummary();
    });

    ["order-name", "order-phone", "order-comment"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", function () {
        if (id === "order-name") state.name = el.value;
        if (id === "order-phone") state.phone = el.value;
        if (id === "order-comment") state.comment = el.value;
      });
    });

    var maxBtn = document.getElementById("btn-max");
    var tgBtn = document.getElementById("btn-tg");
    var copyBtn = document.getElementById("btn-copy-code");

    function copyText(text, doneMsg) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          showToast(doneMsg);
        }).catch(function () {
          showToast(doneMsg);
        });
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta);
        showToast(doneMsg);
      }
    }

    if (maxBtn) {
      maxBtn.addEventListener("click", function () {
        var msg = buildMessage();
        copyText(msg, "Заявка скопирована. Вставьте её в чат MAX (+7 988 762-07-13)");
        setTimeout(function () {
          window.open("https://max.ru/", "_blank", "noopener");
        }, 350);
      });
    }

    if (tgBtn) {
      tgBtn.addEventListener("click", function () {
        var msg = buildMessage();
        copyText(msg, "Текст заявки скопирован для отправки в Telegram");
        setTimeout(function () {
          window.open("https://t.me/+79887620713", "_blank", "noopener");
        }, 250);
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        copyText(buildMessage(), "Заявка " + code + " скопирована");
      });
    }

    updatePreview();
    calcSummary();
  }

  document.addEventListener("DOMContentLoaded", function () {
    updateCartBadges(loadCart());
    initTheme();
    initMenu();
    initStatusBadge();
    initProgressAndParallax();
    initReveal();
    initCatalog();
    initOrder();
  });
})();
