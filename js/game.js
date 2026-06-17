/* =================================================================
   Game flow & all level logic.
   ================================================================= */

(function () {
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // progress: which levels are unlocked/cleared
  const progress = { 1: false, 2: false, 3: false };

  /* ---------- screen switching ---------- */
  function show(id) {
    $$(".screen").forEach((s) => s.classList.remove("active"));
    $("#" + id).classList.add("active");
    window.scrollTo(0, 0);
  }

  /* ---------- floating hearts background ---------- */
  function buildStars() {
    const layer = $("#stars");
    const colors = ["#ff8fb8", "#ff6fa5", "#ffa9cb", "#ff5e9c", "#ffc1dd", "#ff79ac"];
    let html = "";
    for (let i = 0; i < 26; i++) {
      const x = (Math.random() * 100).toFixed(1);
      const size = (Math.random() * 16 + 10).toFixed(0);
      const dur = (Math.random() * 7 + 6).toFixed(1);
      const delay = (Math.random() * 10).toFixed(1);
      const dx = (Math.random() * 70 - 35).toFixed(0);
      const op = (Math.random() * 0.4 + 0.25).toFixed(2);
      const c = colors[i % colors.length];
      html += `<i style="left:${x}%;font-size:${size}px;color:${c};--dx:${dx}px;--o:${op};animation-duration:${dur}s;animation-delay:${delay}s">♥</i>`;
    }
    layer.innerHTML = html;
  }

  // a little burst of hearts at a point (used on correct answers / matches)
  function heartBurst(x, y) {
    const layer = document.createElement("div");
    layer.style.cssText =
      "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:80;";
    document.body.appendChild(layer);
    for (let p = 0; p < 10; p++) {
      const h = document.createElement("i");
      const ang = (p / 10) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 50 + Math.random() * 50;
      h.textContent = "♥";
      h.style.cssText =
        `position:absolute;left:${x}px;top:${y}px;font-style:normal;` +
        `color:hsl(${330 + Math.random() * 30},90%,${60 + Math.random() * 15}%);` +
        `font-size:${12 + Math.random() * 12}px;transition:transform .9s ease-out,opacity .9s ease-out;`;
      layer.appendChild(h);
      requestAnimationFrame(() => {
        h.style.transform = `translate(${Math.cos(ang) * dist}px,${Math.sin(ang) * dist - 20}px) scale(0.4)`;
        h.style.opacity = "0";
      });
    }
    setTimeout(() => layer.remove(), 1000);
  }
  window._heartBurst = heartBurst;

  /* ================================================================
     SOUND GATE + TITLE
     ================================================================ */
  function initTitle() {
    $("#title-heart").innerHTML = SPRITES.heart();
    $("#title-subtitle").textContent = CONFIG.titleSubtitle;
    if (CONFIG.birthdayAge) {
      $(".game-title").insertAdjacentHTML(
        "afterend",
        `<div class="age-badge">${CONFIG.birthdayAge} today!</div>`
      );
    }
    $(".gate-heart").innerHTML = SPRITES.heart();

    $("#gate-btn").addEventListener("click", () => {
      SFX.unlock();
      $("#sound-gate").classList.add("hidden");
    });
    $("#start-btn").addEventListener("click", () => {
      SFX.click();
      show("screen-map");
      refreshMap();
    });
    $("#settings-btn").addEventListener("click", () => {
      SFX.click();
      SETTINGS.open();
    });
  }

  /* ================================================================
     LEVEL MAP
     ================================================================ */
  function refreshMap() {
    const nodes = $$(".level-node");
    nodes.forEach((node) => {
      const lvl = node.dataset.level;
      let unlocked = false;
      if (lvl === "1") unlocked = true;
      else if (lvl === "2") unlocked = progress[1];
      else if (lvl === "3") unlocked = progress[2];
      else if (lvl === "finale") unlocked = progress[3];
      node.classList.toggle("locked", !unlocked);
      node.classList.toggle("cleared", progress[lvl] === true);
      const lock = node.querySelector(".node-lock");
      if (progress[lvl]) lock.textContent = "✅";
      else lock.textContent = unlocked ? "🔓" : "🔒";
    });
  }

  function initMap() {
    $$(".level-node").forEach((node) => {
      node.addEventListener("click", () => {
        if (node.classList.contains("locked")) {
          SFX.click();
          node.classList.remove("shake");
          void node.offsetWidth;
          node.classList.add("shake");
          return;
        }
        SFX.click();
        const lvl = node.dataset.level;
        if (lvl === "1") startLevel1();
        else if (lvl === "2") startLevel2();
        else if (lvl === "3") startLevel3();
        else if (lvl === "finale") startFinale();
      });
    });
    $$(".back-btn").forEach((b) =>
      b.addEventListener("click", () => {
        SFX.click();
        stopLevel3();
        show("screen-map");
        refreshMap();
      })
    );
  }

  /* ================================================================
     LEVEL 1 — TRIVIA
     ================================================================ */
  let l1Index = 0;
  let l1Busy = false;

  function setBoy(expr) { $("#npc-sprite").innerHTML = SPRITES.boy(CONFIG.npc, expr); }
  function setGirl(expr) { $("#girl-sprite").innerHTML = SPRITES.girl(CONFIG.girl, expr); }
  function boySay(t) { $("#l1-speech-boy").textContent = t; }
  function girlSay(t) {
    const el = $("#l1-speech-girl");
    el.textContent = t || "";
    el.classList.toggle("empty", !t);
  }

  function startLevel1() {
    l1Index = 0;
    l1Busy = false;
    setBoy("normal");
    setGirl("normal");
    show("screen-l1");
    boySay(CONFIG.trivia.intro);
    girlSay("");
    setTimeout(renderQuestion, 900);
  }

  function renderQuestion() {
    l1Busy = false;
    const qs = CONFIG.trivia.questions;
    const item = qs[l1Index];
    $("#l1-progress").textContent = `${l1Index + 1} / ${qs.length}`;
    $("#l1-question").textContent = item.q;
    setBoy("normal");
    setGirl("normal");
    boySay(pickNpcLine());
    girlSay("");
    const box = $("#l1-options");
    box.innerHTML = "";
    item.options.forEach((opt, i) => {
      const b = document.createElement("button");
      b.className = "option";
      b.textContent = opt;
      b.addEventListener("click", () => answer(i, b, opt));
      box.appendChild(b);
    });
  }

  const npcLines = [
    "Hmm, this one's easy for you 😌",
    "Take your time, no pressure!",
    "I believe in you 💕",
    "Do you remember this one?",
    "Ooh, tricky...",
  ];
  function pickNpcLine() {
    return npcLines[l1Index % npcLines.length];
  }

  function answer(i, btn, optText) {
    if (l1Busy) return;
    l1Busy = true;
    const item = CONFIG.trivia.questions[l1Index];
    const opts = $$("#l1-options .option");
    opts.forEach((o) => (o.disabled = true));
    btn.classList.add("chosen");

    SFX.click();
    // 1) she says her choice
    setGirl("happy");
    girlSay(optText);

    // 2) boy goes into a thinking face for a random delay
    setBoy("think");
    boySay(CONFIG.trivia.thinkingLine);
    const tDots = startThinkingDots();

    const min = +CONFIG.trivia.thinkMin || 2;
    const max = +CONFIG.trivia.thinkMax || 8;
    const delay = (min + Math.random() * Math.max(0, max - min)) * 1000;

    setTimeout(() => {
      stopThinkingDots(tDots);
      const isCorrect = item.answer === -1 || i === item.answer;
      if (isCorrect) {
        // CORRECT
        SFX.correct();
        setBoy("happy");
        setGirl("happy");
        btn.classList.add("right");
        const r = btn.getBoundingClientRect();
        heartBurst(r.left + r.width / 2, r.top + r.height / 2);
        boySay(
          (CONFIG.trivia.correctLine || "Correct!").replace(
            /\{name\}/g,
            CONFIG.herName
          )
        );
        setTimeout(() => {
          l1Index++;
          if (l1Index >= CONFIG.trivia.questions.length) {
            levelClear(1, "You really do know us 💖");
          } else {
            renderQuestion();
          }
        }, 1500);
      } else {
        // WRONG -> boy sad + jumpscare broken heart
        setBoy("sad");
        setGirl("normal");
        boySay(CONFIG.trivia.wrongLine);
        btn.classList.add("wrong");
        if (opts[item.answer]) opts[item.answer].classList.add("right");
        setTimeout(() => {
          jumpscare(() => {
            boySay("Try that one again 💔");
            girlSay("");
            setBoy("normal");
            l1Busy = false;
            opts.forEach((o) => {
              o.disabled = false;
              o.classList.remove("wrong", "right", "chosen");
            });
          });
        }, 600);
      }
    }, delay);
  }

  // animated "..." while the boy is thinking
  function startThinkingDots() {
    const base = CONFIG.trivia.thinkingLine;
    let n = 0;
    return setInterval(() => {
      n = (n + 1) % 4;
      $("#l1-speech-boy").textContent = base + " " + ".".repeat(n);
    }, 400);
  }
  function stopThinkingDots(id) { clearInterval(id); }

  function jumpscare(after) {
    const js = $("#jumpscare");
    $("#jumpscare-heart").innerHTML = SPRITES.brokenHeart();
    js.classList.add("active");
    SFX.glass();
    if (navigator.vibrate) navigator.vibrate([60, 40, 120]);
    setTimeout(() => {
      js.classList.remove("active");
      if (after) after();
    }, 1100);
  }

  /* ================================================================
     LEVEL 2 — MATCHING HEARTS
     ================================================================ */
  let l2State = {};
  function startLevel2() {
    $("#l2-intro").textContent = CONFIG.matching.intro;
    const pairs = CONFIG.matching.pairs;
    // build deck: each pair appears twice
    let deck = [];
    pairs.forEach((p, idx) => {
      deck.push({ id: idx, img: p.img, memory: p.memory });
      deck.push({ id: idx, img: p.img, memory: p.memory });
    });
    deck = shuffle(deck);
    l2State = { deck, flipped: [], matched: 0, lock: false, total: pairs.length };

    const board = $("#l2-board");
    board.innerHTML = "";
    board.style.setProperty("--cols", pairs.length >= 6 ? 4 : 3);
    deck.forEach((card, i) => {
      const el = document.createElement("button");
      el.className = "match-card";
      el.dataset.i = i;
      const front = card.img
        ? `<img src="${card.img}" alt="" loading="lazy"
              onerror="this.parentNode.classList.add('img-fail');this.parentNode.textContent='💔';">`
        : "💝";
      el.innerHTML = `<span class="card-face card-back">💝</span>
                      <span class="card-face card-front">${front}</span>`;
      el.addEventListener("click", () => flipCard(i, el));
      board.appendChild(el);
    });
    $("#l2-progress").textContent = `0 / ${pairs.length}`;
    $("#l2-pop").classList.remove("show");
    show("screen-l2");
  }

  function flipCard(i, el) {
    const s = l2State;
    if (s.lock || el.classList.contains("flipped") || el.classList.contains("done"))
      return;
    SFX.flip();
    el.classList.add("flipped");
    s.flipped.push({ i, el, card: s.deck[i] });

    if (s.flipped.length === 2) {
      s.lock = true;
      const [a, b] = s.flipped;
      if (a.card.id === b.card.id) {
        setTimeout(() => {
          SFX.match();
          a.el.classList.add("done");
          b.el.classList.add("done");
          const mr = a.el.getBoundingClientRect();
          heartBurst(mr.left + mr.width / 2, mr.top + mr.height / 2);
          s.matched++;
          $("#l2-progress").textContent = `${s.matched} / ${s.total}`;
          showMemory(a.card.memory);
          s.flipped = [];
          s.lock = false;
          if (s.matched === s.total) {
            setTimeout(() => levelClear(2, "Every memory matched 💞"), 900);
          }
        }, 450);
      } else {
        setTimeout(() => {
          a.el.classList.remove("flipped");
          b.el.classList.remove("flipped");
          s.flipped = [];
          s.lock = false;
        }, 800);
      }
    }
  }

  function showMemory(text) {
    if (!text) return;
    const pop = $("#l2-pop");
    pop.textContent = "💌 " + text;
    pop.classList.add("show");
    clearTimeout(pop._t);
    pop._t = setTimeout(() => pop.classList.remove("show"), 2200);
  }

  /* ================================================================
     LEVEL 3 — CATCH MY LOVE
     ================================================================ */
  let l3 = {};
  function startLevel3() {
    $("#l3-intro").textContent = CONFIG.catch.intro;
    const stage = $("#l3-stage");
    const basket = $("#l3-basket");
    basket.innerHTML = SPRITES.basket();
    l3 = {
      running: true,
      score: 0,
      lives: CONFIG.catch.lives,
      goal: CONFIG.catch.goal,
      basketX: 0.5, // 0..1
      drops: [],
      lastSpawn: 0,
      raf: null,
      stage,
      basket,
    };
    updateL3HUD();
    show("screen-l3");

    // controls: drag / touch anywhere on stage
    const move = (clientX) => {
      const r = stage.getBoundingClientRect();
      l3.basketX = Math.max(0.06, Math.min(0.94, (clientX - r.left) / r.width));
    };
    stage._onTouch = (e) => {
      if (e.touches && e.touches[0]) move(e.touches[0].clientX);
    };
    stage._onMouse = (e) => move(e.clientX);
    stage.addEventListener("touchmove", stage._onTouch, { passive: true });
    stage.addEventListener("touchstart", stage._onTouch, { passive: true });
    stage.addEventListener("mousemove", stage._onMouse);

    l3.startTime = performance.now();
    l3.raf = requestAnimationFrame(l3Loop);
  }

  function stopLevel3() {
    if (!l3 || !l3.running) return;
    l3.running = false;
    cancelAnimationFrame(l3.raf);
    const stage = l3.stage;
    if (stage) {
      stage.removeEventListener("touchmove", stage._onTouch);
      stage.removeEventListener("touchstart", stage._onTouch);
      stage.removeEventListener("mousemove", stage._onMouse);
      stage.querySelectorAll(".drop").forEach((d) => d.remove());
    }
  }

  function l3Loop(now) {
    if (!l3.running) return;
    const stage = l3.stage;
    const h = stage.clientHeight;
    const w = stage.clientWidth;

    // position basket
    l3.basket.style.left = l3.basketX * 100 + "%";
    const basketY = h - 70;
    const basketHalf = 42;
    const basketPx = l3.basketX * w;

    // spawn
    if (now - l3.lastSpawn > 850) {
      l3.lastSpawn = now;
      spawnDrop();
    }

    // move drops
    for (let k = l3.drops.length - 1; k >= 0; k--) {
      const d = l3.drops[k];
      d.y += d.speed;
      d.el.style.top = d.y + "px";

      const dropPx = d.x * w;
      // catch check
      if (
        d.y + 30 >= basketY &&
        d.y <= basketY + 30 &&
        Math.abs(dropPx - basketPx) < basketHalf
      ) {
        if (d.bad) {
          loseLife();
        } else {
          gainPoint();
        }
        d.el.remove();
        l3.drops.splice(k, 1);
        continue;
      }
      // off bottom
      if (d.y > h) {
        d.el.remove();
        l3.drops.splice(k, 1);
      }
    }

    l3.raf = requestAnimationFrame(l3Loop);
  }

  function spawnDrop() {
    const bad = Math.random() < 0.22;
    const el = document.createElement("div");
    el.className = "drop" + (bad ? " bad" : "");
    el.innerHTML = bad ? SPRITES.brokenHeart() : SPRITES.heart();
    const x = 0.08 + Math.random() * 0.84;
    el.style.left = x * 100 + "%";
    el.style.top = "-40px";
    l3.stage.appendChild(el);
    l3.drops.push({
      el,
      x,
      y: -40,
      bad,
      speed: 2.6 + Math.random() * 2.2 + l3.score * 0.05,
    });
  }

  function gainPoint() {
    SFX.catch();
    l3.score++;
    updateL3HUD();
    if (l3.score >= l3.goal) {
      stopLevel3();
      levelClear(3, "You caught all my love 💘");
    }
  }
  function loseLife() {
    SFX.glass();
    if (navigator.vibrate) navigator.vibrate(80);
    l3.lives--;
    l3.basket.classList.remove("hit");
    void l3.basket.offsetWidth;
    l3.basket.classList.add("hit");
    updateL3HUD();
    if (l3.lives <= 0) {
      stopLevel3();
      gameOverL3();
    }
  }
  function updateL3HUD() {
    $("#l3-score").textContent = `${l3.score} / ${l3.goal}`;
    $("#l3-lives").textContent = "❤".repeat(Math.max(0, l3.lives)) || "💔";
  }
  function gameOverL3() {
    const pop = $("#l2-pop");
    // reuse a quick toast then restart
    const box = $("#level-complete");
    $(".lc-title").textContent = "Almost!";
    $(".lc-stars").textContent = "💔";
    $("#lc-msg").textContent = "The hearts got away! Try again 💕";
    $("#lc-next").textContent = "Retry ▶";
    box.classList.add("active");
    $("#lc-next").onclick = () => {
      SFX.click();
      box.classList.remove("active");
      startLevel3();
    };
  }

  /* ================================================================
     LEVEL CLEAR overlay
     ================================================================ */
  function levelClear(lvl, msg) {
    progress[lvl] = true;
    SFX.levelClear();
    const box = $("#level-complete");
    $(".lc-title").textContent = "LEVEL CLEAR!";
    $(".lc-stars").textContent = "⭐ ⭐ ⭐";
    $("#lc-msg").textContent = msg;
    const isLast = lvl === 3;
    $("#lc-next").textContent = isLast ? "Open your gift 🎁" : "Continue ▶";
    box.classList.add("active");
    $("#lc-next").onclick = () => {
      SFX.click();
      box.classList.remove("active");
      if (isLast) startFinale();
      else {
        show("screen-map");
        refreshMap();
      }
    };
  }

  /* ================================================================
     FINALE
     ================================================================ */
  function startFinale() {
    progress[3] = true;
    $("#finale-cake").innerHTML = SPRITES.cake();
    $("#finale-title").textContent = CONFIG.finale.title;
    $("#finale-signoff").textContent = CONFIG.finale.signoff;
    show("screen-finale");
    SFX.finale();

    // typewriter the letter
    const target = $("#finale-letter");
    target.textContent = "";
    const text = CONFIG.finale.letter;
    let i = 0;
    clearInterval(target._typer);
    target._typer = setInterval(() => {
      if (i >= text.length) {
        clearInterval(target._typer);
        return;
      }
      target.textContent += text[i];
      i++;
    }, 28);

    launchFireworks();
  }

  function launchFireworks() {
    const fw = $("#finale-fireworks");
    fw.innerHTML = "";
    let count = 0;
    const burst = () => {
      if (count++ > 12) return;
      const cx = 10 + Math.random() * 80;
      const cy = 10 + Math.random() * 45;
      const hue = Math.floor(Math.random() * 360);
      SFX.firework();
      for (let p = 0; p < 12; p++) {
        const ang = (p / 12) * Math.PI * 2;
        const dot = document.createElement("i");
        dot.className = "fw-dot";
        dot.style.left = cx + "%";
        dot.style.top = cy + "%";
        dot.style.background = `hsl(${hue},90%,65%)`;
        dot.style.setProperty("--dx", Math.cos(ang) * 60 + "px");
        dot.style.setProperty("--dy", Math.sin(ang) * 60 + "px");
        fw.appendChild(dot);
        setTimeout(() => dot.remove(), 1000);
      }
      setTimeout(burst, 600 + Math.random() * 500);
    };
    burst();
  }

  /* ---------- util ---------- */
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* ---------- boot ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    buildStars();
    initTitle();
    initMap();
    $("#replay-btn").addEventListener("click", () => {
      SFX.click();
      progress[1] = progress[2] = progress[3] = false;
      show("screen-map");
      refreshMap();
    });
  });
})();
