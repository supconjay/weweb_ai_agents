<template>
  <div class="pp-root" :class="themeClass" :style="rootStyle">
    <div class="pp-wrap">
      <!-- header -->
      <div class="pp-head">
        <div class="pp-head__titles">
          <h2 class="pp-head__title">
            <svg class="pp-svg pp-head__icon" v-bind="svgAttrs"><path :d="ic('robot')"></path></svg>
            <span>{{ content.title }}</span>
            <span v-if="content.showCount !== false" class="pp-count">{{ filtered.length }}</span>
          </h2>
          <p v-if="content.subtitle" class="pp-head__sub">{{ content.subtitle }}</p>
        </div>
        <div v-if="content.showStatusFilter !== false" class="pp-tabs">
          <button
            v-for="t in statusTabs" :key="t.value" type="button"
            class="pp-tab" :class="{ 'pp-tab--active': sel === t.value }" @click="setFilter(t.value)"
          >{{ t.label }}<span class="pp-tab__n">{{ t.count }}</span></button>
        </div>
      </div>

      <!-- grid -->
      <div v-if="filtered.length" class="pp-grid" :style="gridStyle">
        <article
          v-for="a in filtered" :key="a._id" class="pp-agent" :class="'pp-agent--' + a.tone"
          @click="emit('agentClick', { id: a.id, name: a.name, status: a.status, row: a.raw })"
        >
          <header class="pp-agent__top">
            <span class="pp-agent__avatar"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('robot')"></path></svg></span>
            <div class="pp-agent__id">
              <div class="pp-agent__name">{{ a.name }}</div>
              <div v-if="a.activeCalls != null" class="pp-agent__calls">
                <span class="pp-live" :class="{ 'pp-live--on': a.activeCalls > 0 }"></span>
                {{ a.activeCalls }} active {{ a.activeCalls === 1 ? 'call' : 'calls' }}
              </div>
            </div>
            <span class="pp-status" :class="'pp-status--' + a.tone"><span class="pp-status__dot"></span>{{ cap(a.status) }}</span>
          </header>

          <p v-if="content.showDescription !== false && a.description" class="pp-agent__desc">{{ a.description }}</p>

          <div class="pp-agent__rows">
            <div class="pp-agent__row">
              <svg class="pp-svg pp-agent__rowicon" v-bind="svgAttrs"><path :d="ic('phone')"></path></svg>
              <span class="pp-agent__rowlabel">Twilio</span>
              <span class="pp-agent__rowval">{{ a.phone || '—' }}</span>
            </div>
            <div class="pp-agent__row">
              <svg class="pp-svg pp-agent__rowicon" v-bind="svgAttrs"><path :d="ic('transfer')"></path></svg>
              <span class="pp-agent__rowlabel">Transfer</span>
              <span class="pp-agent__rowval">{{ a.transfer || '—' }}</span>
            </div>
            <div v-if="content.showBaseId !== false" class="pp-agent__row">
              <svg class="pp-svg pp-agent__rowicon" v-bind="svgAttrs"><path :d="ic('database')"></path></svg>
              <span class="pp-agent__rowlabel">Base</span>
              <span class="pp-agent__rowval pp-mono">{{ a.base || '—' }}</span>
            </div>
          </div>

          <p v-if="content.showGreeting !== false && a.greeting" class="pp-agent__greeting">
            <svg class="pp-svg pp-agent__quote" v-bind="svgAttrs"><path :d="ic('quote')"></path></svg>
            {{ a.greeting }}
          </p>

          <footer class="pp-agent__foot">
            <span v-if="a.updatedText" class="pp-agent__updated">Updated {{ a.updatedText }}</span>
            <span class="pp-agent__spacer"></span>
            <button
              v-if="content.showStatusToggle !== false" type="button" class="pp-btn pp-btn--ghost"
              @click.stop="emit('statusToggle', { id: a.id, status: a.status, next: a.status === 'active' ? 'inactive' : 'active', row: a.raw })"
            >{{ a.status === 'active' ? 'Deactivate' : 'Activate' }}</button>
            <button
              v-if="content.showManage !== false" type="button" class="pp-btn pp-btn--primary"
              @click.stop="emit('manageClick', { id: a.id, name: a.name, row: a.raw })"
            >{{ content.manageLabel || 'Manage' }}</button>
          </footer>
        </article>
      </div>
      <div v-else class="pp-empty">{{ content.emptyText || 'No agents found' }}</div>
    </div>
  </div>
