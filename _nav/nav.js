/*
 * Навігатор репо: будує бокове меню з window.NAV_TREE (_nav/tree.js).
 * Сторінка вказує корінь репо атрибутом data-root на <html>, напр. data-root="./" або "../../".
 * Працює з file:// і з GitHub Pages на будь-якій глибині тек.
 */
(function () {
  var tree = window.NAV_TREE || [];
  var root = document.documentElement.getAttribute("data-root") || "./";
  var rootURL = new URL(root, location.href).href;

  function normalize(p) {
    var hash = p.indexOf("#") >= 0 ? p.slice(p.indexOf("#")) : "";
    p = p.split("#")[0].split("?")[0];
    if (p === "" || p.charAt(p.length - 1) === "/") p += "index.html";
    return p + (hash.length > 1 ? hash : "");
  }

  function samePage(itemPath, current) {
    var item = normalize(itemPath);
    if (item.indexOf("#") >= 0) return item === current;
    return item === current.split("#")[0] && !hasHashSibling(current);
  }

  function hasHashSibling(current) {
    if (current.indexOf("#") < 0) return false;
    var found = false;
    (function walk(items) {
      items.forEach(function (i) {
        if (i.path && normalize(i.path) === current) found = true;
        if (i.children) walk(i.children);
      });
    })(tree);
    return found;
  }

  function currentPath() {
    return location.href.indexOf(rootURL) === 0
      ? normalize(decodeURIComponent(location.href.slice(rootURL.length)))
      : "";
  }

  var here = currentPath();

  function markCurrent() {
    here = currentPath();
    var links = document.querySelectorAll(".unav-link");
    for (var i = 0; i < links.length; i++) {
      var on = samePage(links[i].getAttribute("data-path"), here);
      if (on) links[i].setAttribute("aria-current", "page");
      else links[i].removeAttribute("aria-current");
      links[i].parentNode.classList.toggle("unav-current", on);
    }
  }
  window.addEventListener("hashchange", markCurrent);

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function renderList(items, depth) {
    var ul = el("ul", "unav-list");
    items.forEach(function (item) {
      var li = el("li", "unav-item");
      if (item.branch) {
        li.classList.add("unav-branch");
        li.appendChild(el("div", "unav-branch-title", item.branch));
      } else {
        var a = el("a", "unav-link", item.title);
        a.href = root + item.path;
        a.setAttribute("data-path", item.path);
        a.style.setProperty("--unav-depth", depth);
        if (samePage(item.path, here)) {
          a.setAttribute("aria-current", "page");
          li.classList.add("unav-current");
        }
        li.appendChild(a);
      }
      if (item.children && item.children.length) {
        li.appendChild(renderList(item.children, item.branch ? depth : depth + 1));
      }
      ul.appendChild(li);
    });
    return ul;
  }

  function build() {
    var nav = el("nav", "unav");
    nav.id = "unav";
    nav.setAttribute("aria-label", "Навігатор репо");

    var head = el("div", "unav-head");
    var home = el("a", "unav-home", "Uni · репо");
    home.href = root + "index.html";
    head.appendChild(home);
    nav.appendChild(head);
    nav.appendChild(renderList(tree, 0));

    var toggle = el("button", "unav-toggle", "☰ Сторінки");
    toggle.type = "button";
    toggle.setAttribute("aria-controls", "unav");
    toggle.setAttribute("aria-expanded", "false");
    toggle.addEventListener("click", function () {
      var open = document.documentElement.classList.toggle("unav-open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    document.body.insertBefore(nav, document.body.firstChild);
    document.body.insertBefore(toggle, document.body.firstChild);
    document.documentElement.classList.add("unav-on");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
