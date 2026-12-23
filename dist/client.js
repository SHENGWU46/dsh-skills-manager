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
var import_react5 = require("react");

// src/Updates.tsx
var import_react = require("react");
var import_jsx_runtime = require("react/jsx-runtime");
var copy = {
  en: {
    update: "Update",
    reinstall: "Reinstall to set baseline",
    confirm: "Confirm update",
    confirmReinstall: "Confirm reinstall",
    accept: "Replace local files",
    done: "Updated and verified in DSH.",
    folder: "Replaces the entire folder, including added files.",
    file: "Replaces this file.",
    flat: "This version requires a folder. Install it from the market instead.",
    discovery: "DSH verification failed. Update rolled back.",
    failedUpdate: "Update failed. Refresh and check again.",
    user: "User",
    project: "Launch project",
    check: "Check for updates",
    checking: "Checking\u2026",
    current: "Up to date",
    available: "Update available",
    unknown: "Cannot compare versions. No reliable baseline or remote hash.",
    modified: "Local changes detected.",
    noLocal: "Local edit history is unknown.",
    unbound: "Check the Skills.sh page before linking this skill.",
    link: "Skills.sh page URL",
    review: "Review source",
    bind: "Confirm source",
    cancel: "Cancel",
    network: "Network unavailable. Try again.",
    source: "Invalid link, unavailable source or skill name mismatch.",
    stale: "The target changed or confirmation expired. Check again.",
    failed: "Check failed. Refresh and try again.",
    unsafe: "Unsafe path or invalid skill files.",
    busy: "Another operation is in progress."
  },
  zh: {
    update: "\u66F4\u65B0",
    reinstall: "\u91CD\u65B0\u5B89\u88C5\u4EE5\u5EFA\u7ACB\u57FA\u51C6",
    confirm: "\u786E\u8BA4\u66F4\u65B0",
    confirmReinstall: "\u786E\u8BA4\u91CD\u65B0\u5B89\u88C5",
    accept: "\u66FF\u6362\u672C\u5730\u6587\u4EF6",
    done: "\u66F4\u65B0\u5B8C\u6210\uFF0CDSH \u5DF2\u9A8C\u8BC1\u3002",
    folder: "\u5C06\u66FF\u6362\u6574\u4E2A\u6280\u80FD\u76EE\u5F55\uFF0C\u5305\u62EC\u672C\u5730\u65B0\u589E\u7684\u6587\u4EF6\u3002",
    file: "\u5C06\u66FF\u6362\u5F53\u524D\u6587\u4EF6\u3002",
    flat: "\u6B64\u7248\u672C\u5305\u542B\u9644\u5C5E\u6587\u4EF6\uFF0C\u8BF7\u4ECE\u6280\u80FD\u5E02\u573A\u6309\u76EE\u5F55\u5B89\u88C5\u3002",
    discovery: "DSH \u9A8C\u8BC1\u5931\u8D25\uFF0C\u66F4\u65B0\u5DF2\u56DE\u6EDA\u3002",
    failedUpdate: "\u66F4\u65B0\u5931\u8D25\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u65B0\u68C0\u67E5\u3002",
    user: "\u7528\u6237\u7EA7",
    project: "\u542F\u52A8\u9879\u76EE",
    check: "\u68C0\u67E5\u66F4\u65B0",
    checking: "\u68C0\u67E5\u4E2D\u2026",
    current: "\u5DF2\u662F\u6700\u65B0",
    available: "\u6709\u66F4\u65B0",
    unknown: "\u65E0\u6CD5\u5224\u65AD\u7248\u672C\uFF0C\u7F3A\u5C11\u53EF\u4FE1\u57FA\u51C6\u6216\u8FDC\u7AEF\u54C8\u5E0C\u3002",
    modified: "\u68C0\u6D4B\u5230\u672C\u5730\u4FEE\u6539\u3002",
    noLocal: "\u65E0\u6CD5\u5224\u65AD\u672C\u5730\u4FEE\u6539\u3002",
    unbound: "\u8BF7\u6838\u5BF9\u8BE5\u6280\u80FD\u5728 Skills.sh \u7684\u8BE6\u60C5\u9875\u540E\u518D\u7ED1\u5B9A\u3002",
    link: "Skills.sh \u8BE6\u60C5\u9875\u94FE\u63A5",
    review: "\u6838\u5BF9\u6765\u6E90",
    bind: "\u786E\u8BA4\u7ED1\u5B9A\u6765\u6E90",
    cancel: "\u53D6\u6D88",
    network: "\u7F51\u7EDC\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u8BD5\u3002",
    source: "\u94FE\u63A5\u65E0\u6548\u3001\u6765\u6E90\u5931\u6548\u6216\u6280\u80FD\u540D\u79F0\u4E0D\u5339\u914D\u3002",
    stale: "\u76EE\u6807\u5DF2\u53D8\u5316\u6216\u786E\u8BA4\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u68C0\u67E5\u3002",
    failed: "\u68C0\u67E5\u5931\u8D25\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002",
    unsafe: "\u8DEF\u5F84\u6216\u6280\u80FD\u5185\u5BB9\u4E0D\u5B89\u5168\u3002",
    busy: "\u6709\u5176\u4ED6\u64CD\u4F5C\u6B63\u5728\u8FDB\u884C\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
  }
};
function Updates({ row, language, refresh }) {
  const t = copy[language];
  const [url, setUrl] = (0, import_react.useState)("");
  const [info, setInfo] = (0, import_react.useState)({});
  const [busy, setBusy] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)();
  const [completed, setCompleted] = (0, import_react.useState)(false);
  async function send(body) {
    const updating = body.action === "update" || body.action === "reinstall" || info.kind === "update" || info.kind === "reinstall";
    setCompleted(false);
    setBusy(true);
    setError(void 0);
    try {
      const response = await fetch("/skills-manager/action", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Skill-Manager": "1" },
        body: JSON.stringify({ scope: row.scope, key: row.path, ...body })
      });
      const data = await response.json();
      if (!response.ok) {
        setInfo({});
        setError(data.code !== "failed" && Object.hasOwn(t, data.code) ? data.code : updating ? "failedUpdate" : "failed");
      } else if (data.done && updating) {
        setCompleted(true);
        setInfo({});
        const check = await fetch("/skills-manager/action", {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Skill-Manager": "1" },
          body: JSON.stringify({ action: "check", scope: row.scope, key: row.path })
        });
        const result = await check.json();
        if (check.ok) setInfo(result);
        else setError("failed");
      } else if (data.done) refresh();
      else if (data.warning) setInfo({ ...info, ...data });
      else setInfo(data);
    } catch {
      setInfo({});
      setError("network");
    } finally {
      setBusy(false);
    }
  }
  const style = {
    background: "transparent",
    border: "1px solid var(--dsw-alias-settings-card-stroke)",
    color: "var(--dsw-alias-link)",
    borderRadius: 8,
    padding: "5px 12px",
    cursor: "pointer"
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { marginTop: 10 }, children: [
    row.source && info.token ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
          info.source,
          "/",
          info.skillId
        ] }),
        " \u2192 ",
        t[row.scope],
        " \xB7 ",
        row.path
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: row.path.includes("/") ? t.folder : t.file }),
      info.warning && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { role: "alert", children: info.warning === "modified" ? t.modified : t.noLocal }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            style,
            disabled: busy,
            onClick: () => void send({ token: info.token, acceptChanges: !!info.warning }),
            children: info.warning ? t.accept : info.kind === "reinstall" ? t.confirmReinstall : t.confirm
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            style,
            disabled: busy,
            onClick: () => void send({ token: info.token, cancel: true }),
            children: t.cancel
          }
        )
      ] })
    ] }) : row.source ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "button",
      {
        type: "button",
        style,
        disabled: busy,
        onClick: () => void send({ action: "check" }),
        children: t.check
      }
    ) : info.token ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
        "a",
        {
          href: "https://www.skills.sh/" + info.source + "/" + info.skillId,
          target: "_blank",
          rel: "noopener noreferrer",
          children: [
            info.source,
            "/",
            info.skillId
          ]
        }
      ),
      " \u2192 ",
      row.path,
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            style,
            disabled: busy,
            onClick: () => void send({ token: info.token }),
            children: t.bind
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            style,
            disabled: busy,
            onClick: () => void send({ token: info.token, cancel: true }),
            children: t.cancel
          }
        )
      ] })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: t.unbound }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", flexWrap: "wrap", gap: 6 }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "input",
          {
            type: "url",
            style: { ...style, flex: 1, minWidth: 120, cursor: "text", color: "inherit" },
            "aria-label": t.link,
            placeholder: t.link,
            value: url,
            disabled: busy,
            onChange: (e) => setUrl(e.target.value)
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            style,
            disabled: busy || !url.trim(),
            onClick: () => void send({ action: "bind", url }),
            children: t.review
          }
        )
      ] })
    ] }),
    (info.status === "available" || info.canReinstall) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "button",
      {
        type: "button",
        style,
        disabled: busy,
        onClick: () => void send({ action: info.canReinstall ? "reinstall" : "update" }),
        children: info.canReinstall ? t.reinstall : t.update
      }
    ),
    completed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: t.done }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { role: "status", children: [
      busy ? t.checking : error ? t[error] : info.status && t[info.status],
      !busy && info.local === "modified" && " \xB7 " + t.modified,
      !busy && info.local === "unknown" && " \xB7 " + t.noLocal
    ] })
  ] });
}