</template>

<script>
const ICONS = {
  robot: "M12 2v3M9 8h6a3 3 0 0 1 3 3v6a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-6a3 3 0 0 1 3-3zM9 13h.01M15 13h.01M4 14h2M18 14h2",
  phone: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z",
  transfer: "M16 3h5v5M21 3l-7 7M8 21H3v-5M3 21l7-7",
  database: "M12 2c-4.42 0-8 1.34-8 3s3.58 3 8 3 8-1.34 8-3-3.58-3-8-3zM4 5v6c0 1.66 3.58 3 8 3s8-1.34 8-3V5M4 11v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6",
  quote: "M3 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z",
};

export default {
  props: { content: { type: Object, required: true }, uid: { type: String, required: false } },
  emits: ["trigger-event"],
  data() { return { sel: String(this.content && this.content.filterStatus || "") }; },
  watch: { "content.filterStatus"(v) { this.sel = String(v || ""); } },
  computed: {
    agents() {
      let raw = this.content.items;
      if (raw && !Array.isArray(raw) && Array.isArray(raw.data)) raw = raw.data;
      if (!Array.isArray(raw)) return [];
      const idk = this.content.idKey || "id";
      const nk = this.content.nameKey || "name";
      const dk = this.content.descriptionKey || "description";
      const sk = this.content.statusKey || "status";
      const pk = this.content.phoneKey || "twilio_phone_number";
      const trk = this.content.transferKey || "zoom_transfer_line";
      const bk = this.content.baseKey || "airtable_base_id";
      const gk = this.content.greetingKey || "greeting_message";
      const uk = this.content.updatedKey || "updated_at";
      const counts = this.activeCallCounts;
      return raw.map((o, i) => {
        const obj = o && typeof o === "object" ? o : { [nk]: o };
        const id = obj[idk] != null ? obj[idk] : "";
        const status = String(this.u(obj[sk]) || "active").toLowerCase();
        return {
          _id: (id !== "" ? id : "i" + i),
          id, status, tone: status === "inactive" ? "off" : "on",
          name: String(this.u(obj[nk]) || "Untitled agent"),
          description: String(this.u(obj[dk]) || ""),
          phone: String(this.u(obj[pk]) || ""),
          transfer: String(this.u(obj[trk]) || ""),
          base: String(this.u(obj[bk]) || ""),
          greeting: String(this.u(obj[gk]) || ""),
          updatedText: this.timeAgo(this.u(obj[uk])),
          activeCalls: counts ? (counts[id] || 0) : null,
          raw: obj,
        };
      });
    },
    // Optional: count active sessions per agent id, when sessions are bound.
    activeCallCounts() {
      let raw = this.content.sessions;
      if (raw && !Array.isArray(raw) && Array.isArray(raw.data)) raw = raw.data;
      if (!Array.isArray(raw) || !raw.length) return null;
      const ak = this.content.sessionAgentKey || "agent_id";
      const sk = this.content.sessionStatusKey || "call_status";
      const map = {};
      raw.forEach((s) => {
        if (!s || typeof s !== "object") return;
        if (String(this.u(s[sk]) || "").toLowerCase() !== "active") return;
        const a = this.u(s[ak]); if (a == null || a === "") return;
        map[a] = (map[a] || 0) + 1;
      });
      return map;
    },
    statusTabs() {
      const on = this.agents.filter((a) => a.status !== "inactive").length;
      const off = this.agents.filter((a) => a.status === "inactive").length;
      return [
        { value: "", label: "All", count: this.agents.length },
        { value: "active", label: "Active", count: on },
        { value: "inactive", label: "Inactive", count: off },
      ];
    },
    filtered() {
      const sel = String(this.sel || "").trim().toLowerCase();
      const q = String(this.content.search || "").trim().toLowerCase();
      return this.agents.filter((a) => {
        if (sel && a.status !== sel) return false;
        if (q) {
          const hay = (a.name + " " + a.description + " " + a.phone + " " + a.transfer + " " + a.base).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });
    },
    gridStyle() { const w = Number(this.content.minCardWidth); return { "--pp-cardmin": (w > 0 ? w : 300) + "px" }; },
    svgAttrs() { return { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }; },
    themeClass() { const m = this.content.darkMode || "auto"; return { "pp-auto": m === "auto", "pp-dark": m === "dark", "pp-light": m === "light" }; },
    rootStyle() {
      return {
        "--pp-primary": this.content.primaryColor || "#10b981",
        "--pp-accent": this.content.accent || "#6366f1",
        "--pp-radius": (this.content.radius != null ? this.content.radius : 16) + "px",
      };
    },
  },
  methods: {
    ic(n) { return ICONS[n] || ""; },
    cap(s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); },
    u(v) { if (Array.isArray(v)) { const l = v.filter((x) => x != null && x !== ""); return l.length ? l[0] : ""; } return v == null ? "" : v; },
    emit(name, event) { this.$emit("trigger-event", { name, event }); },
    setFilter(v) { this.sel = v; this.emit("filterChange", { status: v }); },
    timeAgo(v) {
      if (!v) return "";
      const d = new Date(v); if (isNaN(d.getTime())) return "";
      const s = Math.floor((Date.now() - d.getTime()) / 1000);
      if (s < 60) return "just now";
      const m = Math.floor(s / 60); if (m < 60) return m + "m ago";
      const h = Math.floor(m / 60); if (h < 24) return h + "h ago";
      const days = Math.floor(h / 24); if (days < 30) return days + "d ago";
      const mm = String(d.getMonth() + 1).padStart(2, "0"), dd = String(d.getDate()).padStart(2, "0");
      return `${mm}/${dd}/${d.getFullYear()}`;
    },
  },
};
</script>

