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
const menu = document.querySelector("#menu");
function toggle(open) {
  menu.setAttribute("aria-expanded", open);
  document.querySelector("header").classList.toggle("open", open);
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

// Keep each photo and its description on the same animation timeline.
if (
  "IntersectionObserver" in window &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add("shown");
          observer.unobserve(entry.target);
        }
    },
    { threshold: 0.12 },
  );
  document.querySelectorAll(".rows > div").forEach((row) => {
    row.classList.add("reveal");
    observer.observe(row);
  });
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

// Open photographs from the centre as they enter the page. The underlying
// images are always visible if motion or the animation API is unavailable.
const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
if ("IntersectionObserver" in window && Element.prototype.animate) {
  const reveal = new IntersectionObserver((entries) => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      reveal.unobserve(target);
      if (reducedMotion?.matches) continue;
      const order = [...target.parentElement.children].indexOf(target);
      target.animate([
        {clipPath: "inset(0 44%)", opacity: 0.1},
        {clipPath: "inset(0 0%)", opacity: 1}
      ], {duration: 850, delay: (order % 3) * 80, fill: "backwards",
          easing: "cubic-bezier(.19,.72,.24,1)"});
    }
  }, {threshold: 0.08});
  document.querySelectorAll(".tiles img, .triptych img, .pair img, .team-action img")
    .forEach(img => reveal.observe(img));
}

// Only the chosen cover participates in the cross-page transition.
function transitionCover(event, activation) {
  if (!event.viewTransition || !activation || reducedMotion?.matches) return;
  const from = activation.from?.url;
  const to = activation.entry?.url;
  if (!from || !to) return;
  const otherPage = event.type === "pageswap" ? to : from;
  const card = [...document.querySelectorAll(".cards a,.next-project a")]
    .find(a => a.href === otherPage);
  const photo = card?.querySelector("img") ||
    document.querySelector(".project-cover .photos img:last-child");
  if (!photo) return;
  photo.style.viewTransitionName = "wedding";
  event.viewTransition.finished.finally(() => photo.style.removeProperty("view-transition-name"));
}
window.addEventListener("pageswap", event => transitionCover(event, event.activation));
window.addEventListener("pagereveal", event => transitionCover(event, window.navigation?.activation));
