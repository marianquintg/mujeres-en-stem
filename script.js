/* ============ Carreras (tabs + tarjetas) ============ */
var C = {
  "Programación": [
    ["Ing. en Sistemas / TI", "Software, redes y ciberseguridad.", "Desarrollo, soporte, nearshoring"],
    ["Ciencia de Datos / IA", "Modelos y análisis de datos.", "Analítica, manufactura inteligente"]
  ],
  "Ingeniería": [
    ["Ing. Industrial", "Optimiza procesos y calidad.", "Maquiladora, logística"],
    ["Ing. Electrónica / Mecatrónica", "Robots, sensores y automatización.", "Automotriz, aeroespacial"],
    ["Ing. Civil", "Infraestructura y ciudad.", "Construcción, gobierno"]
  ],
  "Ciencias": [
    ["Biotecnología / Química", "Laboratorio e innovación.", "Salud, alimentos"],
    ["Matemáticas / Física", "Base de la tecnología.", "Investigación, docencia"]
  ],
  "Salud": [
    ["Ing. Biomédica", "Tecnología para la medicina.", "Dispositivos médicos"]
  ]
};

var t = document.getElementById("tabs");
var c = document.getElementById("cards");

function show(k) {
  [].forEach.call(t.children, function (b) {
    b.setAttribute("aria-selected", b.textContent === k);
  });
  c.innerHTML = C[k].map(function (x) {
    return '<div class="card"><h3>' + x[0] + '</h3><p>' + x[1] + '</p><span class="tag">' + x[2] + '</span></div>';
  }).join("");
}

Object.keys(C).forEach(function (k) {
  var b = document.createElement("button");
  b.className = "tab";
  b.setAttribute("role", "tab");
  b.textContent = k;
  b.onclick = function () { show(k); };
  t.appendChild(b);
});
show("Programación");

/* ============ Contador animado ============ */
var seen = false;
function count() {
  document.querySelectorAll(".num").forEach(function (e) {
    var n = +e.dataset.n, s = 0, st = Math.ceil(n / 60);
    var i = setInterval(function () {
      s = Math.min(n, s + st);
      e.textContent = s.toLocaleString("es-MX") + "+";
      if (s >= n) clearInterval(i);
    }, 25);
  });
}
new IntersectionObserver(function (en, o) {
  if (en[0].isIntersecting && !seen) {
    seen = true;
    count();
    o.disconnect();
  }
}).observe(document.getElementById("impacto"));

/* ============ Formulario ============ */
document.getElementById("f").onsubmit = function (e) {
  e.preventDefault();
  document.getElementById("ok").textContent =
    "¡Gracias, " + document.getElementById("nm").value.split(" ")[0] + "! Te contactaremos pronto.";
  this.reset();
};

/* ============ Juego del robot ============ */
(function () {
  var L = [
    { t: "Nivel 1", h: "Llega a la estrella en línea recta.", s: [0, 4], d: 1, g: [3, 4], w: [] },
    { t: "Nivel 2", h: "Sube y luego gira hacia la derecha.", s: [0, 4], d: 0, g: [3, 1], w: [] },
    { t: "Nivel 3", h: "¡Cuidado con los muros! Rodéalos.", s: [0, 4], d: 1, g: [4, 1], w: [[2, 4], [2, 3], [2, 2]] }
  ];
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  var N = { F: "Avanzar", L: "Izq.", R: "Der." };
  var ATOM = '<img src="atom.png" alt="Atom" style="width:70%;height:70%;object-fit:contain">';
  var ARROW = '<svg viewBox="0 0 24 24" width="60%" height="60%" aria-label="Robot"><path fill="#fff" d="M4 4l17 8-17 8 3-8z"/></svg>';
  var li = 0, prog = [], bot, run = false;
  var $ = function (i) { return document.getElementById(i); };

  function isWall(x, y) {
    return L[li].w.some(function (w) { return w[0] === x && w[1] === y; });
  }

  function draw() {
    var l = L[li], h = "";
    for (var y = 0; y < 5; y++) for (var x = 0; x < 5; x++) {
      var cls = "cell" + (isWall(x, y) ? " wall" : ""), inner = "";
      if (x === l.g[0] && y === l.g[1]) inner = ATOM;
      if (x === bot.x && y === bot.y)
        inner = '<div class="bot" style="transform:rotate(' + ((bot.d - 1) * 90) + 'deg)">' + ARROW + '</div>';
      h += '<div class="' + cls + '">' + inner + '</div>';
    }
    $("board").innerHTML = h;
  }

  function chips(a) {
    $("prog").innerHTML = prog.map(function (c, i) {
      return '<span class="chip' + (i === a ? ' on' : '') + '">' + N[c] + '</span>';
    }).join("") || '<span style="color:var(--muted)">Agrega comandos aquí…</span>';
  }

  function reset() {
    var l = L[li];
    bot = { x: l.s[0], y: l.s[1], d: l.d };
    run = false;
    $("lvl").textContent = l.t + " de " + L.length;
    $("hint").textContent = l.h;
    $("msg").textContent = "";
    $("next").hidden = true;
    draw();
    chips(-1);
  }

  function clearAll() {
    prog = [];
    reset();
  }

  document.querySelectorAll("[data-c]").forEach(function (b) {
    b.onclick = function () {
      if (run) return;
      if (prog.length >= 14) {
        $("msg").textContent = "Máximo 14 comandos.";
        return;
      }
      prog.push(b.dataset.c);
      chips(-1);
    };
  });

  $("undo").onclick = function () { if (!run) { prog.pop(); chips(-1); } };
  $("clr").onclick = function () { clearAll(); };
  $("next").onclick = function () { li = (li + 1) % L.length; clearAll(); };

  $("run").onclick = function () {
    if (run || !prog.length) return;
    var l = L[li];
    bot = { x: l.s[0], y: l.s[1], d: l.d };
    run = true;
    $("msg").textContent = "";
    draw();
    var i = 0;

    (function step() {
      if (i >= prog.length) {
        run = false;
        chips(-1);
        if (bot.x === l.g[0] && bot.y === l.g[1]) {
          $("msg").textContent = li < L.length - 1
            ? "¡Lo lograste!"
            : "¡Completaste todos los niveles! Ya programas como una pro.";
          $("next").hidden = false;
          $("next").textContent = li < L.length - 1 ? "Siguiente nivel" : "Volver a empezar";
        } else {
          $("msg").textContent = "No llegaste a la estrella. Ajusta tu programa e inténtalo de nuevo.";
        }
        return;
      }

      chips(i);
      var c = prog[i++];
      if (c === "L") bot.d = (bot.d + 3) % 4;
      else if (c === "R") bot.d = (bot.d + 1) % 4;
      else {
        var nx = bot.x + DX[bot.d], ny = bot.y + DY[bot.d];
        if (nx < 0 || ny < 0 || nx > 4 || ny > 4 || isWall(nx, ny)) {
          draw();
          run = false;
          chips(-1);
          $("msg").textContent = "¡Chocaste! Revisa tu programa.";
          return;
        }
        bot.x = nx;
        bot.y = ny;
      }
      draw();
      setTimeout(step, 450);
    })();
  };

  reset();
})();