<style lang="scss" scoped>
.pp-root {
  --surface: #ffffff; --surface-2: #f7f9fc; --surface-3: #eef2f7; --border: #e4e9f0; --border-strong: #d4dbe6;
  --text: #1f2a37; --text-muted: #64748b; --text-subtle: #94a3b8;
  --shadow: 0 1px 2px rgba(16, 24, 40, 0.04), 0 8px 24px rgba(16, 24, 40, 0.06);
  --shadow-sm: 0 1px 2px rgba(16, 24, 40, 0.06);
  --success: #10b981; --warning: #f59e0b; --danger: #ef4444; --info: #3b82f6;
  --primary: var(--pp-primary, #10b981); --accent: var(--pp-accent, #6366f1); --radius: var(--pp-radius, 16px);
  box-sizing: border-box; width: 100%; max-width: 100%; container-type: inline-size; color: var(--text);
  font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  -webkit-font-smoothing: antialiased; font-size: 14px; line-height: 1.45;
}
.pp-root *, .pp-root *::before, .pp-root *::after { box-sizing: border-box; }
@mixin dark {
  --surface: #161f30; --surface-2: #1b2638; --surface-3: #202c40; --border: #28344a; --border-strong: #34425c;
  --text: #e8eef7; --text-muted: #94a3b8; --text-subtle: #64748b;
  --shadow: 0 1px 2px rgba(0, 0, 0, 0.4), 0 12px 28px rgba(0, 0, 0, 0.35);
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
}
.pp-root.pp-dark { @include dark; }
@media (prefers-color-scheme: dark) { .pp-root.pp-auto { @include dark; } }

.pp-wrap { min-width: 0; }
.pp-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-bottom: 16px; }
.pp-head__title { margin: 0; font-size: 18px; font-weight: 700; display: flex; align-items: center; gap: 9px; }
.pp-head__icon { width: 19px; height: 19px; color: var(--primary); }
.pp-head__sub { margin: 4px 0 0; font-size: 13px; color: var(--text-muted); }
.pp-count { display: inline-grid; place-items: center; min-width: 24px; height: 22px; padding: 0 8px; border-radius: 999px; background: color-mix(in srgb, var(--primary) 14%, transparent); color: var(--primary); font-size: 12px; font-weight: 700; }

.pp-tabs { display: inline-flex; gap: 3px; padding: 4px; background: var(--surface-2); border: 1px solid var(--border); border-radius: 11px; }
.pp-tab { display: inline-flex; align-items: center; gap: 6px; border: none; background: transparent; color: var(--text-muted); padding: 6px 12px; border-radius: 8px; font-size: 12.5px; font-weight: 600; cursor: pointer; font-family: inherit; transition: background .15s, color .15s; }
.pp-tab:hover { color: var(--text); }
.pp-tab--active { background: var(--surface); color: var(--primary); box-shadow: var(--shadow-sm); }
.pp-tab__n { display: inline-grid; place-items: center; min-width: 18px; height: 17px; padding: 0 5px; border-radius: 999px; background: color-mix(in srgb, currentColor 16%, transparent); font-size: 11px; font-weight: 700; }

