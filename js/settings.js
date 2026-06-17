/* =================================================================
   In-website settings editor. Lets you customise everything from
   the browser; saved to the device via store.js (remembered).
   ================================================================= */

const SETTINGS = (() => {
  const $ = (s) => document.querySelector(s);
  let draft = null; // working copy being edited

  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  // a labelled input bound to draft[...] via a setter
  function field(label, value, set, type = "text") {
    const wrap = el("label", "cfg-field");
    wrap.append(el("span", "cfg-label", label));
    const inp =
      type === "textarea"
        ? document.createElement("textarea")
        : document.createElement("input");
    if (type !== "textarea") inp.type = type;
    if (type === "textarea") inp.rows = 6;
    inp.value = value == null ? "" : value;
    inp.addEventListener("input", () => set(inp.value));
    wrap.append(inp);
    return wrap;
  }

  function section(parent, title) {
    const sec = el("div", "cfg-section");
    sec.append(el("h3", "cfg-h", title));
    const body = el("div", "cfg-sec-body");
    sec.append(body);
    parent.append(sec);
    return body;
  }

  function build() {
    draft = JSON.parse(JSON.stringify(window.CONFIG));
    const root = $("#settings-body");
    root.innerHTML = "";

    /* ---- Basics ---- */
    let s = section(root, "💑 About you both");
    s.append(field("Her name", draft.herName, (v) => (draft.herName = v)));
    s.append(field("Your name", draft.yourName, (v) => (draft.yourName = v)));
    s.append(field("Her age (optional)", draft.birthdayAge, (v) => (draft.birthdayAge = v)));
    s.append(field("Title screen message", draft.titleSubtitle, (v) => (draft.titleSubtitle = v)));

    /* ---- Boy colours ---- */
    s = section(root, "👦 You — pixel character colours");
    s.append(field("Skin", draft.npc.skin, (v) => (draft.npc.skin = v), "color"));
    s.append(field("Hair", draft.npc.hair, (v) => (draft.npc.hair = v), "color"));
    s.append(field("Shirt", draft.npc.shirt, (v) => (draft.npc.shirt = v), "color"));

    /* ---- Girl colours ---- */
    s = section(root, "👧 Her — pixel character colours");
    s.append(field("Skin", draft.girl.skin, (v) => (draft.girl.skin = v), "color"));
    s.append(field("Hair", draft.girl.hair, (v) => (draft.girl.hair = v), "color"));
    s.append(field("Shirt", draft.girl.shirt, (v) => (draft.girl.shirt = v), "color"));

    /* ---- Trivia ---- */
    s = section(root, "🎮 Level 1 — Trivia about us");
    s.append(field("Intro line (the boy says this)", draft.trivia.intro, (v) => (draft.trivia.intro = v)));
    s.append(field("Thinking line", draft.trivia.thinkingLine, (v) => (draft.trivia.thinkingLine = v)));
    s.append(field("Correct line ({name} = her name)", draft.trivia.correctLine, (v) => (draft.trivia.correctLine = v)));
    s.append(field("Wrong line", draft.trivia.wrongLine, (v) => (draft.trivia.wrongLine = v)));
    s.append(field("Min think seconds", draft.trivia.thinkMin, (v) => (draft.trivia.thinkMin = +v || 0), "number"));
    s.append(field("Max think seconds", draft.trivia.thinkMax, (v) => (draft.trivia.thinkMax = +v || 0), "number"));
    const qList = el("div", "cfg-list");
    s.append(qList);
    renderQuestions(qList);
    const addQ = el("button", "btn btn-small", "＋ Add question");
    addQ.onclick = () => {
      draft.trivia.questions.push({ q: "New question?", options: ["A", "B", "C", "D"], answer: 0 });
      renderQuestions(qList);
    };
    s.append(addQ);

    /* ---- Matching photos ---- */
    s = section(root, "💞 Level 2 — Matching photos");
    s.append(field("Intro line", draft.matching.intro, (v) => (draft.matching.intro = v)));
    s.append(el("p", "cfg-note", "Paste direct image links (.jpg/.png). Each photo appears on two cards to match."));
    const pList = el("div", "cfg-list");
    s.append(pList);
    renderPairs(pList);
    const addP = el("button", "btn btn-small", "＋ Add photo");
    addP.onclick = () => {
      draft.matching.pairs.push({ img: "", memory: "" });
      renderPairs(pList);
    };
    s.append(addP);

    /* ---- Catch ---- */
    s = section(root, "💘 Level 3 — Catch my love");
    s.append(field("Intro line", draft.catch.intro, (v) => (draft.catch.intro = v)));
    s.append(field("Hearts to catch (goal)", draft.catch.goal, (v) => (draft.catch.goal = +v || 1), "number"));
    s.append(field("Lives", draft.catch.lives, (v) => (draft.catch.lives = +v || 1), "number"));

    /* ---- Finale ---- */
    s = section(root, "💌 The finale — love letter");
    s.append(field("Title", draft.finale.title, (v) => (draft.finale.title = v)));
    s.append(field("Letter", draft.finale.letter, (v) => (draft.finale.letter = v), "textarea"));
    s.append(field("Sign-off", draft.finale.signoff, (v) => (draft.finale.signoff = v)));
  }

  function renderQuestions(list) {
    list.innerHTML = "";
    draft.trivia.questions.forEach((q, qi) => {
      const card = el("div", "cfg-item");
      card.append(el("div", "cfg-item-head", "Question " + (qi + 1)));
      card.append(field("Question", q.q, (v) => (q.q = v)));
      q.options.forEach((opt, oi) => {
        const row = el("div", "cfg-opt-row");
        const f = field("Option " + (oi + 1), opt, (v) => (q.options[oi] = v));
        row.append(f);
        // correct radio
        const r = el("label", "cfg-correct");
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "correct-" + qi;
        radio.checked = q.answer === oi;
        radio.onchange = () => (q.answer = oi);
        r.append(radio, el("span", null, "correct"));
        row.append(r);
        card.append(row);
      });
      const del = el("button", "btn btn-small cfg-del", "🗑 Remove");
      del.onclick = () => {
        draft.trivia.questions.splice(qi, 1);
        renderQuestions(list);
      };
      card.append(del);
      list.append(card);
    });
  }

  function renderPairs(list) {
    list.innerHTML = "";
    draft.matching.pairs.forEach((p, pi) => {
      const card = el("div", "cfg-item");
      card.append(el("div", "cfg-item-head", "Photo " + (pi + 1)));
      const prev = el("img", "cfg-prev");
      prev.src = p.img || "";
      prev.onerror = () => (prev.style.visibility = "hidden");
      const urlField = field("Image link", p.img, (v) => {
        p.img = v;
        prev.src = v;
        prev.style.visibility = "visible";
      });
      card.append(urlField, prev);
      card.append(field("Memory message (optional)", p.memory, (v) => (p.memory = v)));
      const del = el("button", "btn btn-small cfg-del", "🗑 Remove");
      del.onclick = () => {
        draft.matching.pairs.splice(pi, 1);
        renderPairs(list);
      };
      card.append(del);
      list.append(card);
    });
  }

  function toast(msg) {
    const t = el("div", "cfg-toast", msg);
    document.body.append(t);
    requestAnimationFrame(() => t.classList.add("show"));
    setTimeout(() => {
      t.classList.remove("show");
      setTimeout(() => t.remove(), 300);
    }, 1600);
  }

  return {
    open() {
      build();
      document.querySelectorAll(".screen").forEach((sc) => sc.classList.remove("active"));
      $("#screen-settings").classList.add("active");
      window.scrollTo(0, 0);
    },
    save() {
      saveConfig(draft);
      toast("Saved 💾");
      // reload so the whole site picks up the new settings cleanly
      setTimeout(() => location.reload(), 800);
    },
    reset() {
      if (!confirm("Reset everything back to the original defaults?")) return;
      resetConfig();
      toast("Reset ↺");
      setTimeout(() => location.reload(), 800);
    },
    init() {
      $("#settings-back").addEventListener("click", () => {
        SFX.click();
        document.querySelectorAll(".screen").forEach((sc) => sc.classList.remove("active"));
        $("#screen-title").classList.add("active");
      });
      $("#settings-save").addEventListener("click", () => { SFX.click(); SETTINGS.save(); });
      $("#settings-save2").addEventListener("click", () => { SFX.click(); SETTINGS.save(); });
      $("#settings-reset").addEventListener("click", () => { SFX.click(); SETTINGS.reset(); });
    },
  };
})();

document.addEventListener("DOMContentLoaded", () => SETTINGS.init());
