(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Envelope ---------- */

  var hero = document.querySelector(".hero");
  var opened = false;

  document.body.classList.add("is-locked");

  var cover = document.querySelector(".card__cover");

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
    if (carol.paused || carol.ended) playCarol();
    else carol.pause();
  });
  ["play", "pause", "ended"].forEach(function (evt) {
    carol.addEventListener(evt, updateSoundButton);
  });
  var cardTimer = null;
  var cardOpened = false;

  function openEnvelope() {
    if (opened) return;
    opened = true;

    hero.classList.add("is-opening");
    // Start the carol right away: browsers only allow sound straight after a tap
    playCarol();
    soundBtn.classList.add("is-visible");

    // seal + flap + card sliding out, then the envelope drops away
    var leaveAt = reduceMotion ? 0 : 2400;
    var cardAt = reduceMotion ? 0 : 3000;
    // how long the "Thank you" card stays closed before it opens
    var holdCard = reduceMotion ? 600 : 2200;

    setTimeout(function () { hero.classList.add("is-leaving"); }, leaveAt);
    setTimeout(function () {
      hero.classList.add("is-card");
      cover.focus({ preventScroll: true });
      cardTimer = setTimeout(openCard, holdCard);
    }, cardAt);
  }

  function openCard() {
    if (cardOpened) return;
    cardOpened = true;
    clearTimeout(cardTimer);

    hero.classList.add("is-card-open");
    document.body.classList.remove("is-locked");
    cover.setAttribute("tabindex", "-1");
    var note = document.querySelector(".note");
    note.setAttribute("tabindex", "-1");
    note.focus({ preventScroll: true });
  }

  document.querySelector(".seal").addEventListener("click", openEnvelope);
  document.querySelector(".open-btn").addEventListener("click", openEnvelope);
  document.querySelector(".envelope").addEventListener("click", openEnvelope);
  cover.addEventListener("click", openCard);
  cover.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openCard(); }
  });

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

  photos.forEach(function (photo, i) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "photo";
    btn.setAttribute("aria-label", photo.caption ? "View photo: " + photo.caption : "View photo " + (i + 1));

    var img = document.createElement("img");
    img.src = photo.src;
    img.alt = photo.caption || "Carols Night photo " + (i + 1);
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

    btn.addEventListener("click", function () { openLightbox(i); });
    grid.appendChild(btn);
  });

  /* ---------- Lightbox ---------- */

  var box = document.getElementById("lightbox");
  var boxImg = box.querySelector(".lightbox__img");
  var boxCap = box.querySelector(".lightbox__caption");
  var current = 0;
  var lastFocus = null;

  function show(i) {
    current = (i + photos.length) % photos.length;
    boxImg.src = photos[current].full || photos[current].src;
    boxImg.alt = photos[current].caption || "Carols Night photo " + (current + 1);
    boxCap.textContent = photos[current].caption || "";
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
