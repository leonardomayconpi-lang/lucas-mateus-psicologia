"use strict";
const toggle = document.querySelector(".menu-toggle");
const menu = document.querySelector("#menu");
function setMenu(open) {
  if (!toggle || !menu) return;
  menu.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
}
toggle?.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
menu?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && toggle?.getAttribute("aria-expanded") === "true") { setMenu(false); toggle.focus(); }
});
window.matchMedia("(min-width:761px)").addEventListener("change", event => { if (event.matches) setMenu(false); });
const navLinks = [...document.querySelectorAll('.navigation a[href^="#"]')];
const sections = navLinks.map(link => document.querySelector(link.getAttribute("href"))).filter(Boolean);
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.removeAttribute("aria-current"));
        navLinks.find(link => link.getAttribute("href") === "#" + entry.target.id)?.setAttribute("aria-current", "true");
      }
    });
  }, {rootMargin:"-20% 0px -58% 0px"});
  sections.forEach(section => observer.observe(section));
}
