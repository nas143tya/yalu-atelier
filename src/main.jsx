import typography from "./typography";
import { flushSync } from "react-dom";
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
function RequestForm() {
  const [errors, set] = useState({});
  function check(e) {
    e.preventDefault();
    const form = e.currentTarget,
      values = Object.fromEntries(new FormData(form)),
      err = {};
    if (!values.name.trim()) err.name = "Как к вам обращаться?";
    if (
      !/^\+?[\d\s()–-]+$/.test(values.phone) ||
      !/^\d{10,15}$/.test(values.phone.replace(/\D/g, ""))
    )
      err.phone = "Укажите телефон с кодом города или страны, от 10 до 15 цифр";
    if (!values.consent) err.consent = "Подтвердите согласие, чтобы отправить заявку.";
    set(err);
    const first = Object.keys(err)[0];
    if (first) form.elements[first].focus();
    else location.assign("thanks.html");
  }
  return (
    <form noValidate onSubmit={check}>
      <div className="fields">
        {[
          ["name", "Имя"],
          ["phone", "Телефон"],
          ["social", "Ссылка на соцсеть"],
        ].map(([key, title]) => (
          <label key={key}>
            <input
              aria-label={title}
              placeholder={title}
              autoComplete="off"
              type={key === "phone" ? "tel" : "text"}
              name={key}
              required={key !== "social"}
              aria-invalid={!!errors[key]}
              aria-describedby={key + "Error"}
            />
            <span role="alert" id={key + "Error"}>
              {typography(errors[key])}
            </span>
          </label>
        ))}
      </div>
      <label className="consent">
        <input
          type="checkbox"
          name="consent"
          required
          aria-describedby="consentError"
        />
        {typography("Я даю согласие на обработку персональных данных *")}
      </label>
      <span id="consentError" role="alert">
        {typography(errors.consent)}
      </span>
      <div className="form-docs">
        <span>Текст согласия</span>
        <span>Политика конфиденциальности</span>
      </div>
      <button className="link">{typography("Рассказать о проекте　→")}</button>
    </form>
  );
}
document
  .querySelectorAll(".request-form")
  .forEach((el) => flushSync(() => createRoot(el).render(<RequestForm />)));
const header = document.querySelector("header");
if (document.body.classList.contains("index")) {
  const syncHeader = () => header.classList.toggle("scrolled", window.scrollY > 0);
  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });
  window.addEventListener("pageshow", syncHeader);
}
const menu = document.querySelector("#menu");
function toggle(open) {
  menu.setAttribute("aria-expanded", open);
  header.classList.toggle("open", open);
  menu.textContent = open ? "Закрыть" : "Меню";
}
menu.onclick = () => toggle(menu.getAttribute("aria-expanded") !== "true");
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    toggle(false);
    menu.focus();
  }
});
const slide = document.querySelector("#slide");
if (slide) {
  const items = [
    [1, "Камерный ужин"],
    [45, "Флористика"],
    [92, "Ужин под сводами"],
    [26, "Сервировка"],
  ];
  let i = 0;
  slide.onclick = () => {
    i = (i + 1) % 4;
    const [pic, title] = items[i];
    slide.querySelector("img").src = "assets/" + pic + ".webp";
    slide.querySelector("span").textContent =
      "0" + (i + 1) + "　/　04　　 " + typography(title);
  };
}
document.querySelectorAll("details").forEach((d) =>
  d.addEventListener("toggle", () => {
    if (d.open && !d.closest(".briefing"))
      d.parentElement.querySelectorAll("details").forEach((other) => {
        if (d !== other) other.open = false;
      });
  }),
);

const precisePointer = window.matchMedia?.("(hover:hover) and (pointer:fine)");
const stageList = document.querySelector(".stages .accordion");
if (stageList) {
  let timer;
  const cancel = () => clearTimeout(timer);
  for (const stage of stageList.querySelectorAll("details")) {
    const title = stage.querySelector("summary");
    title.addEventListener("pointerenter", (event) => {
      if (!precisePointer?.matches || event.pointerType === "touch") return;
      cancel();
      timer = setTimeout(() => {
        for (const other of stageList.children) other.open = other === stage;
      }, 110);
    });
    title.addEventListener("pointerleave", cancel);
    title.addEventListener("click", cancel);
  }
}

document.querySelectorAll(".reviews .read-more").forEach((button) => {
  const quote = document.getElementById(button.getAttribute("aria-controls"));
  quote.classList.add("excerpt");
  button.hidden = false;
  button.addEventListener("click", () => {
    const expanded = button.getAttribute("aria-expanded") !== "true";
    quote.classList.toggle("excerpt", !expanded);
    button.setAttribute("aria-expanded", String(expanded));
    button.textContent = expanded ? "Свернуть" : "Читать далее";
  });
});

// Fade each group once. Leave the initial viewport and focused controls visible.
const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
if ("IntersectionObserver" in window && Element.prototype.animate && !reducedMotion?.matches) {
  const pending = new WeakSet();
  const reveal = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) {
        pending.add(target);
        continue;
      }
      reveal.unobserve(target);
      if (!pending.has(target) || reducedMotion?.matches || target.matches(":focus-within")) continue;
      target.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 800,
        easing: "ease-out",
      });
    }
  });
  document.querySelectorAll(
    ".rows > div, .tiles img, .triptych img, .pair img, .team-action img, " +
    ".cards a, .next-project > a, .four > div, .reviews figure, .duo > *"
  ).forEach((item) => reveal.observe(item));
}

// Reverse the diagonal within the available space, without moving the grid.
const diagonal = document.querySelector(".triptych.wide");
if (diagonal) {
  const left = diagonal.firstElementChild;
  const right = diagonal.lastElementChild;
  let frame = 0;

  function updateDiagonal() {
    frame = 0;
    if (reducedMotion?.matches) {
      left.style.removeProperty("transform");
      right.style.removeProperty("transform");
      return;
    }
    const { top, height } = diagonal.getBoundingClientRect();
    const visible = window.innerHeight - header.offsetHeight;
    // Complete the reversal while the upper edges are still visible.
    const start = header.offsetHeight + visible * 0.8;
    const distance = Math.max(1, visible * 0.75);
    const t = Math.max(0, Math.min(1, (start - top) / distance));
    const eased = t * t * (3 - 2 * t);
    const rise = height - left.getBoundingClientRect().height;
    const drop = height - right.getBoundingClientRect().height;
    left.style.transform = `translateY(${-rise * eased}px)`;
    right.style.transform = `translateY(${drop * eased}px)`;
  }

  function scheduleDiagonal() {
    if (!frame) frame = requestAnimationFrame(updateDiagonal);
  }

  window.addEventListener("scroll", scheduleDiagonal, { passive: true });
  window.addEventListener("resize", scheduleDiagonal);
  window.addEventListener("pageshow", scheduleDiagonal);
  reducedMotion?.addEventListener?.("change", scheduleDiagonal);
  if ("ResizeObserver" in window) {
    const resize = new ResizeObserver(scheduleDiagonal);
    resize.observe(diagonal);
    resize.observe(header);
  }
  scheduleDiagonal();
}
