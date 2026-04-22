(function () {
  function localAssetUrl(value) {
    if (!value || value.indexOf("/assets/") !== 0) return "";
    return value.replace(/"/g, "%22");
  }

  function restoreLocalLazyAssets() {
    document.querySelectorAll(".t-bgimg[data-original^='/assets/'], .t-bgimg[data-original^=\"/assets/\"]").forEach(function (element) {
      var asset = localAssetUrl(element.getAttribute("data-original"));
      if (!asset) return;
      element.style.backgroundImage = 'url("' + asset + '")';
    });

    document.querySelectorAll("img.t-img[data-original^='/assets/'], img.t-img[data-original^=\"/assets/\"]").forEach(function (image) {
      var asset = localAssetUrl(image.getAttribute("data-original"));
      if (!asset) return;
      if (image.getAttribute("src") !== asset) image.setAttribute("src", asset);
    });
  }

  restoreLocalLazyAssets();
  window.addEventListener("load", restoreLocalLazyAssets);
  document.addEventListener("scroll", restoreLocalLazyAssets, { passive: true });

  var lazyFixCount = 0;
  var lazyFixTimer = window.setInterval(function () {
    restoreLocalLazyAssets();
    lazyFixCount += 1;
    if (lazyFixCount > 20) window.clearInterval(lazyFixTimer);
  }, 250);

  var zeroPopupOverlay = document.createElement("div");
  zeroPopupOverlay.className = "sappo-zero-popup-overlay";
  document.body.appendChild(zeroPopupOverlay);

  function closeZeroPopup() {
    document.querySelectorAll(".sappo-zero-popup-open").forEach(function (popup) {
      popup.classList.remove("sappo-zero-popup-open");
      popup.setAttribute("anku-popup-atatus", "closed");
      popup.style.setProperty("opacity", "0", "important");
      popup.style.setProperty("pointer-events", "none", "important");
      popup.style.setProperty("z-index", "-9999", "important");
    });
    zeroPopupOverlay.classList.remove("is-open");
    document.body.classList.remove("sappo-zero-popup-is-open");
  }

  function openZeroPopup(target) {
    if (!target) return;
    closeZeroPopup();
    target.classList.add("sappo-zero-popup-open");
    target.setAttribute("anku-popup-atatus", "opened");
    target.style.setProperty("opacity", "1", "important");
    target.style.setProperty("pointer-events", "all", "important");
    target.style.setProperty("z-index", "100001", "important");
    zeroPopupOverlay.classList.add("is-open");
    document.body.classList.add("sappo-zero-popup-is-open");
    if (typeof window.t396_init === "function") {
      window.t396_init(target.id.replace("rec", ""));
    }
  }

  var cookie = document.querySelector(".t886");
  if (cookie && localStorage.getItem("sappoCookieOk") !== "yes") {
    cookie.classList.remove("t886_closed");
  }

  document.addEventListener("click", function (event) {
    var cookieButton = event.target.closest(".t886__btn");
    if (cookieButton && cookie) {
      cookie.classList.add("t886_closed");
      localStorage.setItem("sappoCookieOk", "yes");
    }

    var zeroPopupLink = event.target.closest(".open-popup a[href^='#rec'], a.open-popup[href^='#rec']");
    if (zeroPopupLink) {
      var zeroPopup = document.querySelector(zeroPopupLink.getAttribute("href"));
      if (zeroPopup) {
        event.preventDefault();
        openZeroPopup(zeroPopup);
      }
    }

    var popupLink = event.target.closest('a[href^="#popup:"]');
    if (popupLink) {
      var selector = popupLink.getAttribute("href").replace("#popup:", "");
      var popup = document.querySelector('.t-popup[data-tooltip-hook="#popup:' + selector + '"]');
      if (popup) {
        event.preventDefault();
        popup.classList.add("t-popup_show");
        popup.style.display = "block";
        document.body.classList.add("t-body_popupshowed");
      }
    }

    if (event.target.closest(".sappo-zero-popup-overlay, .t396__filter, .t396__carrier, a[href='#popup-close']")) {
      var activeZeroPopup = document.querySelector(".sappo-zero-popup-open");
      if (activeZeroPopup) {
        event.preventDefault();
        closeZeroPopup();
      }
    }

    if (event.target.closest(".t-popup__close, a[href='#close'], a[href='#popup-close']")) {
      var activePopup = event.target.closest(".t-popup") || document.querySelector(".t-popup_show");
      if (activePopup) {
        event.preventDefault();
        activePopup.classList.remove("t-popup_show");
        activePopup.style.display = "none";
        document.body.classList.remove("t-body_popupshowed");
      }
    }
  });

  document.addEventListener(
    "submit",
    function (event) {
      var form = event.target.closest("form");
      if (!form) return;
      event.preventDefault();
      event.stopImmediatePropagation();

      var required = form.querySelectorAll("[data-tilda-req='1'], [aria-required='true']");
      var valid = true;
      required.forEach(function (input) {
        if ((input.type === "checkbox" && !input.checked) || (input.type !== "checkbox" && !input.value.trim())) {
          valid = false;
          input.classList.add("sappo-input-error");
        } else {
          input.classList.remove("sappo-input-error");
        }
      });

      var success = form.querySelector(".js-successbox");
      var errorBox = form.querySelector(".js-errorbox-all");
      if (!valid) {
        if (errorBox) {
          errorBox.style.display = "block";
          var item = errorBox.querySelector(".js-rule-error-req");
          if (item) item.textContent = "Заполните обязательные поля";
        }
        return;
      }

      if (errorBox) errorBox.style.display = "none";
      if (success) {
        success.textContent = success.getAttribute("data-success-message") || "Заявка отправлена. Мы свяжемся с вами.";
        success.style.display = "block";
      }
      form.reset();
    },
    true
  );

  function setupReviewsSlider() {
    var viewport = document.querySelector("[data-sappo-reviews]");
    if (!viewport) return;

    var track = viewport.querySelector(".sappo-reviews__track");
    var cards = Array.prototype.slice.call(viewport.querySelectorAll(".sappo-reviews__card"));
    var prev = document.querySelector("[data-sappo-reviews-prev]");
    var next = document.querySelector("[data-sappo-reviews-next]");
    if (!track || !cards.length || !prev || !next) return;

    var index = 0;

    function visibleCount() {
      return window.matchMedia("(max-width: 520px)").matches ? 1 : 2;
    }

    function maxIndex() {
      return Math.max(0, cards.length - visibleCount());
    }

    function cardStep() {
      if (cards.length < 2) return cards[0].getBoundingClientRect().width;
      return cards[1].offsetLeft - cards[0].offsetLeft;
    }

    function update() {
      index = Math.max(0, Math.min(index, maxIndex()));
      track.style.transform = "translateX(" + (-index * cardStep()) + "px)";
      prev.disabled = index === 0;
      next.disabled = index >= maxIndex();
    }

    prev.addEventListener("click", function () {
      index -= visibleCount();
      update();
    });

    next.addEventListener("click", function () {
      index += visibleCount();
      update();
    });

    window.addEventListener("resize", update);
    update();
  }

  setupReviewsSlider();

  var map = document.getElementById("map");
  if (map) {
    map.classList.add("sappo-map-placeholder");
    map.innerHTML = "<span>Санкт-Петербург, пр. Юрия Гагарина, д. 2, корп. 3</span>";
  }
})();
