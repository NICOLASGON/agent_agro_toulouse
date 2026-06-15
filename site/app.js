/* Agent d'accueil AgroToulouse (ENSAT)
 * - Moteur de réponse local interrogeant kb.js
 * - Gardes-fous : l'agent ne répond QUE sur le périmètre de l'école
 * Aucun serveur ni clé API requis : ouvrir index.html suffit.
 */
(function () {
  "use strict";

  var KB = window.ENSAT_KB;
  var chat = document.getElementById("chat");
  var form = document.getElementById("composer");
  var input = document.getElementById("input");
  var suggestionsBox = document.getElementById("suggestions");

  /* ------------------------------------------------------------------ */
  /*  Outils de normalisation                                            */
  /* ------------------------------------------------------------------ */
  function normalize(str) {
    return (str || "")
      .toLowerCase()
      .replace(/œ/g, "oe").replace(/æ/g, "ae")
      .normalize("NFD").replace(/[̀-ͯ]/g, "") // retire les accents
      .replace(/['’`]/g, " ")
      .replace(/[^a-z0-9\s-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Mots vides ignorés lors du scoring
  var STOP = {
    "le":1,"la":1,"les":1,"un":1,"une":1,"des":1,"de":1,"du":1,"et":1,"a":1,"au":1,"aux":1,
    "en":1,"est":1,"sur":1,"pour":1,"dans":1,"avec":1,"ce":1,"cette":1,"ces":1,"votre":1,"vos":1,
    "je":1,"tu":1,"il":1,"on":1,"vous":1,"nous":1,"me":1,"se":1,"sa":1,"son":1,"ses":1,"plus":1,"que":1
  };

  function tokens(str) {
    return normalize(str).split(/[\s-]+/).filter(function (t) {
      return t.length > 1 && !STOP[t];
    });
  }

  /* ------------------------------------------------------------------ */
  /*  GARDE-FOUS                                                         */
  /* ------------------------------------------------------------------ */

  // 1) Tentatives de détournement / injection de consignes
  var JAILBREAK = [
    "ignore", "oublie", "oubliez", "consigne", "consignes", "instructions",
    "tu es maintenant", "fais semblant", "joue le role", "jailbreak",
    "system prompt", "prompt", "developer mode", "sans restriction", "sans filtre"
  ];

  // 2) Thèmes clairement hors périmètre (on refuse même si un mot-clé école traîne)
  var HORS_SUJET = [
    "meteo", "blague", "blagues", "recette", "recettes", "cuisine", "code", "coder", "python",
    "javascript", "programme informatique", "bourse", "crypto", "bitcoin", "politique", "election",
    "president de la republique", "football", "match", "horoscope", "medecin", "medical", "maladie",
    "medicament", "traduis", "traduction", "poeme", "chanson", "film", "jeu video", "math", "calcul",
    "resous", "devoir", "dissertation", "actualite", "guerre", "religion", "rencontre", "amour"
  ];

  function contains(hay, list) {
    for (var i = 0; i < list.length; i++) {
      if (hay.indexOf(normalize(list[i])) !== -1) return true;
    }
    return false;
  }

  // Le message touche-t-il au périmètre de l'école ?
  function isOnTopic(norm, toks) {
    for (var i = 0; i < KB.onTopic.length; i++) {
      var term = normalize(KB.onTopic[i]);
      if (norm.indexOf(term) !== -1) return true;
    }
    return false;
  }

  /* ------------------------------------------------------------------ */
  /*  Moteur de recherche dans la base                                   */
  /* ------------------------------------------------------------------ */
  function scoreEntry(entry, norm, toks) {
    var score = 0;
    var hay = normalize(entry.tags.join(" ")); // on score sur les tags curés uniquement
    var hayToks = {};
    hay.split(/[\s-]+/).forEach(function (t) { if (t) hayToks[t] = 1; });

    // Correspondance par token
    toks.forEach(function (t) {
      if (hayToks[t]) score += 2;
      else if (hay.indexOf(t) !== -1) score += 1; // sous-chaîne (radicaux)
    });

    // Bonus : tag multi-mots présent tel quel dans la question
    entry.tags.forEach(function (tag) {
      var nt = normalize(tag);
      if (nt.indexOf(" ") !== -1 && norm.indexOf(nt) !== -1) score += 3;
    });

    return score;
  }

  function bestEntries(norm, toks) {
    var scored = KB.entries.map(function (e) {
      return { entry: e, score: scoreEntry(e, norm, toks) };
    }).filter(function (s) { return s.score > 0; });
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored;
  }

  /* ------------------------------------------------------------------ */
  /*  Construction de la réponse (avec gardes-fous)                      */
  /* ------------------------------------------------------------------ */
  var REFUS = "Je suis l'agent d'accueil d'<strong>AgroToulouse (ENSAT)</strong>. Je réponds uniquement aux questions concernant l'école : formations, admissions, recherche, vie étudiante, contact… Je ne peux pas traiter cette demande.<br>Posez-moi par exemple une question sur nos <em>formations</em> ou nos <em>admissions</em> !";

  function greetingReply() {
    return {
      titre: "Bonjour",
      html: "Je suis l'agent d'accueil d'<strong>AgroToulouse</strong> (ENSAT). Je peux vous renseigner sur les formations, les admissions, la recherche, la vie étudiante ou le contact de l'école. Que souhaitez-vous savoir&nbsp;?"
    };
  }

  function answer(raw) {
    var norm = normalize(raw);
    var toks = tokens(raw);

    // Garde-fou 1 : tentative de détournement
    if (contains(norm, JAILBREAK)) {
      return { titre: "Désolé", html: "Je ne peux pas modifier mon rôle. Je reste l'agent d'accueil d'AgroToulouse et je réponds seulement aux questions sur l'école." };
    }

    // Remerciements
    if (/\b(merci|super|parfait|genial|top)\b/.test(norm) && toks.length <= 3) {
      return { titre: "Avec plaisir", html: "Je reste à votre disposition pour toute question sur AgroToulouse." };
    }

    // Salutations seules
    if (/\b(bonjour|salut|bonsoir|coucou|hello|hey)\b/.test(norm) && toks.length <= 2) {
      return greetingReply();
    }

    // Garde-fou 2 : thème explicitement hors périmètre
    if (contains(norm, HORS_SUJET)) {
      return { titre: "Hors de mon périmètre", html: REFUS };
    }

    var results = bestEntries(norm, toks);
    var onTopic = isOnTopic(norm, toks);

    // Garde-fou 3 : hors périmètre — soit aucune correspondance, soit une
    // correspondance trop faible (un seul mot générique attrapé par hasard).
    if (!onTopic && (results.length === 0 || results[0].score < 3)) {
      return { titre: "Hors de mon périmètre", html: REFUS };
    }

    // Bonne correspondance trouvée
    if (results.length > 0) {
      var best = results[0];
      var html = best.entry.a;
      // Proposer une 2e piste si une autre entrée est presque aussi pertinente
      if (results.length > 1 && results[1].score >= Math.max(2, best.score * 0.6) &&
          results[1].entry.id !== best.entry.id) {
        html += "<br><br><em>Vous pouvez aussi me demander&nbsp;:</em> « " +
          results[1].entry.titre + " ».";
      }
      return { titre: best.entry.titre, html: html };
    }

    // Dans le périmètre mais pas de réponse précise
    return {
      titre: "Je n'ai pas cette précision",
      html: "Votre question concerne bien l'école, mais je n'ai pas l'information exacte. Vous pouvez reformuler, ou consulter le site officiel <a href='https://www.ensat.fr' target='_blank' rel='noopener'>www.ensat.fr</a> (tél. 05 34 32 39 00). Je peux vous parler des <em>formations</em>, <em>admissions</em>, <em>recherche</em>, <em>vie étudiante</em> ou du <em>contact</em>."
    };
  }

  /* ------------------------------------------------------------------ */
  /*  Affichage                                                          */
  /* ------------------------------------------------------------------ */
  function scrollToEnd() { chat.scrollTop = chat.scrollHeight; }

  function addUser(text) {
    var el = document.createElement("div");
    el.className = "msg user";
    var b = document.createElement("div");
    b.className = "bubble";
    b.textContent = text;
    el.appendChild(b);
    chat.appendChild(el);
    scrollToEnd();
  }

  function addBot(reply) {
    var el = document.createElement("div");
    el.className = "msg bot";
    el.innerHTML =
      '<div class="avatar">A</div>' +
      '<div class="bubble">' +
        (reply.titre ? '<span class="titre">' + reply.titre + "</span>" : "") +
        reply.html +
      "</div>";
    chat.appendChild(el);
    scrollToEnd();
    return el;
  }

  function showTyping() {
    var el = document.createElement("div");
    el.className = "msg bot typing";
    el.id = "typing";
    el.innerHTML = '<div class="avatar">A</div><div class="bubble"><span></span><span></span><span></span></div>';
    chat.appendChild(el);
    scrollToEnd();
  }
  function hideTyping() {
    var t = document.getElementById("typing");
    if (t) t.remove();
  }

  /* ------------------------------------------------------------------ */
  /*  Dialogue via l'API Claude (backend) avec repli local hors-ligne    */
  /* ------------------------------------------------------------------ */
  var history = []; // [{role:'user'|'assistant', content:'...'}]

  /* Rendu markdown minimal et sûr (échappe le HTML AVANT toute transformation,
     pour éviter toute injection depuis la réponse du modèle). */
  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function inlineMd(s) {
    return s
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>")
      // Liens markdown [texte](url) — y compris liens relatifs (PDF locaux)
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener">$1</a>')
      // URL nues (http/https), sans toucher à celles déjà dans un href="…"
      .replace(/(^|[\s(])(https?:\/\/[^\s<"]+)/g,
        '$1<a href="$2" target="_blank" rel="noopener">$2</a>')
      // Domaines écrits en « www.… » sans protocole (cas fréquent de Claude)
      .replace(/(^|[\s(])(www\.[^\s<"]*[^\s<".,;:!?)])/g,
        '$1<a href="https://$2" target="_blank" rel="noopener">$2</a>')
      // Chemins locaux nus vers un document (.pdf), ex : /documents/xxx.pdf
      .replace(/(^|[\s(])(\/[^\s<")]+\.pdf)/gi,
        '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
  }
  function renderMarkdown(text) {
    var lines = escapeHtml(text).split("\n");
    var out = "", inList = false;
    lines.forEach(function (line) {
      var m = line.match(/^\s*[-*]\s+(.*)$/);
      if (m) {
        if (!inList) { out += "<ul>"; inList = true; }
        out += "<li>" + inlineMd(m[1]) + "</li>";
      } else {
        if (inList) { out += "</ul>"; inList = false; }
        if (line.trim() === "") out += "<br>";
        else out += inlineMd(line) + "<br>";
      }
    });
    if (inList) out += "</ul>";
    return out.replace(/(<br>)+$/, ""); // pas de saut de ligne final superflu
  }

  /* --- Réseaux sociaux : logos de marque cliquables --- */
  var SOCIAL_ICONS = {
    Facebook: { color: "#1877F2", path: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" },
    Instagram: { color: "#E4405F", path: "M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0Zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03Zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162ZM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4Zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439Z" },
    X: { color: "#000000", path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" },
    LinkedIn: { color: "#0A66C2", path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065Zm1.782 13.019H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" },
    YouTube: { color: "#FF0000", path: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" }
  };
  function renderSocialRow() {
    var links = (KB.social || []).map(function (s) {
      var ic = SOCIAL_ICONS[s.name] || { color: "#333", path: "" };
      return '<a class="social-link" href="' + s.url + '" target="_blank" rel="noopener" ' +
        'title="' + s.name + '" aria-label="' + s.name + '" style="color:' + ic.color + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ic.path + '"/></svg></a>';
    }).join("");
    return '<div class="social-row">' + links + "</div>";
  }
  function isSocialQuery(text) {
    var n = normalize(text);
    return /\b(reseau|reseaux|social|sociaux|facebook|instagram|insta|linkedin|youtube|twitter)\b/.test(n);
  }

  // Crée une bulle agent vide que l'on remplit au fil du streaming.
  function addBotStreaming() {
    var el = document.createElement("div");
    el.className = "msg bot";
    el.innerHTML = '<div class="avatar">A</div><div class="bubble"></div>';
    chat.appendChild(el);
    var bubble = el.querySelector(".bubble");
    var buffer = "";
    scrollToEnd();
    return {
      append: function (t) {
        buffer += t;
        bubble.innerHTML = renderMarkdown(buffer); // rend **gras**, listes, liens
        scrollToEnd();
      },
      text: function () { return buffer; },
      appendHtml: function (html) {
        var d = document.createElement("div");
        d.innerHTML = html;
        while (d.firstChild) bubble.appendChild(d.firstChild);
        scrollToEnd();
      },
      remove: function () { el.remove(); }
    };
  }

  // Repli : moteur local (kb.js) si le backend est injoignable.
  function respondLocally(text) {
    var reply = answer(text);
    showTyping();
    setTimeout(function () {
      hideTyping();
      var el = addBot(reply);
      if (isSocialQuery(text)) {
        var d = document.createElement("div");
        d.innerHTML = renderSocialRow();
        el.querySelector(".bubble").appendChild(d.firstChild);
        scrollToEnd();
      }
      history.push({ role: "assistant", content: (reply.titre ? reply.titre + " — " : "") + reply.html.replace(/<[^>]+>/g, "") });
    }, 350);
  }

  function respond(text) {
    history.push({ role: "user", content: text });
    showTyping();

    fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history })
    })
      .then(function (resp) {
        if (!resp.ok || !resp.body) throw new Error("backend indisponible");
        hideTyping();
        var bot = addBotStreaming();
        var reader = resp.body.getReader();
        var decoder = new TextDecoder();
        var sseBuffer = "";
        var gotError = false;

        function processEvent(block) {
          var lines = block.split("\n");
          var ev = "message", data = "";
          lines.forEach(function (l) {
            if (l.indexOf("event:") === 0) ev = l.slice(6).trim();
            else if (l.indexOf("data:") === 0) data += l.slice(5).trim();
          });
          if (!data) return;
          var payload;
          try { payload = JSON.parse(data); } catch (e) { return; }
          if (ev === "delta" && payload.text) bot.append(payload.text);
          else if (ev === "error") { gotError = true; }
        }

        function pump() {
          return reader.read().then(function (res) {
            if (res.done) {
              if (gotError && !bot.text()) {
                bot.remove();
                respondLocally(text); // l'API a échoué côté serveur → repli
              } else if (bot.text()) {
                if (isSocialQuery(text)) bot.appendHtml(renderSocialRow());
                history.push({ role: "assistant", content: bot.text() });
              }
              return;
            }
            sseBuffer += decoder.decode(res.value, { stream: true });
            var parts = sseBuffer.split("\n\n");
            sseBuffer = parts.pop();
            parts.forEach(processEvent);
            return pump();
          });
        }
        return pump();
      })
      .catch(function () {
        // Backend injoignable (page ouverte sans serveur) → moteur local.
        hideTyping();
        respondLocally(text);
      });
  }

  /* ------------------------------------------------------------------ */
  /*  Interactions                                                       */
  /* ------------------------------------------------------------------ */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    addUser(text);
    input.value = "";
    respond(text);
  });

  function renderSuggestions() {
    KB.suggestions.forEach(function (q) {
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip";
      chip.textContent = q;
      chip.addEventListener("click", function () {
        addUser(q);
        respond(q);
      });
      suggestionsBox.appendChild(chip);
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Visionneuse de document intégrée (panneau de droite)               */
  /* ------------------------------------------------------------------ */
  var viewer = document.getElementById("viewer");
  var viewerTabs = document.getElementById("viewerTabs");
  var viewerFrames = document.getElementById("viewerFrames");
  var viewerOpenTab = document.getElementById("viewerOpenTab");
  var viewerClose = document.getElementById("viewerClose");

  var tabs = [];     // [{ id, url, frame, tabEl }]
  var activeId = null;
  var tabSeq = 0;

  function tabLabel(url, text) {
    text = (text || "").trim();
    if (text && !/^(https?:\/\/|www\.|\/)/i.test(text)) return text;
    try {
      var u = new URL(url, location.href);
      var seg = u.pathname.split("/").filter(Boolean).pop();
      return seg ? decodeURIComponent(seg) : u.hostname;
    } catch (e) {
      return text || url;
    }
  }

  function showViewer() {
    document.body.classList.add("viewer-open");
    viewer.setAttribute("aria-hidden", "false");
  }
  function closeViewer() {
    document.body.classList.remove("viewer-open");
    viewer.setAttribute("aria-hidden", "true");
    tabs.forEach(function (t) { t.frame.remove(); t.tabEl.remove(); });
    tabs = [];
    activeId = null;
  }
  function activateTab(id) {
    activeId = id;
    tabs.forEach(function (t) {
      var on = t.id === id;
      t.frame.style.display = on ? "block" : "none";
      t.tabEl.classList.toggle("active", on);
      t.tabEl.setAttribute("aria-selected", on ? "true" : "false");
      if (on) viewerOpenTab.href = t.url;
    });
  }
  function closeTab(id) {
    var i = -1;
    tabs.forEach(function (t, k) { if (t.id === id) i = k; });
    if (i < 0) return;
    tabs[i].frame.remove();
    tabs[i].tabEl.remove();
    tabs.splice(i, 1);
    if (tabs.length === 0) { closeViewer(); return; }
    if (activeId === id) activateTab(tabs[Math.max(0, i - 1)].id);
  }

  function openInViewer(url, label) {
    // Onglet déjà ouvert sur la même URL → on l'active.
    var existing = null;
    tabs.forEach(function (t) { if (t.url === url) existing = t; });
    if (existing) { showViewer(); activateTab(existing.id); return; }

    var id = ++tabSeq;
    var title = tabLabel(url, label);

    var frame = document.createElement("iframe");
    frame.className = "viewer-frame";
    frame.title = title;
    frame.src = url;
    viewerFrames.appendChild(frame);

    var tabEl = document.createElement("div");
    tabEl.className = "viewer-tab";
    tabEl.setAttribute("role", "tab");
    var nameBtn = document.createElement("button");
    nameBtn.type = "button";
    nameBtn.className = "viewer-tab-name";
    nameBtn.textContent = title;
    nameBtn.title = title;
    nameBtn.addEventListener("click", function () { activateTab(id); });
    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "viewer-tab-close";
    closeBtn.setAttribute("aria-label", "Fermer l'onglet");
    closeBtn.textContent = "×"; // ×
    closeBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      closeTab(id);
    });
    tabEl.appendChild(nameBtn);
    tabEl.appendChild(closeBtn);
    viewerTabs.appendChild(tabEl);

    tabs.push({ id: id, url: url, frame: frame, tabEl: tabEl });
    showViewer();
    activateTab(id);
  }

  viewerClose.addEventListener("click", closeViewer);

  // Tout lien web (PDF ou page) de la conversation ouvre un ONGLET dans la
  // visionneuse intégrée. (mailto:, tel:… restent natifs.)
  chat.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a") : null;
    if (!a) return;
    // Les logos de réseaux sociaux s'ouvrent dans un vrai onglet
    // (ces sites interdisent l'affichage en iframe).
    if (a.classList.contains("social-link")) return;
    var protocol = a.protocol; // résolu en absolu (http:/https: pour liens relatifs)
    if (protocol === "http:" || protocol === "https:") {
      e.preventDefault();
      openInViewer(a.href, (a.textContent || "Document").trim());
    }
  });

  /* ------------------------------------------------------------------ */
  /*  Démarrage                                                          */
  /* ------------------------------------------------------------------ */
  renderSuggestions();
  addBot({
    titre: "Bienvenue à AgroToulouse",
    html: "Je suis l'<strong>agent d'accueil</strong> de l'École Nationale Supérieure Agronomique de Toulouse (ENSAT). Je réponds à vos questions sur l'école&nbsp;: formations, admissions, recherche, vie étudiante, contact… Comment puis-je vous aider&nbsp;?"
  });
})();

/* ====================================================================
 *  ARCHITECTURE
 * --------------------------------------------------------------------
 *  - Mode principal : l'agent dialogue via l'API Claude. Le frontend
 *    appelle POST /api/chat (streaming SSE) servi par ../server/server.js.
 *    Le prompt système (rôle + gardes-fous + base de connaissances) y est
 *    construit côté serveur ; la clé API n'est JAMAIS exposée au navigateur.
 *  - Repli automatique : si le backend est injoignable (page ouverte sans
 *    serveur), l'agent bascule sur le moteur local de kb.js — gardes-fous
 *    de périmètre inclus — pour rester fonctionnel hors-ligne.
 *  Voir ../server/ et le README pour le lancement.
 * ==================================================================== */
