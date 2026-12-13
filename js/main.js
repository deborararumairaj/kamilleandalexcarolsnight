(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Envelope ---------- */

  var hero = document.querySelector(".hero");
  var opened = false;

  document.body.classList.add("is-locked");

  // Every visit, including a refresh, starts at the sealed envelope
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) location.reload();
  });


  /* ---------- Soundtrack ---------- */

  var carol = document.getElementById("carol");
  var soundBtn = document.querySelector(".sound-toggle");
  var soundLabel = soundBtn.querySelector(".sound-toggle__label");

  function updateSoundButton() {
    var playing = !carol.paused && !carol.ended;
    soundBtn.classList.toggle("is-playing", playing);
    soundBtn.setAttribute("aria-pressed", String(playing));
    soundLabel.textContent = playing ? "Sound on" : carol.ended ? "Play again" : "Sound off";
    soundBtn.setAttribute("aria-label", playing ? "Pause the carol" : "Play the carol");
  }

  function playCarol() {
    if (carol.ended) carol.currentTime = 0;
    var p = carol.play();
    if (p && p.catch) p.catch(updateSoundButton);
  }

  soundBtn.addEventListener("click", function () {
    // Before opening, the button is a reminder to turn the sound on; tapping it opens the invitation
    if (!opened) return openEnvelope();
    if (carol.paused || carol.ended) playCarol();
    else carol.pause();
  });
  ["play", "pause", "ended"].forEach(function (evt) {
    carol.addEventListener(evt, updateSoundButton);
  });

  /* ---------- Envelope → card → note ---------- */

  function openEnvelope() {
    if (opened) return;
    opened = true;

    hero.classList.add("is-opening");
    // Start the carol right away: browsers only allow sound straight after a tap
    playCarol();
    soundBtn.classList.add("is-visible");

    // seal + flap + card sliding out, then the letter is pulled out and grows,
    // with the note continuing below the card on the same sheet
    var leaveAt = reduceMotion ? 0 : 2200;
    var letterAt = reduceMotion ? 0 : 2800;

    setTimeout(function () { hero.classList.add("is-leaving"); }, leaveAt);
    setTimeout(showLetter, letterAt);
  }

  function showLetter() {
    hero.classList.add("is-card");
    document.body.classList.remove("is-locked");
    var letter = document.querySelector(".letter");
    letter.setAttribute("tabindex", "-1");
    letter.focus({ preventScroll: true });
  }

  document.querySelector(".seal").addEventListener("click", openEnvelope);
  document.querySelector(".open-btn").addEventListener("click", openEnvelope);
  document.querySelector(".envelope").addEventListener("click", openEnvelope);

  /* ---------- Gallery ---------- */

  var grid = document.getElementById("gallery-grid");
  var photos = (window.PHOTOS || []).map(function (p) {
    return typeof p === "string" ? { src: p, caption: "" } : p;
  });

  if (photos.length === 0) {
    // Placeholder tiles until the real photos are added
    var ratios = ["4 / 5", "4 / 3", "1 / 1", "3 / 4", "16 / 10", "4 / 5", "1 / 1", "4 / 3", "3 / 4"];
    ratios.forEach(function (ratio) {
      var tile = document.createElement("div");
      tile.className = "photo photo--placeholder";
      tile.innerHTML = '<div class="placeholder-art" style="aspect-ratio:' + ratio + '"><b>✦</b>Photo coming soon</div>';
      grid.appendChild(tile);
    });
    return;
  }

  /* Little bits of Christmas cheer on some of the photos */
  var DECOR = {
    bauble: function (color) {
      return '<svg viewBox="0 0 40 74" aria-hidden="true"><defs><radialGradient id="b' + color.slice(1) + '" cx="35%" cy="35%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="' + color + '"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient></defs>' +
        '<line x1="20" y1="0" x2="20" y2="26" stroke="#c9a24f" stroke-width="1.2"/>' +
        '<rect x="15.5" y="24" width="9" height="7" rx="1.5" fill="#d4ab57"/>' +
        '<circle cx="20" cy="48" r="17" fill="' + color + '"/><circle cx="20" cy="48" r="17" fill="url(#b' + color.slice(1) + ')"/>' +
        '<path d="M4 45 Q20 53 36 45" fill="none" stroke="#f1d58b" stroke-width="2" opacity=".85"/>' +
        '<path d="M5 52 Q20 60 35 52" fill="none" stroke="#f1d58b" stroke-width="1" opacity=".6"/></svg>';
    },
    hat: '<svg viewBox="0 0 84 70" aria-hidden="true"><path d="M10 52 C16 28 34 9 57 10 C66 11 73 19 75 32 C67 25 59 25 55 31 C49 39 47 46 47 52 Z" fill="#c22a38"/><path d="M10 52 C16 28 34 9 57 10 C50 14 36 26 30 52 Z" fill="#fff" opacity=".12"/><rect x="4" y="47" width="50" height="15" rx="7.5" fill="#fbf7ef"/><circle cx="75" cy="34" r="7.5" fill="#fbf7ef"/></svg>',
    holly: '<svg viewBox="0 0 80 60" aria-hidden="true"><path d="M40 34 C30 20 14 18 2 24 C8 26 8 30 4 34 C10 34 12 38 10 42 C20 38 32 40 40 34Z" fill="#1d5a32"/><path d="M40 34 C50 18 66 16 78 22 C72 24 72 28 76 32 C70 32 68 36 70 40 C60 36 48 40 40 34Z" fill="#256b3c"/><path d="M40 34 C22 28 12 29 6 30 M40 34 C58 26 68 27 74 28" stroke="#0f3a1e" stroke-width="1" fill="none"/><circle cx="36" cy="38" r="6" fill="#c22a38"/><circle cx="46" cy="38" r="6" fill="#a51d2b"/><circle cx="41" cy="30" r="6" fill="#d1394a"/><circle cx="39" cy="28" r="1.8" fill="#fff" opacity=".7"/></svg>',
    tree: '<svg viewBox="0 0 60 80" aria-hidden="true"><rect x="26" y="66" width="8" height="10" fill="#6b4423"/><path d="M30 8 L52 42 L8 42Z M30 22 L56 60 L4 60Z M30 38 L58 70 L2 70Z" fill="#1f6b3a"/><path d="M30 8 L52 42 L30 42Z M30 22 L56 60 L30 60Z M30 38 L58 70 L30 70Z" fill="#000" opacity=".12"/><circle cx="22" cy="36" r="2.6" fill="#c22a38"/><circle cx="38" cy="50" r="2.6" fill="#f1d58b"/><circle cx="18" cy="56" r="2.6" fill="#f1d58b"/><circle cx="42" cy="64" r="2.6" fill="#c22a38"/><circle cx="28" cy="62" r="2.6" fill="#fff"/><path d="M30 0 l2.4 5.2 5.6.6 -4.2 3.8 1.2 5.6 -5-2.9 -5 2.9 1.2-5.6 -4.2-3.8 5.6-.6z" fill="#f1d58b"/></svg>',
    sparkles: '<svg viewBox="0 0 70 70" aria-hidden="true"><path class="tw tw1" d="M35 4 C37 22 40 26 58 28 C40 30 37 34 35 52 C33 34 30 30 12 28 C30 26 33 22 35 4Z" fill="#f6e3a6"/><path class="tw tw2" d="M58 44 C59 52 60 53 68 54 C60 55 59 56 58 64 C57 56 56 55 48 54 C56 53 57 52 58 44Z" fill="#fff"/><path class="tw tw3" d="M12 46 C13 52 14 53 20 54 C14 55 13 56 12 62 C11 56 10 55 4 54 C10 53 11 52 12 46Z" fill="#f1d58b"/></svg>',
    cane: '<svg viewBox="0 0 44 80" aria-hidden="true"><path d="M14 76 V26 a13 13 0 0 1 26 0 v4" fill="none" stroke="#fbf7ef" stroke-width="8" stroke-linecap="round"/><path d="M14 76 V26 a13 13 0 0 1 26 0 v4" fill="none" stroke="#c22a38" stroke-width="8" stroke-linecap="round" stroke-dasharray="6 7"/></svg>',
    gift: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="26" width="48" height="34" rx="2" fill="#a51d2b"/><rect x="4" y="18" width="56" height="12" rx="2" fill="#c22a38"/><rect x="28" y="18" width="8" height="42" fill="#f1d58b"/><path d="M32 18 C24 4 10 8 16 16 C20 20 28 19 32 18Z M32 18 C40 4 54 8 48 16 C44 20 36 19 32 18Z" fill="#d4ab57"/></svg>'
  };
  var DECOR_PLAN = [
    { type: "bauble", color: "#b81f2e" }, { type: "hat" }, null, { type: "sparkles" }, { type: "holly" }, null,
    { type: "tree" }, { type: "bauble", color: "#1f6b3a" }, null, { type: "cane" }, { type: "sparkles" }, null,
    { type: "gift" }, { type: "bauble", color: "#c9a24f" }, null, { type: "holly" }, { type: "hat" }, null
  ];

  function addDecoration(tile, i) {
    var plan = DECOR_PLAN[i % DECOR_PLAN.length];
    if (!plan) return;
    var el = document.createElement("span");
    el.className = "decor decor--" + plan.type;
    if (plan.type === "bauble") el.style.left = (18 + (i * 37) % 60) + "%";
    el.innerHTML = plan.type === "bauble" ? DECOR.bauble(plan.color) : DECOR[plan.type];
    tile.appendChild(el);
  }

  var tiles = [];
  photos.forEach(function (photo, i) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "photo";
    btn.setAttribute("aria-label", photo.caption ? "View photo: " + photo.caption : "View photo " + (i + 1));

    var img = document.createElement("img");
    img.src = photo.src;
    img.alt = photo.caption || "Christmas Cheer photo " + (i + 1);
    if (photo.width && photo.height) {
      img.width = photo.width;
      img.height = photo.height;
    }
    img.loading = "lazy";
    img.decoding = "async";
    btn.appendChild(img);

    if (photo.caption) {
      var cap = document.createElement("span");
      cap.className = "photo__caption";
      cap.textContent = photo.caption;
      btn.appendChild(cap);
    }

    addDecoration(btn, i);
    btn.addEventListener("click", function () { openLightbox(i); });
    tiles.push({ el: btn, ratio: photo.width && photo.height ? photo.height / photo.width : 1 });
  });

  layoutGallery();
  var lastCols = 0;
  window.addEventListener("resize", function () {
    if (columnCount() !== lastCols) layoutGallery();
  });

  // Masonry that keeps the chosen order reading left to right:
  // each photo goes into whichever column is currently shortest.
  function columnCount() {
    var w = grid.clientWidth;
    return w < 560 ? 1 : w < 900 ? 2 : 3;
  }

  function layoutGallery() {
    var n = columnCount();
    lastCols = n;
    grid.innerHTML = "";
    var cols = [], heights = [];
    for (var c = 0; c < n; c++) {
      var col = document.createElement("div");
      col.className = "gallery__col";
      grid.appendChild(col);
      cols.push(col);
      heights.push(0);
    }
    tiles.forEach(function (t) {
      var shortest = heights.indexOf(Math.min.apply(null, heights));
      cols[shortest].appendChild(t.el);
      heights[shortest] += t.ratio + 0.08;
    });
  }

  /* ---------- Downloads ---------- */

  function downloadName(i, set) {
    var n = String(i + 1);
    if (n.length < 2) n = "0" + n;
    return "Hopes-Christmas-Cheer-2026-" + n + (set === "original" ? "-full" : "-HD") + ".jpg";
  }

  function formatSize(bytes) {
    return bytes ? "(" + Math.round(bytes / 1048576) + " MB)" : "";
  }

  var bytes = window.PHOTO_BYTES || {};
  document.querySelectorAll(".downloads [data-size]").forEach(function (el) {
    el.textContent = formatSize(bytes[el.getAttribute("data-size")]);
  });

  var dlButtons = document.querySelectorAll(".dl-btn");
  var dlStatus = document.querySelector(".downloads__status");
  if (!photos.length) document.getElementById("downloads").hidden = true;

  function loadZipLibrary() {
    if (window.JSZip) return Promise.resolve(window.JSZip);
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";
      s.onload = function () { resolve(window.JSZip); };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  // Builds the zip in the browser, so no huge zip file has to be hosted
  function downloadAll(set) {
    dlButtons.forEach(function (b) { b.disabled = true; });
    var done = 0;
    dlStatus.textContent = "Getting the photos ready…";
    loadZipLibrary().then(function (JSZip) {
      var zip = new JSZip();
      var folder = zip.folder("Hope’s Christmas Cheer & Carol Singing 2026");
      return Promise.all(photos.map(function (photo, i) {
        return fetch(photo[set] || photo.full || photo.src)
          .then(function (res) {
            if (!res.ok) throw new Error(res.status);
            return res.blob();
          })
          .then(function (blob) {
            folder.file(downloadName(i, set), blob);
            done++;
            dlStatus.textContent = "Getting the photos ready… " + done + " of " + photos.length;
          });
      })).then(function () {
        dlStatus.textContent = "Packing the zip file…";
        return zip.generateAsync({ type: "blob", compression: "STORE" });
      });
    }).then(function (blob) {
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "Hopes-Christmas-Cheer-2026-" + (set === "original" ? "full-quality" : "HD") + ".zip";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      dlStatus.textContent = "Done! Check your downloads folder.";
    }).catch(function () {
      dlStatus.textContent = "Sorry, that didn't work. Please try again, or open a photo to save it on its own.";
    }).then(function () {
      dlButtons.forEach(function (b) { b.disabled = false; });
    });
  }

  dlButtons.forEach(function (btn) {
    btn.addEventListener("click", function () { downloadAll(btn.getAttribute("data-set")); });
  });

  /* ---------- Lightbox ---------- */

  var box = document.getElementById("lightbox");
  var boxImg = box.querySelector(".lightbox__img");
  var boxCap = box.querySelector(".lightbox__caption");
  var current = 0;
  var lastFocus = null;

  var boxLinks = box.querySelectorAll(".dl-link");

  function show(i) {
    current = (i + photos.length) % photos.length;
    boxImg.src = photos[current].full || photos[current].src;
    boxImg.alt = photos[current].caption || "Christmas Cheer photo " + (current + 1);
    boxCap.textContent = photos[current].caption || "";
    boxLinks.forEach(function (link) {
      var set = link.getAttribute("data-set");
      link.href = photos[current][set] || photos[current].full || photos[current].src;
      link.download = downloadName(current, set);
    });
  }

  function openLightbox(i) {
    lastFocus = document.activeElement;
    show(i);
    box.hidden = false;
    document.body.classList.add("is-locked");
    box.querySelector(".lightbox__close").focus();
  }

  function closeLightbox() {
    box.hidden = true;
    document.body.classList.remove("is-locked");
    if (lastFocus) lastFocus.focus();
  }

  box.querySelector(".lightbox__close").addEventListener("click", closeLightbox);
  box.querySelector(".lightbox__nav--prev").addEventListener("click", function () { show(current - 1); });
  box.querySelector(".lightbox__nav--next").addEventListener("click", function () { show(current + 1); });
  box.addEventListener("click", function (e) {
    if (e.target === box || e.target.classList.contains("lightbox__figure")) closeLightbox();
  });

  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") show(current - 1);
    else if (e.key === "ArrowRight") show(current + 1);
  });

  // Swipe on phones
  var touchX = null;
  box.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });
})();
