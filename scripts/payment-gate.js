/**
 * Access gate — drag the gun into the trash can to enter DISEC.
 * Skip also unlocks. Then reveals the main DISEC site UI.
 */
(function () {
  var gate = document.getElementById("payment-gate");
  var siteApp = document.getElementById("site-app");
  if (!gate) return;

  var unlocked = false;
  var deposited = false;
  var isDragging = false;
  var gunEl = null;
  var trashEl = null;
  var sceneEl = null;
  var dropZone = null;
  var timers = [];

  function clearTimers() {
    timers.forEach(function (id) {
      clearTimeout(id);
    });
    timers = [];
  }

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    clearTimers();
    var msg = gate.querySelector("[data-pay-success]");
    if (msg) msg.hidden = false;
    timers.push(
      setTimeout(function () {
        gate.hidden = true;
        gate.setAttribute("aria-hidden", "true");
        document.body.classList.remove("payment-open");
        if (siteApp) {
          siteApp.hidden = false;
          siteApp.removeAttribute("aria-hidden");
        }
        window.scrollTo(0, 0);
      }, 1200)
    );
  }

  function placeGunHome() {
    if (!gunEl || !sceneEl) return;
    gunEl.classList.remove("is-dragging", "is-deposited", "is-free", "is-swallowed");
    gunEl.style.position = "";
    gunEl.style.left = "";
    gunEl.style.top = "";
    gunEl.style.transform = "";
    gunEl.style.zIndex = "";
    gunEl.style.right = "";
    gunEl.style.bottom = "";
    gunEl.style.margin = "";
    gunEl.style.pointerEvents = "";
    gunEl.style.opacity = "";
  }

  function placeGunAt(x, y) {
    if (!gunEl) return;
    gunEl.style.left = x + "px";
    gunEl.style.top = y + "px";
    gunEl.style.right = "auto";
    gunEl.style.bottom = "auto";
    gunEl.style.margin = "0";
    gunEl.style.transform = "none";
  }

  function placeGunOnCursor(clientX, clientY) {
    if (!gunEl) return;
    var w = gunEl.offsetWidth || 160;
    var h = gunEl.offsetHeight || 90;
    placeGunAt(clientX - w / 2, clientY - h / 2);
  }

  function gunCenter() {
    if (!gunEl) return null;
    var r = gunEl.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function isOverTrash() {
    var zone = dropZone || trashEl;
    if (!zone) return false;
    var c = gunCenter();
    if (!c) return false;
    var r = zone.getBoundingClientRect();
    // Aim for the open mouth of the can (upper half, inset sides)
    var padX = r.width * 0.12;
    var mouthTop = r.top + r.height * 0.02;
    var mouthBottom = r.top + r.height * 0.55;
    return (
      c.x >= r.left + padX &&
      c.x <= r.right - padX &&
      c.y >= mouthTop &&
      c.y <= mouthBottom
    );
  }

  function depositGun() {
    if (deposited || unlocked) return;
    deposited = true;
    isDragging = false;

    var hint = gate.querySelector("[data-pay-hint]");
    if (hint) hint.textContent = "Weapon disposed — entering DISEC…";

    gunEl.classList.remove("is-dragging");
    gunEl.classList.add("is-deposited");

    var trash = trashEl.getBoundingClientRect();
    var targetX = trash.left + trash.width * 0.5 - gunEl.offsetWidth * 0.5;
    var targetY = trash.top + trash.height * 0.18 - gunEl.offsetHeight * 0.5;
    gunEl.style.position = "fixed";
    gunEl.style.left = targetX + "px";
    gunEl.style.top = targetY + "px";
    gunEl.style.zIndex = "5";

    timers.push(
      setTimeout(function () {
        gunEl.classList.add("is-swallowed");
      }, 80)
    );

    timers.push(
      setTimeout(function () {
        unlock();
      }, 900)
    );
  }

  function render() {
    clearTimers();
    deposited = false;
    isDragging = false;

    gate.innerHTML =
      '<div class="gate-screen payment-screen trash-screen" role="dialog" aria-labelledby="gate-title" aria-describedby="gate-desc">' +
      '<h2 id="gate-title">Delegate access</h2>' +
      '<p id="gate-desc" class="payment-desc">Drag the gun into the trash to enter the DISEC committee portal.</p>' +
      '<div class="trash-scene" data-scene>' +
      '<div class="trash-can-wrap" data-drop-zone>' +
      '<img class="trash-can" data-trash src="assets/gate/trash.png?v=20260804a" alt="Trash can" draggable="false">' +
      "</div>" +
      '<div class="trash-gun" data-gun role="img" aria-label="Gun — drag into the trash" tabindex="0">' +
      '<img src="assets/gate/gun.png?v=20260804a" alt="" draggable="false">' +
      "</div>" +
      "</div>" +
      '<p class="payment-hint" data-pay-hint>Drag the gun into the trash to continue</p>' +
      '<p class="payment-success" data-pay-success hidden>Disposed. Welcome to DISEC.</p>' +
      '<button type="button" class="payment-skip" data-skip>Skip — enter without disposing</button>' +
      "</div>";

    gunEl = gate.querySelector("[data-gun]");
    trashEl = gate.querySelector("[data-trash]");
    dropZone = gate.querySelector("[data-drop-zone]");
    sceneEl = gate.querySelector("[data-scene]");
    placeGunHome();

    gate.querySelector("[data-skip]").addEventListener("click", function () {
      clearTimers();
      unlock();
    });

    gunEl.addEventListener("pointerdown", function (e) {
      if (deposited || unlocked) return;
      e.preventDefault();
      isDragging = true;
      gunEl.classList.add("is-dragging", "is-free");
      gunEl.style.position = "fixed";
      gunEl.style.zIndex = "30";
      placeGunOnCursor(e.clientX, e.clientY);
      try {
        gunEl.setPointerCapture(e.pointerId);
      } catch (err) {}
    });

    gunEl.addEventListener("pointermove", function (e) {
      if (!isDragging || deposited) return;
      placeGunOnCursor(e.clientX, e.clientY);
      if (dropZone) {
        dropZone.classList.toggle("is-target", isOverTrash());
      }
    });

    function endDrag() {
      if (!isDragging) return;
      isDragging = false;
      gunEl.classList.remove("is-dragging");
      if (dropZone) dropZone.classList.remove("is-target");
      if (isOverTrash()) {
        depositGun();
      } else {
        placeGunHome();
      }
    }

    gunEl.addEventListener("pointerup", endDrag);
    gunEl.addEventListener("pointercancel", endDrag);

    gunEl.addEventListener("keydown", function (e) {
      if (deposited || unlocked) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        depositGun();
      }
    });
  }

  window.addEventListener("disec:show-payment", function () {
    if (!unlocked) render();
  });
})();
