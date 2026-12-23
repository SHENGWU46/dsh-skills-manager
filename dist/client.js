window.__ModuleLoader__.load({id:"dsh-skills-manager", factory(require) { const module = { exports: {} };
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client.tsx
var client_exports = {};
__export(client_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(client_exports);
var import_react = require("react");
var import_jsx_runtime = require("react/jsx-runtime");
var en = {
  title: "Skill Manager",
  market: "Skill Market",
  installed: "Installed",
  marketHint: "Search and installation from Skills.sh are not available in this preview.",
  installedHint: "This preview does not read or change your local skills."
};
var zh = {
  title: "\u6280\u80FD\u7BA1\u7406",
  market: "\u6280\u80FD\u5E02\u573A",
  installed: "\u5DF2\u5B89\u88C5",
  marketHint: "\u5F53\u524D\u9884\u89C8\u7248\u6682\u672A\u5F00\u653E Skills.sh \u641C\u7D22\u4E0E\u5B89\u88C5\u3002",
  installedHint: "\u5F53\u524D\u9884\u89C8\u7248\u4E0D\u4F1A\u8BFB\u53D6\u6216\u4FEE\u6539\u672C\u673A\u6280\u80FD\u3002"
};
var inject = ["slots", "locale"];
var namespace = "skillsManager";
function apply(ctx) {
  const t = ctx.locale.bind(namespace);
  ctx.effect(() => ctx.locale.register(namespace, { en, zh }), "skills-manager: translations");
  ctx.slots.inject("settings.section", () => ctx.slots.register({
    name: "settings.section",
    id: "dsh-skills-manager",
    label: () => t("title"),
    order: 40,
    locale: namespace
  }, SkillManager));
}
var tabs = ["market", "installed"];
function SkillManager({ t }) {
  const id = (0, import_react.useId)();
  const [selected, select] = (0, import_react.useState)(0);
  const buttons = (0, import_react.useRef)([]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { "aria-labelledby": id, style: { padding: "8px 0", color: "var(--dsw-alias-label-primary)" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { id, style: { margin: "0 0 20px", fontSize: 18, fontWeight: 500 }, children: t("title") }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { role: "tablist", "aria-labelledby": id, style: { display: "flex", gap: 20 }, children: tabs.map((tab, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "button",
      {
        type: "button",
        id: id + tab,
        role: "tab",
        "aria-controls": id + tab + "-panel",
        "aria-selected": selected === index,
        tabIndex: selected === index ? 0 : -1,
        ref: (el) => {
          buttons.current[index] = el;
        },
        onClick: () => select(index),
        onKeyDown: (event) => {
          const next = {
            ArrowLeft: (index + tabs.length - 1) % tabs.length,
            ArrowRight: (index + 1) % tabs.length,
            Home: 0,
            End: tabs.length - 1
          }[event.key];
          if (next === void 0) return;
          event.preventDefault();
          select(next);
          buttons.current[next]?.focus();
        },
        style: {
          padding: "8px 2px",
          background: "transparent",
          cursor: "pointer",
          border: 0,
          borderBottom: "2px solid " + (selected === index ? "currentColor" : "transparent"),
          color: selected === index ? "var(--dsw-alias-link)" : "inherit",
          fontSize: 14
        },
        children: t(tab)
      },
      tab
    )) }),
    tabs.map((tab, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "div",
      {
        role: "tabpanel",
        id: id + tab + "-panel",
        "aria-labelledby": id + tab,
        hidden: index !== selected,
        tabIndex: 0,
        style: {
          marginTop: 16,
          padding: 20,
          borderRadius: "var(--dsw-radius-xl)",
          border: "1px solid var(--dsw-alias-settings-card-stroke)",
          background: "var(--dsw-alias-settings-card-fill)",
          fontSize: 14,
          lineHeight: 1.6
        },
        children: t(tab === "market" ? "marketHint" : "installedHint")
      },
      tab
    ))
  ] });
}
return module.exports; }, meta: () => ({}) });
