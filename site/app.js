const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const copyButton = document.querySelector("[data-copy-pitch]");
const template = document.querySelector("#pitch-template");
const toast = document.querySelector(".toast");
const budgetTabs = document.querySelectorAll("[data-budget-mode]");
const spotlightHero = document.querySelector("[data-spotlight-hero]");

const budgetModes = {
  barter: {
    title: "直播获客试运行",
    focus: "先把技术资料变成买方内容",
    rule:
      "围绕云幕智造真实案例，设计直播选题、演示脚本、短视频切片、留资入口和会后线索分级。",
    cash: "4-8 场直播与内容切片",
    quote: "资料领取、私域进群、需求表单",
    offset: "强线索进入闭门场景会",
  },
  paid: {
    title: "订单型场景会",
    focus: "先把买方问题拆成机器人任务",
    rule:
      "邀请工厂、园区、渠道、系统集成商和项目方，把巡检、搬运、装配等需求拆成可评估任务。",
    cash: "1 场闭门买方需求拆解",
    quote: "买方名单、任务卡、需求分级",
    offset: "形成可跟进的项目约谈",
  },
  investor: {
    title: "机器人 IP 展厅",
    focus: "先把展厅变成内容与接待资产",
    rule:
      "围绕北京 7000 平展厅，设计机器人角色、直播栏目、客户接待动线和潮玩/IP 衍生方向。",
    cash: "1 个展厅/IP 试点命题",
    quote: "角色设定、内容动线、商品化方向",
    offset: "判断是否成立独立 IP 公司",
  },
};

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  window.setTimeout(() => {
    toast.hidden = true;
  }, 1800);
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.left = "-9999px";
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  area.remove();
}

copyButton?.addEventListener("click", async () => {
  const text = template?.textContent.trim() || "";
  try {
    await copyText(text);
    showToast("已复制合作摘要");
  } catch {
    showToast("复制失败，请手动选择文本");
  }
});

function setText(selector, value) {
  const target = document.querySelector(selector);
  if (target) target.textContent = value;
}

function setBudgetMode(mode) {
  const data = budgetModes[mode];
  if (!data) return;

  budgetTabs.forEach((tab) => {
    const isActive = tab.dataset.budgetMode === mode;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-pressed", String(isActive));
  });

  setText("[data-budget-title]", data.title);
  setText("[data-budget-focus]", data.focus);
  setText("[data-budget-rule]", data.rule);
  setText("[data-budget-cash]", data.cash);
  setText("[data-budget-quote]", data.quote);
  setText("[data-budget-offset]", data.offset);
}

budgetTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    setBudgetMode(tab.dataset.budgetMode);
  });
});

function startSpotlight(hero) {
  if (!hero || !window.matchMedia("(hover: hover)").matches) return;

  const mouse = { x: -999, y: -999 };
  const smooth = { x: -999, y: -999 };
  let rafId = 0;

  function setTarget(event) {
    const rect = hero.getBoundingClientRect();
    mouse.x = event.clientX - rect.left;
    mouse.y = event.clientY - rect.top;
  }

  function hideTarget() {
    mouse.x = -999;
    mouse.y = -999;
  }

  function tick() {
    smooth.x += (mouse.x - smooth.x) * 0.1;
    smooth.y += (mouse.y - smooth.y) * 0.1;
    hero.style.setProperty("--spotlight-x", `${smooth.x}px`);
    hero.style.setProperty("--spotlight-y", `${smooth.y}px`);
    rafId = window.requestAnimationFrame(tick);
  }

  hero.addEventListener("mousemove", setTarget);
  hero.addEventListener("mouseleave", hideTarget);
  rafId = window.requestAnimationFrame(tick);

  window.addEventListener("pagehide", () => {
    window.cancelAnimationFrame(rafId);
  });
}

startSpotlight(spotlightHero);

function scrollToHashTarget() {
  const id = window.location.hash?.slice(1);
  if (!id) return;
  const target = document.getElementById(id);
  if (!target) return;

  const offset = window.matchMedia("(max-width: 640px)").matches ? 88 : 92;
  const top = target.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
}

function scheduleHashScroll() {
  scrollToHashTarget();
  window.setTimeout(scrollToHashTarget, 250);
  window.setTimeout(scrollToHashTarget, 900);
}

window.addEventListener("load", scheduleHashScroll);
window.addEventListener("hashchange", scheduleHashScroll);