// src/SkillAction.tsx
var import_react2 = require("react");
var import_jsx_runtime2 = require("react/jsx-runtime");
var copy2 = {
  en: {
    remove: "Uninstall",
    confirmRemove: "Confirm uninstall",
    folder: "This removes the entire skill folder, including local changes.",
    file: "This removes the selected skill file.",
    removedCheck: "DSH still lists this skill. Removal rolled back.",
    install: "Install",
    confirm: "Confirm install",
    overwrite: "Confirm overwrite",
    cancel: "Cancel",
    changed: "Local files changed or have no baseline. Replace the entire skill folder, including local edits?",
    replace: "Replace local files",
    working: "Working\u2026",
    done: "Installed \xB7 verified in DSH",
    collision: "Other same-name files will be preserved",
    previous: "Existing source",
    unknown: "Unknown",
    source: "Source unavailable or invalid skill.",
    failed: "Operation failed. Check the source and local files.",
    unsafe: "Unsafe path or incompatible local files.",
    stale: "Target changed or confirmation expired. Try again.",
    discovery: "DSH did not discover the skill. Installation rolled back.",
    user: "User",
    project: "Launch project"
  },
  zh: {
    remove: "\u5378\u8F7D",
    confirmRemove: "\u786E\u8BA4\u5378\u8F7D",
    folder: "\u5C06\u5220\u9664\u6574\u4E2A\u6280\u80FD\u76EE\u5F55\uFF0C\u5305\u62EC\u5176\u4E2D\u7684\u672C\u5730\u4FEE\u6539\u3002",
    file: "\u5C06\u5220\u9664\u6240\u9009\u6280\u80FD\u6587\u4EF6\u3002",
    removedCheck: "DSH \u4ECD\u663E\u793A\u8BE5\u6280\u80FD\uFF0C\u5DF2\u56DE\u6EDA\u5378\u8F7D\u3002",
    install: "\u5B89\u88C5",
    confirm: "\u786E\u8BA4\u5B89\u88C5",
    overwrite: "\u786E\u8BA4\u8986\u76D6",
    cancel: "\u53D6\u6D88",
    changed: "\u672C\u5730\u5185\u5BB9\u6709\u4FEE\u6539\u6216\u7F3A\u5C11\u57FA\u51C6\u3002\u7EE7\u7EED\u5C06\u66FF\u6362\u6574\u4E2A\u6280\u80FD\u76EE\u5F55\uFF0C\u5305\u62EC\u672C\u5730\u4FEE\u6539\uFF0C\u662F\u5426\u7EE7\u7EED\uFF1F",
    replace: "\u66FF\u6362\u672C\u5730\u6587\u4EF6",
    working: "\u5904\u7406\u4E2D\u2026",
    done: "\u5DF2\u5B89\u88C5 \xB7 DSH \u5DF2\u8BC6\u522B",
    collision: "\u5C06\u4FDD\u7559\u5176\u4ED6\u540C\u540D\u6587\u4EF6",
    previous: "\u539F\u6765\u6E90",
    unknown: "\u672A\u77E5",
    source: "\u6765\u6E90\u5931\u6548\u6216\u6280\u80FD\u5185\u5BB9\u65E0\u6548\u3002",
    failed: "\u64CD\u4F5C\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u6765\u6E90\u548C\u672C\u5730\u6587\u4EF6\u3002",
    unsafe: "\u8DEF\u5F84\u4E0D\u5B89\u5168\u6216\u672C\u5730\u6587\u4EF6\u4E0D\u517C\u5BB9\u3002",
    stale: "\u76EE\u6807\u5DF2\u53D8\u5316\u6216\u786E\u8BA4\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u8BD5\u3002",
    discovery: "DSH \u672A\u8BC6\u522B\u65B0\u6280\u80FD\uFF0C\u5B89\u88C5\u5DF2\u56DE\u6EDA\u3002",
    user: "\u7528\u6237\u7EA7",
    project: "\u542F\u52A8\u9879\u76EE"
  }
};
function SkillAction(props) {
  const { language } = props;
  const removing = "target" in props;
  const t = copy2[language];
  const [plan, setPlan] = (0, import_react2.useState)();
  const [warning, warn] = (0, import_react2.useState)(false);
  const [pending, setPending] = (0, import_react2.useState)(false);
  const [message, show] = (0, import_react2.useState)();
  async function send(cancel = false) {
    if (pending) return;
    if (plan?.modified && !warning && !cancel) return warn(true);
    setPending(true);
    show(void 0);
    try {
      const response = await fetch("/skills-manager/action", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Skill-Manager": "1" },
        body: JSON.stringify(plan ? { token: plan.token, acceptChanges: warning, cancel } : removing ? { action: "remove", scope: props.target.scope, key: props.target.path } : { action: "install", id: props.id })
      });
      const result = await response.json();
      if (!response.ok) {
        setPlan(void 0);
        show(["source", "stale", "unsafe", "discovery"].includes(result.code) ? result.code : "failed");
      } else if (result.token) setPlan(result);
      else {
        setPlan(void 0);
        if (result.done && removing) props.onRemoved();
        else if (result.done) show("done");
      }
    } catch {
      setPlan(void 0);
      show("failed");
    } finally {
      warn(false);
      setPending(false);
    }
  }
  const button = {
    border: "1px solid var(--dsw-alias-settings-card-stroke)",
    borderRadius: 8,
    padding: "5px 12px",
    background: "transparent",
    cursor: "pointer",
    color: removing ? "var(--dsw-alias-label-primary)" : "var(--dsw-alias-link)"
  };
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { marginTop: 10 }, children: [
    plan && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { marginBottom: 8 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: plan.name }),
      " \xB7 ",
      plan.source ?? t.unknown,
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
        t[plan.scope],
        " \xB7 ",
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { children: plan.key })
      ] }),
      plan.kind === "overwrite" && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
        t.previous,
        ": ",
        plan.previous || t.unknown
      ] }),
      removing && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: plan.key.includes("/") ? t.folder : t.file }),
      plan.conflicts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
        t.collision,
        ": ",
        plan.conflicts.join(", ")
      ] }),
      warning && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { role: "alert", children: t.changed })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { style: button, type: "button", disabled: pending, onClick: () => void send(), children: pending ? t.working : !plan ? removing ? t.remove : t.install : removing ? t.confirmRemove : warning ? t.replace : plan.kind === "overwrite" ? t.overwrite : t.confirm }),
    plan && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "button",
      {
        style: { ...button, marginLeft: 8 },
        disabled: pending,
        type: "button",
        onClick: () => void send(true),
        children: t.cancel
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { role: "status", style: { marginLeft: 10 }, children: message && t[removing && message === "discovery" ? "removedCheck" : message] })
  ] });
}

