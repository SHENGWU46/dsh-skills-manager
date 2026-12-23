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
var import_react3 = require("react");

// src/Installed.tsx
var import_react = require("react");
var import_jsx_runtime = require("react/jsx-runtime");
var copy = {
  en: {
    user: "User",
    project: "Launch project",
    unknown: "Unknown source",
    refresh: "Refresh",
    empty: "No local skills found.",
    error: "Unable to read local skills.",
    loading: "Reading local skills\u2026",
    scope: "DSH skill directories \xB7 Read-only preview"
  },
  zh: {
    user: "\u7528\u6237\u7EA7",
    project: "\u542F\u52A8\u9879\u76EE",
    unknown: "\u6765\u6E90\u672A\u77E5",
    refresh: "\u5237\u65B0",
    empty: "\u672A\u627E\u5230\u672C\u673A\u6280\u80FD\u3002",
    error: "\u65E0\u6CD5\u8BFB\u53D6\u672C\u673A\u6280\u80FD\u3002",
    loading: "\u6B63\u5728\u8BFB\u53D6\u672C\u673A\u6280\u80FD\u2026",
    scope: "DSH \u6280\u80FD\u76EE\u5F55 \xB7 \u5F53\u524D\u4EC5\u4F9B\u67E5\u770B"
  }
};
function Installed({ language }) {
  const t = copy[language];
  const [revision, refresh] = (0, import_react.useState)(0);
  const [rows, setRows] = (0, import_react.useState)([]);
  const [state, setState] = (0, import_react.useState)("loading");
  (0, import_react.useEffect)(() => {
    const controller = new AbortController();
    async function scan() {
      setState("loading");
      try {
        const response = await fetch("/skills-manager/installed", { signal: controller.signal });
        if (!response.ok) throw Error();
        const data = await response.json();
        if (!controller.signal.aborted) {
          setRows(data);
          setState("ready");
        }
      } catch {
        if (!controller.signal.aborted) setState("error");
      }
    }
    void scan();
    return () => controller.abort();
  }, [revision]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: t.scope }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "button",
        {
          type: "button",
          disabled: state === "loading",
          onClick: () => refresh((r) => r + 1),
          style: { cursor: "pointer", background: "none", border: 0, color: "var(--dsw-alias-link)" },
          children: t.refresh
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { role: "status", style: { marginTop: 12 }, children: [
      state === "loading" && t.loading,
      state === "error" && t.error,
      state === "ready" && !rows.length && t.empty
    ] }),
    state === "ready" && rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", { style: {
      overflowWrap: "anywhere",
      padding: "12px 0",
      borderTop: "1px solid var(--dsw-alias-settings-card-stroke)"
    }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: row.name }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: row.source ?? t.unknown }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
        t[row.scope],
        " \xB7 ",
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: row.path })
      ] })
    ] }, row.scope + ":" + row.path))
  ] });
}

