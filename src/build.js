const typography = require("./typography");
const fs = require("fs"),
  data = require("./content.json");
fs.mkdirSync("dist", { recursive: true });
fs.cpSync("src/assets", "dist/assets", { recursive: true });
for (const family of ["inter", "cormorant-garamond"]) {
  const path = "node_modules/@fontsource/" + family + "/";
  fs.copyFileSync(path + "LICENSE", "dist/assets/" + family + "-license.txt");
  for (const name of fs.readdirSync(path + "files"))
    if (/-(latin|cyrillic)-(300|400)-(normal|italic)\.woff2$/.test(name))
      fs.copyFileSync(path + "files/" + name, "dist/assets/" + name);
}
// Keep desktop measurements in the 1920 px artboard's units.
// Convert only the layout sheet to rem. Mobile and accessibility rules stay independent.
const layout = fs.readFileSync("src/layout.css", "utf8")
  .replace(/(\d+(?:\.\d+)?)px/g, (_, value) => value / 16 + "rem");
fs.writeFileSync("dist/style.css", fs.readFileSync("src/style.css", "utf8") + "\n" + layout + "\n" + fs.readFileSync("src/adaptive.css", "utf8"));
const html = (s, ...a) =>
  s.reduce(
    (out, part, i) =>
      out +
      (i ? (Array.isArray(a[i - 1]) ? a[i - 1].join("") : a[i - 1]) : "") +
      part,
    "",
  );
const img = (n, alt = "", priority = false) =>
  '<img src="assets/' +
  n +
  '.webp" alt="' +
  alt +
  '" ' +
  (priority ? 'fetchpriority="high"' : 'loading="lazy"') +
  ">";
const link = (url, title) =>
  '<a class="link" href="' + url + '.html">' + title + "　→</a>";
const names = [
  "index",
  "catalog",
  "history",
  "process",
  "team",
  "",
  "request",
  "thanks",
  "404",
  "contacts",
  ...Array.from({ length: 12 }, (_, i) => "project-" + (i + 1)),
];
const label = [
  "Главная",
  "Проекты",
  "История",
  "Процесс",
  "Команда",
  "",
  "Обсудить проект",
  "Заявка",
  "404",
  "Контакты",
  ...data.slice(10).map((p) => p.text[1]),
];
const nav = (withArrow) => (withArrow ? [0, 1, 3, 4, 2, 9, 6] : [0, 1, 3, 4, 2, 6])
  .map(
    (i) =>
      '<a href="' +
      names[i] +
      '.html">' +
      label[i] +
      (withArrow && i === 6 ? "　→" : "") +
      "</a>",
  )
  .join("");
const logo =
  '<a class="logo" href="index.html"><img src="assets/logo.svg" alt="YALU"></a>';
const phone =
  '<a href="tel:+79200428488">+7 (920) 042-84-88</a>';
const socials = '<a href="https://t.me/yalu_florals" target="_blank" rel="noopener noreferrer">Канал в Telegram ↗</a><a href="https://vk.ru/club211249933" target="_blank" rel="noopener noreferrer">ВКонтакте ↗</a>';
const contacts = phone + socials;
const h = data[0].text,
  steps = data[3].text;
const stageCopy = {
  4: h[40],
  9: "Подбираем цвета, материалы и фактуры. <br>Вместе решаем, какие образы оставить.",
  14: "Рисуем эскизы и составляем смету. <br>Согласуем с вами каждую деталь.",
  19: "Собираем декор на площадке и проверяем <br>свет до приезда гостей.",
};
const form = (n, tag = "h2") =>
  html`<section class="split wide inquiry">${img(n, "Цветочная композиция на столе")}<div><${tag}>Расскажите<br>о событии</${tag}><div class="request-form"></div></div></section>`;
