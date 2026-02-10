(() => {
  const $$ = (sel, el=document) => Array.from(el.querySelectorAll(sel));
  const $ = (sel, el=document) => el.querySelector(sel);

  // Year
  const y = $("#year");
  if (y) y.textContent = String(new Date().getFullYear());

  // Background slideshow
  // TODO: положите свои фото в assets/ и оставьте эти имена
  const bgImages = [
    "assets/bg-01.jpg",
    "assets/bg-02.jpg",
    "assets/bg-03.jpg",
    "assets/bg-04.jpg",
  ];

  const layerA = $(".bg__layer--a");
  const layerB = $(".bg__layer--b");
  let idx = 0;
  let showingA = true;

  function setBg(el, url){
    // fallback: если картинки нет — будет градиент
    el.style.backgroundImage =
      `url('${url}'), radial-gradient(120% 90% at 20% 0%, rgba(255,255,255,.12), rgba(255,255,255,0) 60%), linear-gradient(135deg, rgba(85,120,255,.25), rgba(0,0,0,0))`;
  }

  setBg(layerA, bgImages[idx % bgImages.length]);
  setBg(layerB, bgImages[(idx+1) % bgImages.length]);
  layerB.style.opacity = "0";

  function nextBg(){
    idx = (idx + 1) % bgImages.length;
    const nextUrl = bgImages[idx];
    if (showingA){
      setBg(layerB, nextUrl);
      layerB.style.opacity = "1";
      layerA.style.opacity = "0";
    } else {
      setBg(layerA, nextUrl);
      layerA.style.opacity = "1";
      layerB.style.opacity = "0";
    }
    showingA = !showingA;
  }

  if (bgImages.length > 1) setInterval(nextBg, 8000);

  // Cases: attach images to ::before via CSS variable
  $$(".case").forEach((card) => {
    const url = card.getAttribute("data-img");
    if (!url) return;
    card.style.setProperty("--img", `url('${url}')`);
  });

  const style = document.createElement("style");
  style.textContent = `
    .case:before{ background-image: var(--img); }
    .case:hover{ transform: translateY(-2px); }
  `;
  document.head.appendChild(style);

  // Badge flip: hover (desktop) + click/tap (all)
  const badge = $("#badge");
  if (badge){
    let lockedByClick = false;

    const flip = (on) => badge.classList.toggle("is-flipped", !!on);

    const canHover = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
    if (canHover){
      badge.addEventListener("mouseenter", () => { if (!lockedByClick) flip(true); });
      badge.addEventListener("mouseleave", () => { if (!lockedByClick) flip(false); });
    }

    badge.addEventListener("click", () => {
      lockedByClick = true;
      const on = !badge.classList.contains("is-flipped");
      flip(on);
      if (!on) lockedByClick = false; // вернули фронт — снова разрешаем hover
    });

    // Parallax tilt (курсором)
    const max = 8; // degrees
    const lerp = (a,b,t) => a + (b-a)*t;
    let curX = 0, curY = 0;

    badge.addEventListener("pointermove", (e) => {
      const r = badge.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const tx = (py - 0.5) * -max; // rotateX
      const ty = (px - 0.5) *  max; // rotateY
      curX = lerp(curX, tx, 0.35);
      curY = lerp(curY, ty, 0.35);
      badge.style.transform = `perspective(900px) rotateX(${curX}deg) rotateY(${curY}deg)`;
      badge.style.animation = "none";
    });

    badge.addEventListener("pointerleave", () => {
      badge.style.transform = "";
      badge.style.animation = "";
      curX = curY = 0;
    });
  }

  // Form helper (без бэкенда): копирует текст и открывает TG + mailto
  window.BAEvent = window.BAEvent || {};
  window.BAEvent.handleSubmit = (ev) => {
    ev.preventDefault();
    const form = ev.target;
    const data = Object.fromEntries(new FormData(form).entries());

    const text =
`Заявка с сайта B.A. Event:
Имя: ${data.name || "-"}
Дата: ${data.date || "-"}
Формат: ${data.type || "-"}
Контакт: ${data.contact || "-"}
Комментарий: ${data.msg || "-"}`;

    const tg = "https://t.me/akimdos"; // TODO
    const mail = "akimbezverkhiy@gmail.com";        // TODO

    navigator.clipboard?.writeText(text).catch(()=>{});
    alert("Текст заявки скопирован. Сейчас открою Telegram/почту — просто вставьте сообщение.");

    window.open(tg, "_blank", "noopener,noreferrer");
    setTimeout(() => {
      window.location.href =
        `mailto:${mail}?subject=${encodeURIComponent("Заявка с сайта B.A. Event")}&body=${encodeURIComponent(text)}`;
    }, 600);

    return false;
  };
})();