// src/Market.tsx
var import_react2 = require("react");
var import_jsx_runtime2 = require("react/jsx-runtime");
var copy2 = {
  en: {
    prompt: "Search Skills.sh",
    action: "Search",
    busy: "Searching\u2026",
    count: "Installs",
    empty: "No matching skills. Try another keyword.",
    error: "Could not reach Skills.sh.",
    retry: "Retry",
    missing: "Summary unavailable. Open the skill for details."
  },
  zh: {
    prompt: "\u641C\u7D22 Skills.sh \u6280\u80FD",
    action: "\u641C\u7D22",
    busy: "\u6B63\u5728\u641C\u7D22\u2026",
    count: "\u5B89\u88C5\u91CF",
    empty: "\u672A\u627E\u5230\u5339\u914D\u6280\u80FD\uFF0C\u8BF7\u6362\u4E2A\u5173\u952E\u8BCD\u3002",
    error: "\u65E0\u6CD5\u5B8C\u6210 Skills.sh \u641C\u7D22\u3002",
    retry: "\u91CD\u8BD5",
    missing: "\u7B80\u4ECB\u6682\u4E0D\u53EF\u7528\uFF0C\u70B9\u51FB\u6280\u80FD\u540D\u79F0\u67E5\u770B\u8BE6\u60C5\u3002"
  }
};
function Market({ language }) {
  const t = copy2[language];
  const [query, setQuery] = (0, import_react2.useState)("");
  const [results, setResults] = (0, import_react2.useState)([]);
  const [state, setState] = (0, import_react2.useState)("idle");
  const current = (0, import_react2.useRef)(null);
  (0, import_react2.useEffect)(() => () => current.current?.abort(), []);
  async function submit() {
    const term = query.trim();
    if (!term) return;
    current.current?.abort();
    const controller = new AbortController();
    current.current = controller;
    setState("loading");
    try {
      const response = await fetch(
        "/skills-manager/search?q=" + encodeURIComponent(term),
        { signal: controller.signal }
      );
      if (!response.ok) throw Error();
      const data = await response.json();
      if (!controller.signal.aborted) {
        setResults(data);
        setState("done");
      }
    } catch {
      if (!controller.signal.aborted) setState("error");
    }
  }
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
      "form",
      {
        role: "search",
        onSubmit: (e) => {
          e.preventDefault();
          void submit();
        },
        style: { display: "flex", gap: 10 },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "input",
            {
              type: "search",
              maxLength: 128,
              "aria-label": t.prompt,
              placeholder: t.prompt,
              value: query,
              onChange: (e) => setQuery(e.target.value),
              style: {
                flex: 1,
                minWidth: 0,
                borderRadius: 9,
                padding: "7px 12px",
                color: "inherit",
                background: "transparent",
                border: "1px solid var(--dsw-alias-settings-card-stroke)"
              }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              type: "submit",
              disabled: !query.trim() || state === "loading",
              style: {
                padding: "7px 14px",
                borderRadius: 9,
                border: 0,
                color: "white",
                background: "#315bcc",
                opacity: !query.trim() || state === "loading" ? 0.55 : 1,
                cursor: "pointer"
              },
              children: state === "error" ? t.retry : t.action
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { role: "status", style: { marginTop: state === "idle" ? 0 : 12 }, children: [
      state === "loading" && t.busy,
      state === "error" && t.error,
      state === "done" && !results.length && t.empty
    ] }),
    state === "done" && results.map((row) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("article", { style: {
      padding: "14px 0",
      overflowWrap: "anywhere",
      borderTop: "1px solid var(--dsw-alias-settings-card-stroke)"
    }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
        "a",
        {
          href: row.href,
          target: "_blank",
          rel: "noopener noreferrer",
          style: { color: "var(--dsw-alias-link)", fontWeight: 600 },
          children: [
            row.name,
            " \u2197"
          ]
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { style: { margin: "4px 0" }, children: row.description || t.missing }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("small", { children: [
        row.source,
        " \xB7 ",
        t.count,
        " ",
        row.installs.toLocaleString(language)
      ] })
    ] }, row.href))
  ] });
}

// src/client.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var en = {
  language: "en",
  title: "Skill Manager",
  market: "Skill Market",
  installed: "Installed"
};
var zh = {
  language: "zh",
  title: "\u6280\u80FD\u7BA1\u7406",
  market: "\u6280\u80FD\u5E02\u573A",
  installed: "\u5DF2\u5B89\u88C5"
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
  const id = (0, import_react3.useId)();
  const [selected, select] = (0, import_react3.useState)(0);
  const buttons = (0, import_react3.useRef)([]);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { "aria-labelledby": id, style: { padding: "8px 0", color: "var(--dsw-alias-label-primary)" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h2", { id, style: { margin: "0 0 20px", fontSize: 18, fontWeight: 500 }, children: t("title") }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { role: "tablist", "aria-labelledby": id, style: { display: "flex", gap: 20 }, children: tabs.map((tab, index) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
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
    tabs.map((tab, index) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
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
        children: tab === "market" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Market, { language: t("language") === "zh" ? "zh" : "en" }) : selected === index && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Installed, { language: t("language") === "zh" ? "zh" : "en" })
      },
      tab
    ))
  ] });
}
return module.exports; }, meta: () => ({}) });