.pp-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(var(--pp-cardmin, 300px), 1fr)); gap: 14px; }

.pp-agent { display: flex; flex-direction: column; gap: 12px; padding: 16px; border: 1px solid var(--border); border-radius: 14px; background: var(--surface); box-shadow: var(--shadow-sm); cursor: pointer; transition: border-color .15s, box-shadow .15s, transform .1s; min-width: 0; }
.pp-agent:hover { border-color: var(--border-strong); box-shadow: var(--shadow); transform: translateY(-1px); }
.pp-agent--off { background: var(--surface-2); }

.pp-agent__top { display: flex; align-items: center; gap: 11px; }
.pp-agent__avatar { flex: none; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 11px; background: color-mix(in srgb, var(--primary) 12%, transparent); color: var(--primary); }
.pp-agent__avatar .pp-svg { width: 21px; height: 21px; }
.pp-agent--off .pp-agent__avatar { background: var(--surface-3); color: var(--text-subtle); }
.pp-agent__id { flex: 1 1 auto; min-width: 0; }
.pp-agent__name { font-size: 15px; font-weight: 700; color: var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pp-agent__calls { display: flex; align-items: center; gap: 6px; font-size: 11.5px; font-weight: 600; color: var(--text-muted); margin-top: 2px; }
.pp-live { width: 7px; height: 7px; border-radius: 50%; background: var(--text-subtle); flex: none; }
.pp-live--on { background: var(--info); box-shadow: 0 0 0 0 color-mix(in srgb, var(--info) 60%, transparent); animation: pp-pulse 1.6s infinite; }
@keyframes pp-pulse { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--info) 55%, transparent); } 70% { box-shadow: 0 0 0 6px transparent; } 100% { box-shadow: 0 0 0 0 transparent; } }

.pp-status { flex: none; display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px; font-size: 11.5px; font-weight: 700; }
.pp-status__dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.pp-status--on { background: color-mix(in srgb, var(--success) 15%, transparent); color: var(--success); }
.pp-status--off { background: var(--surface-3); color: var(--text-muted); }

.pp-agent__desc { margin: 0; font-size: 12.5px; color: var(--text-muted); line-height: 1.5; }

.pp-agent__rows { display: flex; flex-direction: column; gap: 7px; padding: 10px 0; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
.pp-agent__row { display: flex; align-items: center; gap: 9px; font-size: 12.5px; min-width: 0; }
.pp-agent__rowicon { width: 14px; height: 14px; color: var(--text-subtle); flex: none; }
.pp-agent__rowlabel { flex: none; width: 60px; color: var(--text-subtle); font-weight: 600; }
.pp-agent__rowval { flex: 1 1 auto; min-width: 0; color: var(--text); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pp-mono { font-family: ui-monospace, "SF Mono", "Cascadia Code", Menlo, Consolas, monospace; font-size: 11.5px; letter-spacing: -.01em; }

.pp-agent__greeting { position: relative; margin: 0; padding: 9px 11px 9px 32px; font-size: 12px; font-style: italic; color: var(--text-muted); background: var(--surface-2); border-radius: 9px; line-height: 1.45; }
.pp-agent__quote { position: absolute; left: 10px; top: 10px; width: 14px; height: 14px; color: var(--text-subtle); }

.pp-agent__foot { display: flex; align-items: center; gap: 8px; }
.pp-agent__updated { font-size: 11px; color: var(--text-subtle); font-weight: 600; }
.pp-agent__spacer { flex: 1; }

.pp-btn { display: inline-flex; align-items: center; gap: 6px; padding: 7px 13px; border-radius: 9px; border: 1px solid transparent; font-size: 12.5px; font-weight: 600; cursor: pointer; white-space: nowrap; font-family: inherit; transition: background .15s, filter .15s, border-color .15s; }
.pp-btn--ghost { background: var(--surface); color: var(--text); border-color: var(--border-strong); }
.pp-btn--ghost:hover { background: var(--surface-2); }
.pp-btn--primary { background: var(--primary); color: #fff; }
.pp-btn--primary:hover { filter: brightness(1.07); }

.pp-empty { text-align: center; padding: 44px 16px; color: var(--text-subtle); border: 1px dashed var(--border); border-radius: 14px; }
.pp-svg { display: block; }

@container (max-width: 520px) {
  .pp-grid { grid-template-columns: 1fr; }
  .pp-head { flex-direction: column; }
}
</style>