// src/Installed.tsx
var import_react3 = require("react");
var import_jsx_runtime3 = require("react/jsx-runtime");
var copy3 = {
  en: {
    user: "User",
    project: "Launch project",
    unknown: "Unknown source",
    refresh: "Refresh",
    empty: "No local skills found.",
    error: "Unable to read local skills.",
    loading: "Reading local skills\u2026",
    scope: "DSH skill directories"
  },
  zh: {
    user: "\u7528\u6237\u7EA7",
    project: "\u542F\u52A8\u9879\u76EE",
    unknown: "\u6765\u6E90\u672A\u77E5",
    refresh: "\u5237\u65B0",
    empty: "\u672A\u627E\u5230\u672C\u673A\u6280\u80FD\u3002",
    error: "\u65E0\u6CD5\u8BFB\u53D6\u672C\u673A\u6280\u80FD\u3002",
    loading: "\u6B63\u5728\u8BFB\u53D6\u672C\u673A\u6280\u80FD\u2026",
    scope: "DSH \u6280\u80FD\u76EE\u5F55"
  }
};
function Installed({ language }) {
  const t = copy3[language];
  const [revision, refresh] = (0, import_react3.useState)(0);
  const [rows, setRows] = (0, import_react3.useState)([]);
  const [state, setState] = (0, import_react3.useState)("loading");
  (0, import_react3.useEffect)(() => {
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
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("small", { children: t.scope }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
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
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { role: "status", style: { marginTop: 12 }, children: [
      state === "loading" && t.loading,
      state === "error" && t.error,
      state === "ready" && !rows.length && t.empty
    ] }),
    state === "ready" && rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("article", { style: {
      overflowWrap: "anywhere",
      padding: "12px 0",
      borderTop: "1px solid var(--dsw-alias-settings-card-stroke)"
    }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("strong", { children: row.name }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { children: row.source ?? t.unknown }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("small", { children: [
        t[row.scope],
        " \xB7 ",
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("code", { children: row.path })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Updates, { row, language, refresh: () => refresh((r) => r + 1) }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(SkillAction, { language, target: row, onRemoved: () => refresh((r) => r + 1) })
    ] }, row.scope + ":" + row.path))
  ] });
}

// src/Market.tsx
var import_react4 = require("react");
var import_jsx_runtime4 = require("react/jsx-runtime");
var copy4 = {
  en: {
    popular: "Popular on Skills.sh",
    more: "Load more",
    loading: "Loading skills\u2026",
    unavailable: "Could not load popular skills.",
    none: "No popular skills available.",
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
    popular: "Skills.sh \u70ED\u95E8\u6280\u80FD",
    more: "\u52A0\u8F7D\u66F4\u591A",
    loading: "\u6B63\u5728\u52A0\u8F7D\u6280\u80FD\u2026",
    unavailable: "\u6682\u65F6\u65E0\u6CD5\u52A0\u8F7D\u70ED\u95E8\u6280\u80FD\u3002",
    none: "\u6682\u65E0\u70ED\u95E8\u6280\u80FD\u3002",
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
  const t = copy4[language];
  const [query, setQuery] = (0, import_react4.useState)("");
  const [popular, setPopular] = (0, import_react4.useState)([]);
  const [matches, setMatches] = (0, import_react4.useState)([]);
  const [more, setMore] = (0, import_react4.useState)(false);
  const [term, setTerm] = (0, import_react4.useState)("");
  const [state, setState] = (0, import_react4.useState)("loading");
  const current = (0, import_react4.useRef)(null);
  const results = term ? matches : popular;
  (0, import_react4.useEffect)(() => {
    void load("");
    return () => current.current?.abort();
  }, []);
  async function load(text, page = 0) {
    current.current?.abort();
    const controller = new AbortController();
    current.current = controller;
    setTerm(text);
    setState("loading");
    try {
      const path = text ? "search?q=" + encodeURIComponent(text) : "browse?page=" + page;
      const response = await fetch("/skills-manager/" + path, { signal: controller.signal });
      if (!response.ok) throw Error();
      const data = await response.json();
      if (controller.signal.aborted) return;
      if (text) setMatches(data);
      else {
        setPopular((previous) => page ? [...previous, ...data.rows] : data.rows);
        setMore(data.more);
      }
      setState("done");
    } catch {
      if (!controller.signal.aborted) setState("error");
    }
  }
  function change(value) {
    setQuery(value);
    if (!value.trim() && term) {
      current.current?.abort();
      if (!popular.length) void load("");
      else {
        setTerm("");
        setState("done");
      }
    }
  }
  const disabled = !query.trim() || state === "loading" && term === query.trim();
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
      "form",
      {
        role: "search",
        onSubmit: (e) => {
          e.preventDefault();
          if (!disabled) void load(query.trim());
        },
        style: { display: "flex", gap: 10 },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
            "input",
            {
              type: "search",
              maxLength: 128,
              "aria-label": t.prompt,
              placeholder: t.prompt,
              value: query,
              onChange: (e) => change(e.target.value),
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
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
            "button",
            {
              type: "submit",
              disabled,
              style: {
                padding: "7px 14px",
                borderRadius: 9,
                border: 0,
                color: "white",
                background: "#315bcc",
                opacity: disabled ? 0.55 : 1,
                cursor: "pointer"
              },
              children: state === "error" && term && term === query.trim() ? t.retry : t.action
            }
          )
        ]
      }
    ),
    !term && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { style: { fontSize: 15, margin: "16px 0 8px" }, children: t.popular }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { role: "status", style: { marginTop: 8 }, children: [
      term && state === "loading" && t.busy,
      term && state === "error" && t.error,
      state === "done" && !results.length && (term ? t.empty : t.none)
    ] }),
    (!term || state === "done") && results.map((row) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("article", { style: {
      padding: "14px 0",
      overflowWrap: "anywhere",
      borderTop: "1px solid var(--dsw-alias-settings-card-stroke)"
    }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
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
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { style: { margin: "4px 0" }, children: row.description || t.missing }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("small", { children: [
        row.source,
        " \xB7 ",
        t.count,
        " ",
        row.installs.toLocaleString(language)
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SkillAction, { language, id: new URL(row.href).pathname.slice(1) })
    ] }, row.href)),
    !term && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { role: "status", style: { textAlign: "center", marginTop: 8 }, children: [
      state === "loading" && t.loading,
      state === "error" && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
        t.unavailable,
        " "
      ] }),
      state !== "loading" && (state === "error" || more) && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "button",
        {
          type: "button",
          onClick: () => void load("", Math.ceil(popular.length / 6)),
          style: { cursor: "pointer", color: "var(--dsw-alias-link)", padding: "6px 12px" },
          children: state === "error" ? t.retry : t.more
        }
      )
    ] })
  ] });
}

// src/client.tsx
var import_jsx_runtime5 = require("react/jsx-runtime");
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
  const id = (0, import_react5.useId)();
  const [selected, select] = (0, import_react5.useState)(0);
  const buttons = (0, import_react5.useRef)([]);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { "aria-labelledby": id, style: { padding: "8px 0", color: "var(--dsw-alias-label-primary)" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { id, style: { margin: "0 0 20px", fontSize: 18, fontWeight: 500 }, children: t("title") }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { role: "tablist", "aria-labelledby": id, style: { display: "flex", gap: 20 }, children: tabs.map((tab, index) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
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
    tabs.map((tab, index) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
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
        children: tab === "market" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Market, { language: t("language") === "zh" ? "zh" : "en" }) : selected === index && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Installed, { language: t("language") === "zh" ? "zh" : "en" })
      },
      tab
    ))
  ] });
}
return module.exports; }, meta: () => ({}) });
