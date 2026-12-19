const birthdayTitle = document.querySelector("#birthday-title");
const titleText = birthdayTitle.textContent.trim();
let letterIndex = 0;

birthdayTitle.setAttribute("aria-label", titleText);
birthdayTitle.textContent = "";

titleText.split(/\s+/).forEach((word, wordIndex) => {
  if (wordIndex > 0) birthdayTitle.append(" ");

  const wordSpan = document.createElement("span");
  wordSpan.className = "birthday-word";
  wordSpan.setAttribute("aria-hidden", "true");

  for (const letter of word) {
    const letterSpan = document.createElement("span");
    letterSpan.className = "birthday-letter";
    letterSpan.textContent = letter;
    letterSpan.style.animationDelay = `${letterIndex * 75}ms`;

    wordSpan.append(letterSpan);
    letterIndex++;
  }

  birthdayTitle.append(wordSpan);
});

const openingScreen = birthdayTitle.closest(".birthday-opening");
const wishScreen = document.querySelector("#birthday-wish");
const laterScreen = document.querySelector("#birthday-later");
const photoBoothScreen = document.querySelector("#photo-booth");

function showBirthdayScreen(screen) {
  const screens = [openingScreen, wishScreen, laterScreen, photoBoothScreen];

  screens.forEach((item) => {
    item.hidden = item !== screen;
  });

  const heading = screen.querySelector("h1, h2");
  heading.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

document.querySelector("#show-surprise").addEventListener("click", () => {
  showBirthdayScreen(wishScreen);
  launchBirthdayConfetti(); // Yes, please! で紙吹雪を出す
});

document.querySelector("#maybe-later").addEventListener("click", () => {
  showBirthdayScreen(laterScreen);
});

document.querySelector("#try-surprise").addEventListener("click", () => {
  showBirthdayScreen(wishScreen);
  launchBirthdayConfetti(); // Let’s see it! で紙吹雪を出す
});

document.querySelector("#open-photo-booth").addEventListener("click", () => {
  showBirthdayScreen(photoBoothScreen);
});

document.querySelector("#back-to-wish").addEventListener("click", () => {
  showBirthdayScreen(wishScreen);
});

const birthdayStrip = document.querySelector("#birthday-strip");
const stripContext = birthdayStrip.getContext("2d");
const photoStatus = document.querySelector("#photo-status");
const saveStripButton = document.querySelector("#save-birthday-strip");
const cakeArtwork = document.querySelector(".birthday-cake-image");

const stripPhotos = [null, null, null];
const photoRequests = [0, 0, 0];

const slotX = 64;
const slotWidth = 592;
const slotHeight = 352;
const slotGap = 24;

function drawPhotoSlot(photo, index) {
  const y = 226 + index * (slotHeight + slotGap);

  stripContext.save();
  stripContext.beginPath();
  stripContext.roundRect(slotX, y, slotWidth, slotHeight, 25);
  stripContext.clip();

  if (photo) {
    // 枠いっぱいに表示し、はみ出した部分は中央を基準に切り取る
    const scale = Math.max(
      slotWidth / photo.naturalWidth,
      slotHeight / photo.naturalHeight
    );
    const width = photo.naturalWidth * scale;
    const height = photo.naturalHeight * scale;

    stripContext.drawImage(
      photo,
      slotX + (slotWidth - width) / 2,
      y + (slotHeight - height) / 2,
      width,
      height
    );
  } else {
    stripContext.fillStyle = "#f8e4e7";
    stripContext.fillRect(slotX, y, slotWidth, slotHeight);
    stripContext.fillStyle = "#833551";
    stripContext.font = "28px Georgia, serif";
    stripContext.textAlign = "center";
    stripContext.fillText(`Photo ${index + 1}`, 360, y + slotHeight / 2 + 10);
  }

  stripContext.restore();
}

const framePicker = document.querySelector("#birthday-frame");

function drawBalloon(x, y, color) {
  stripContext.beginPath();
  stripContext.moveTo(x, y + 32);
  stripContext.bezierCurveTo(x - 12, y + 47, x + 12, y + 55, x, y + 69);
  stripContext.strokeStyle = "#926887";
  stripContext.lineWidth = 2;
  stripContext.stroke();

  stripContext.beginPath();
  stripContext.ellipse(x, y, 24, 31, 0, 0, Math.PI * 2);
  stripContext.fillStyle = color;
  stripContext.fill();

  stripContext.beginPath();
  stripContext.ellipse(x - 8, y - 10, 4, 9, 0.3, 0, Math.PI * 2);
  stripContext.fillStyle = "#ffffff99";
  stripContext.fill();
}

function drawBirthdayStrip() {
  const isBalloonFrame = framePicker.value === "balloons";
  const accent = isBalloonFrame ? "#704970" : "#a24665";

  const background = stripContext.createLinearGradient(0, 0, 0, 1480);
  background.addColorStop(0, isBalloonFrame ? "#fff7eb" : "#fff9ea");
  background.addColorStop(1, isBalloonFrame ? "#e6d5f3" : "#f5cfdb");
  stripContext.fillStyle = background;
  stripContext.fillRect(0, 0, 720, 1480);

  stripContext.strokeStyle = isBalloonFrame ? "#aa82b2" : "#c58d67";
  stripContext.lineWidth = 3;
  stripContext.strokeRect(27, 27, 666, 1426);

  if (isBalloonFrame) {
    drawBalloon(110, 99, "#ed9eb8");
    drawBalloon(155, 79, "#c4a7df");
    drawBalloon(565, 79, "#edba78");
    drawBalloon(610, 99, "#ed9eb8");

    // 上中央にリボンを描く
    stripContext.fillStyle = "#bd6d9a";
    stripContext.beginPath();
    stripContext.moveTo(360, 111);
    stripContext.bezierCurveTo(284, 53, 283, 152, 360, 115);
    stripContext.bezierCurveTo(437, 152, 436, 53, 360, 111);
    stripContext.fill();

    stripContext.fillStyle = "#e6a4bf";
    stripContext.beginPath();
    stripContext.arc(360, 112, 9, 0, Math.PI * 2);
    stripContext.fill();
  } else if (cakeArtwork.complete && cakeArtwork.naturalWidth > 0) {
    const height = 120;
    const width = height * cakeArtwork.naturalWidth / cakeArtwork.naturalHeight;
    stripContext.drawImage(cakeArtwork, (720 - width) / 2, 45, width, height);
  }

  stripContext.textAlign = "center";
  stripContext.fillStyle = accent;
  stripContext.font = "bold 46px Georgia, serif";
  stripContext.fillText("Happy Birthday!", 360, 201);

  stripPhotos.forEach(drawPhotoSlot);

  stripContext.fillStyle = accent;
  stripContext.font = "italic 32px Georgia, serif";
  stripContext.fillText("Make a wish", 360, 1400);

  saveStripButton.disabled = !stripPhotos.some(Boolean);
}

framePicker.addEventListener("change", drawBirthdayStrip);

document.querySelectorAll("[data-photo-slot]").forEach((input) => {
  input.addEventListener("change", async () => {
    const file = input.files[0];
    if (!file) return;

    const index = Number(input.dataset.photoSlot);
    const request = ++photoRequests[index];
    const imageUrl = URL.createObjectURL(file);
    const photo = new Image();

    try {
      photo.src = imageUrl;
      await photo.decode();

      if (request !== photoRequests[index]) return;

      stripPhotos[index] = photo;
      photoStatus.textContent = "";
      drawBirthdayStrip();
    } catch {
      if (request === photoRequests[index]) {
        photoStatus.textContent = "Couldn’t open that photo. Try a PNG or JPG.";
      }
    } finally {
      URL.revokeObjectURL(imageUrl);
      if (request === photoRequests[index]) input.value = "";
    }
  });
});

saveStripButton.addEventListener("click", () => {
  const link = document.createElement("a");
  link.href = birthdayStrip.toDataURL("image/png");
  link.download = `birthday-${framePicker.value}-strip.png`;
  link.click();
});

cakeArtwork.addEventListener("load", drawBirthdayStrip);
drawBirthdayStrip();

document.querySelector("#replay-birthday").addEventListener("click", () => {
  showBirthdayScreen(openingScreen);
});

function launchBirthdayConfetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const confetti = document.querySelector("#birthday-confetti");
  const colors = ["#e99ab4", "#e4b75c", "#b49ad5", "#f2bd91"];

  confetti.replaceChildren();

  for (let i = 0; i < 36; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor = colors[i % colors.length];
    piece.style.setProperty("--delay", `${Math.random() * 0.45}s`);
    piece.style.setProperty("--duration", `${1.7 + Math.random() * 0.9}s`);
    piece.style.setProperty("--drift", `${Math.random() * 120 - 60}px`);

    piece.addEventListener("animationend", () => piece.remove(), { once: true });
    confetti.appendChild(piece);
  }
}