function accordion(pairs, allOpen = false) {
  return (
    '<div class="accordion">' +
    pairs
      .map(
        ([title, copy], i) =>
          html`<details ${i && !allOpen ? "" : "open"}>
            <summary><small>0${i + 1}</small>${title}</summary>
            <p>${copy}</p>
          </details>`,
      )
      .join("") +
    "</div>"
  );
}
function cards(indices, covers) {
  const items = indices.map(
      (id, j) =>
        html`<a href="${names[id]}.html"
          >${img(covers[j])}
          <h3>${label[id]}</h3>
          <small>Свадьба${indices.length === 3 ? "" : "　/　" + data[id].text[2]}</small></a
        >`,
    );
  if (indices.length === 3) return html`<div class="cards">${items}</div>`;
  const groups = [];
  for (let i = 0; i < items.length; i += 3)
    groups.push(html`<div class="catalog-row">${items.slice(i,i+3)}</div>`);
  return html`<div class="cards">${groups}</div>`;
}
function rows(t, start, n) {
  return html`<div class="rows">
    ${[0, 1, 2, 3].map(
      (i) =>
        html`<div>
          <div class="slice">
            <img
              src="assets/${n}.webp"
              alt=""
              loading="lazy"
              style="top:-${i * 113}%"
            />
          </div>
          <div>
            <h3>${t[start + i * 2]}</h3>
            <p>${t[start + i * 2 + 1]}</p>
          </div>
        </div>`,
    )}
  </div>`;
}
function home() {
  return html`<section class="hero wide">
      <div class="cover">
        ${img(0, "Свадебный ужин под сводами зала", true)}${logo}
      </div>
      <div class="intro">
        <h1>Оформляем события,<br /><i>в которых есть идея</i></h1>
        <div id="slide">
          <span>Свадьба　/　Цвточная нежность</span
          >${img(1, "", true)}
        </div>
        <div class="tags">
          ${h.slice(7, 12).map((s, i) => '<a href="' + (i === 0 ? "catalog.html" : i === 3 ? "request.html" : "#services") + '">' + s + "</a>")}
        </div>
      </div>
    </section>
    <section class="split atelier">
      <div class="spread">
        <h2><i>Ателье</i><br />для события</h2>
        <div>
          <small>${h[14]}</small>
          <p>${h[15].replace("пространство ", "пространство <br>")}</p>
          ${link("history", "История YALU")}
        </div>
      </div>
      <div class="pair">
        ${img(3)}${img(2, "Драпировки и цветы в оранжерее")}
      </div>
    </section>
    <section id="services">
      <div class="title">
        <h2>Что мы <i>оформляем</i></h2>
        <p>${h[19]}</p>
      </div>
      <div class="four">
        ${[4, 1, 6, 5].map(
          (n, i) =>
            html`<div>
              ${img(n)}
              <h3>${h[20 + i * 2]}</h3>
              <p>${i === 0 ? h[21].replace(" вас,", " <br>вас,") : h[21 + i * 2]}</p>
            </div>`,
        )}
      </div>
    </section>
    <section>
      <div class="title">
        <h2>Последние <i>работы</i></h2>
        ${link("catalog", "Все проекты")}
      </div>
      ${cards([10, 11, 15], [7, 8, 9])}
    </section>
    <section class="split wide stages">
      <img src="assets/10.webp" alt="Невеста в лучах света" loading="lazy" />
      <div>
        <h2>От замысла<br /><i>до монтажа</i></h2>
        ${accordion([4, 9, 14, 19].map((i) => [steps[i], stageCopy[i]]))}${link("process", "Весь процесс")}
      </div>
    </section>
    <section class="columns">
      <div class="spread">
        <h2>Какая будет<br /><i>стоимость?</i></h2>
        <div>
          <h2><i>от 100 000 ₽</i></h2>
          <p>${h[61].replace(" что можно", " <br>что можно")}</p>
        </div>
        ${link("request", "Обсудить бюджет")}
      </div>
      ${rows(h, 62, 0)}
    </section>
    <section>
      <h2>Что <i>говорят</i> о нас</h2>
      <div class="reviews">
        ${[85, 89, 93].map(
          (j, i) =>
            html`<figure>
              ${img(14 + i, ["Жених и невеста", "Команда готовит декорации", "Модель у окна среди цветов"][i])}
              <blockquote><span id="review-${i}">${h[j]}</span></blockquote>
              <button type="button" class="read-more" aria-controls="review-${i}" aria-expanded="false" hidden>Читать далее</button>
              <figcaption>${h[j + 1]}<small>${h[j + 2]}</small></figcaption>
            </figure>`,
        )}
      </div>
    </section>
    <section class="split">
      <div class="spread">
        <h2>Одна команда, <i>одна<br> ответственность</i></h2>
        <div>
          <p>${h[48]}</p>
          <div class="duo">${img(12)}${img(13)}</div>
        </div>
      </div>
      <div>
        ${img(11)}
        <p>${h[49]}</p>
        ${link("team", "Наша команда")}
      </div>
    </section>
    ${form(1)}`;
}
function wedding(i, t, p) {
  const single = i === 17;
  const [titleSize, firstLine, descriptionWidth] = [
    [148, 2, 400], [148, 2, 370], [120, 1, 367], [148, 2, 394], [148, 1, 353], [132, 1, 341],
    [139, 1, 431], [148, 1, 382], [148, 1, 311], [116, 2, 361], [134, 1, 345], [148, 2, 445],
  ][i - 10];
  const words = t[1].split(" ");
  // The single-photo cover uses three fewer images.
  const [detail, main, right, center, left, ...gallery] = p.slice(single ? 1 : 4);
  const next = i === 21 ? 10 : i + 1;
  return html`<section class="columns project-cover${single ? " single" : ""}" style="--title-size:${titleSize / 16}rem;--copy-width:${descriptionWidth / 16}rem">
      <div class="spread">
        <div>
          <small><a href="catalog.html">Проекты</a>　/　Свадьба</small>
          <h1>
            ${words.slice(0, firstLine).join(" ")}
            <br><i>${words.slice(firstLine).join(" ")}</i>
          </h1>
        </div>
        <div>
          <h3><i>${t[2]}</i></h3>
          <p>${t[3]}</p>
        </div>
      </div>
      <div class="photos">
        ${(single ? [p[0]] : [p[0], p[2], p[3], p[1]]).map((n, j) => img(n, single || j === 3 ? t[1] : "", true))}
      </div>
    </section>
    <section class="split solution">
      <div>
        <h2>От задачи<br /><i>к решению</i></h2>
        <h3>Задача</h3>
        <p>${t[6]}</p>
        <h3>Решение</h3>
        <p>${t[8]}</p>
      </div>
      <div class="pair">${img(detail)}${img(main)}</div>
    </section>
    <section class="triptych wide">
      ${[left, center, right].map((n) => img(n))}
    </section>
    <section class="tiles ${gallery.length === 9 ? "full" : gallery.length === 8 ? "six" : "five"}">
      ${gallery.slice(0, -2).map((n, j) => img(n, t[1] + " — деталь оформления " + (j + 1)))}
    </section>
    <section class="split next-project">
      <div>
        <small>Следующий проект</small>
        <h2><i>${label[next]}</i></h2>
        <p>${t[11]}</p>
        ${link(names[next], "Смотреть проект")}
      </div>
      <a href="${names[next]}.html">${img(p.at(-2), label[next])}</a>
    </section>
    ${form(p.at(-1))}`;
}
function page(i) {
  const { text: t, pics: p } = data[i];
  if (i === 0) return home();
  if (i >= 10) return wedding(i, t, p);
  if (i === 1)
    return html`<section>
        <div class="title">
          <h1>Проекты, <i>не похожие</i><br />друг на друга</h1>
          <p>${t[1]}</p>
        </div>
        ${cards(
          Array.from({ length: 12 }, (_, i) => 10 + i),
          [17, 18, 19, 20, 2, 21, 22, 23, 24, 25, 26, 27],
        )}
      </section>
      ${form(28)}`;
  if (i === 2)
    return html`<section class="split">
        <div>
          <h1>Ямная <i>и Лучинкина</i></h1>
          <p>${t[7]}</p>
        </div>
        <img src="assets/logo.svg" alt="YALU" />
      </section>
      <section class="triptych">
        ${img(31)}
        <div>
          <h2>До <i>YALU</i></h2>
          <p>${t[9]}</p>
          <h3>${t[10]}</h3>
          <p>${t[11]}</p>
        </div>
        ${img(32)}
      </section>
      <section class="split">
        <div class="duo">${img(29)}${img(30)}</div>
        <div>
          <h2>Две фамилии,<br> <i>одно имя</i></h2>
          <p>${t[1]}</p>
          <p>${t[2]}</p>
        </div>
      </section>
      <section class="split">
        <div>
          <h2>Ателье<br> <i>для события</i></h2>
          <p>${t[4]}</p>
          ${link("team", "Наша команда")}
        </div>
        ${img(11)}
      </section>
      ${form(33)}`;
  if (i === 3)
    return html`<section class="columns">
        <div class="spread">
          <h1>Как мы <i>работаем</i><br> над проектом?</h1>
          <p>${t[1]}</p>
          ${link("request", "Обсудить проект")}
        </div>
        <div class="photos">${[33, 18, 10, 8].map((n) => img(n))}</div>
      </section>
      ${[3, 8, 13, 18].map((j, k) => {
        const info = html`<div>
          <small>${t[j]}</small>
          <h2><i>${t[j + 1]}</i></h2>
          <p>${t[j + 2]}</p>
          <h3>Что дальше</h3>
          <p>${t[j + 4]}</p>
        </div>`;
        return [
          html`<section class="split">
            ${info}
            <div class="pair meeting">${img(34)}${img(35)}${img(36)}</div>
          </section>`,
          html`<section>
            <div class="idea">${info}</div>
            <div class="triptych">${img(37)}${img(39)}${img(38)}</div>
          </section>`,
          html`<section class="triptych">${img(41)}${info}${img(40)}</section>`,
          html`<section class="finish">${img(7)}${info}</section>`,
        ][k];
      })}${form(42)}`;
  if (i === 4)
    return html`<section>
        <div class="title">
          <h1>Одна команда, <i>одна<br> ответственность</i></h1>
          <div>
            <p>${t[5]}</p>
            ${link("history", "История YALU")}
          </div>
        </div>
        <div class="duo">
          ${[29, 30].map(
            (n, j) =>
              html`<div>
                ${img(n, t[1 + j * 2])}
                <h3>${t[1 + j * 2]}</h3>
                <p>${t[2 + j * 2]}</p>
              </div>`,
          )}
        </div>
      </section>
      <section class="columns">
        <div class="spread">
          <h2>Команда<br /><i>за кадром</i></h2>
          <p>${t[16]}</p>
          ${link("request", "Обсудить проект")}
        </div>
        ${rows(t, 8, 41)}
      </section>
      <section class="split">
        <div class="team-action">${img(15)}${img(43)}</div>
        <div>
          <h2>Один контакт<br> <i>на весь проект</i></h2>
          ${link("process", "Как мы работаем")}
        </div>
      </section>
      ${form(11)}`;
  if (i === 6)
    return html`${form(60, "h1")}
      <section class="split briefing">
        ${img(61)}
        <div>
          <h2>Что будет <i>дальше</i></h2>
          ${accordion([
            [t[19], t[21]],
            [t[23], t[22]],
            [t[26], t[25]],
          ], true)}${link("process", "Весь процесс")}
        </div>
      </section>
      <section class="split">
        <div>
          <h2>Частые <i>вопросы</i></h2>
          ${img(59)}
        </div>
        ${accordion([
          [t[2], t[3]],
          [
            t[5],
            "Напишите, что вы уже придумали. Вместе обсудим, какая площадка подойдёт для вашей идеи.",
          ],
          [
            t[7],
            "Если ориентира пока нет, покажем, какие решения возможны при разном бюджете.",
          ],
          [
            t[9],
            "Подойдут фотографии, план площадки или техническое задание. Можно начать и с короткого описания.",
          ],
        ])}
      </section>`;
  if (i === 9)
    return html`<section class="split">
      ${img(11)}
      <div class="contacts">
        <small>${t[4]}</small>
        <h1>Давайте<br> <i>знакомиться</i></h1>
        <p>${t[1]}</p>
        ${contacts}${link("request", "Обсудить проект")}
      </div>
    </section>`;
  if (i === 8)
    return html`<section class="split wide missing">
      ${img(62)}
      <div><h1>${t[4]}</h1><h2>${t[0].replace(" одну деталь", "<br><i>одну деталь</i>")}</h2>
      <p>${t[1]}</p><div class="destinations">${link("index", "На главную")}${link("catalog", "Смотреть проекты")}</div></div>
    </section>`;
  return html`<section class="split wide thanks-panel">
    ${img(33)}
    <div>
      <h1>
        Спасибо!<br><i>Заявка у нас</i>
      </h1>
      <p>
        ${t[1]}
      </p>
      <div class="destinations">${link("catalog", "Смотреть проекты")}${link("index", "На главную")}</div>
    </div>
  </section>`;
}
names.forEach((slug, i) => {
  if (!slug) return;
  const out = html`<!doctype html>
    <html lang="ru">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <meta name="robots" content="noindex" />
        <title>${label[i]} — YALU, ателье событий</title>
        <link rel="icon" type="image/svg+xml" href="assets/favicon-y.svg" />
        <link rel="stylesheet" href="style.css" />
        <script defer src="main.js?v=static-hero-3"></script>
      </head>
      <body class="${slug}">
        <a class="skip" href="#main">К содержанию</a>
        <header>
          ${logo}<button
            id="menu"
            aria-expanded="false"
            aria-controls="navigation"
          >
            Меню
          </button>
          <nav id="navigation">${nav(true)}</nav>
        </header>
        <main id="main">${page(i)}</main>
        <footer>
          <div class="foot-top"><span>+7 (920) 042-84-88</span><nav>${nav(false)}</nav></div>
          <div class="foot">
            <div>${socials}</div>
            ${logo}
            <small class="legal">
              <span>${h[72]}</span>
              <a href="404.html">${h[73]}</a>
              <a href="404.html">${h[74]}</a>
            </small>
          </div>
        </footer>
      </body>
    </html>`;
  // Keep markup, attributes and asset paths intact.
  const pageHtml = out.replace(/>([^<>]+)</gu, (_, copy) => ">" + typography(copy) + "<");
  fs.writeFileSync("dist/" + slug + ".html", pageHtml);
});
