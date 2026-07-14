export default {
  editor: { label: { en: "AI Agents" } },
  triggerEvents: [
    { name: "agentClick", label: { en: "On agent card click" }, event: { id: "", name: "", status: "", row: {} } },
    { name: "statusToggle", label: { en: "On status toggle (Active/Inactive)" }, event: { id: "", status: "", next: "", row: {} } },
    { name: "manageClick", label: { en: "On 'Manage' click" }, event: { id: "", name: "", row: {} } },
    { name: "filterChange", label: { en: "On status filter change" }, event: { status: "" } },
  ],
  properties: {
    // ---- header ----
    title: { label: { en: "Title" }, type: "Text", defaultValue: "AI Phone Agents", bindable: true },
    subtitle: { label: { en: "Subtitle (optional)" }, type: "Text", defaultValue: "", bindable: true },
    showCount: { label: { en: "Show count badge" }, type: "OnOff", defaultValue: true, bindable: true },

    // ---- data ----
    // Bind your Supabase `ai_agents` collection. Accepts an array or a WeWeb
    // collection ({ data: [...] }). Field keys default to the table's exact
    // column names, so binding the collection just works.
    items: {
      label: { en: "Agents (bind)" }, type: "Array", bindable: true,
      defaultValue: [
        { id: "a1", name: "Purchasing Agent", description: "Calls vendors to confirm stock, price and place material orders within budget.", status: "active", twilio_phone_number: "+1 770-555-0110", zoom_transfer_line: "+1 770-555-0999", airtable_base_id: "appXY12ab34CD56ef", greeting_message: "Hi, this is the SupCon purchasing assistant calling about a material order.", updated_at: "2026-07-13T14:02:00Z" },
        { id: "a2", name: "QC Scheduler", description: "Schedules quality-control visits with homeowners and confirms access.", status: "active", twilio_phone_number: "+1 678-555-0120", zoom_transfer_line: "+1 678-555-0998", airtable_base_id: "appQC98zz76YY54xx", greeting_message: "Hello, calling to schedule your quality inspection.", updated_at: "2026-07-12T09:30:00Z" },
        { id: "a3", name: "After-Hours Intake", description: "Captures emergency repipe requests outside business hours.", status: "inactive", twilio_phone_number: "+1 470-555-0130", zoom_transfer_line: "+1 470-555-0997", airtable_base_id: "appAH11cc22DD33ee", greeting_message: "Thanks for calling SupCon after hours.", updated_at: "2026-07-01T22:15:00Z" },
      ],
    },

    // ---- field mapping (defaults = ai_agents columns) ----
    idKey: { label: { en: "Field: id" }, type: "Text", defaultValue: "id", bindable: true, section: "settings" },
    nameKey: { label: { en: "Field: name" }, type: "Text", defaultValue: "name", bindable: true, section: "settings" },
    descriptionKey: { label: { en: "Field: description" }, type: "Text", defaultValue: "description", bindable: true, section: "settings" },
    statusKey: { label: { en: "Field: status" }, type: "Text", defaultValue: "status", bindable: true, section: "settings" },
    phoneKey: { label: { en: "Field: twilio phone" }, type: "Text", defaultValue: "twilio_phone_number", bindable: true, section: "settings" },
    transferKey: { label: { en: "Field: zoom transfer line" }, type: "Text", defaultValue: "zoom_transfer_line", bindable: true, section: "settings" },
    baseKey: { label: { en: "Field: airtable base id" }, type: "Text", defaultValue: "airtable_base_id", bindable: true, section: "settings" },
    greetingKey: { label: { en: "Field: greeting message" }, type: "Text", defaultValue: "greeting_message", bindable: true, section: "settings" },
    updatedKey: { label: { en: "Field: updated at" }, type: "Text", defaultValue: "updated_at", bindable: true, section: "settings" },

    // ---- optional live session counts ----
    // Bind your `ai_call_sessions` collection here (optional). Cards then show
    // an "active calls" badge counting sessions whose status is active for
    // that agent (matched on session.agent_id === agent.id).
    sessions: { label: { en: "Call sessions (optional, for live counts)" }, type: "Array", bindable: true, defaultValue: [] },
    sessionAgentKey: { label: { en: "Session field: agent id" }, type: "Text", defaultValue: "agent_id", bindable: true, section: "settings" },
    sessionStatusKey: { label: { en: "Session field: status" }, type: "Text", defaultValue: "call_status", bindable: true, section: "settings" },

    // ---- display options ----
    showStatusFilter: { label: { en: "Show status filter" }, type: "OnOff", defaultValue: true, bindable: true },
    filterStatus: { label: { en: "Status filter value (bind)" }, type: "Text", defaultValue: "", bindable: true },
    search: { label: { en: "Search query (bind)" }, type: "Text", defaultValue: "", bindable: true },
    showDescription: { label: { en: "Show description" }, type: "OnOff", defaultValue: true, bindable: true },
    showGreeting: { label: { en: "Show greeting message" }, type: "OnOff", defaultValue: true, bindable: true },
    showBaseId: { label: { en: "Show Airtable base id" }, type: "OnOff", defaultValue: true, bindable: true },
    showStatusToggle: { label: { en: "Show Active/Inactive toggle" }, type: "OnOff", defaultValue: true, bindable: true },
    showManage: { label: { en: "Show 'Manage' button" }, type: "OnOff", defaultValue: true, bindable: true },
    manageLabel: { label: { en: "Manage button label" }, type: "Text", defaultValue: "Manage", bindable: true },
    minCardWidth: { label: { en: "Min card width (px)" }, type: "Number", options: { min: 200, max: 520, step: 10 }, defaultValue: 300, bindable: true },
    emptyText: { label: { en: "Empty text" }, type: "Text", defaultValue: "No agents found", bindable: true },

    // ---- theme ----
    primaryColor: { label: { en: "Primary color" }, type: "Color", defaultValue: "#10b981", bindable: true },
    accent: { label: { en: "Accent color" }, type: "Color", defaultValue: "#6366f1", bindable: true },
    darkMode: {
      label: { en: "Theme mode" }, type: "TextSelect",
      options: { options: [
        { value: "auto", label: { en: "Auto (system)" } },
        { value: "light", label: { en: "Light" } },
        { value: "dark", label: { en: "Dark" } },
      ] }, defaultValue: "auto", bindable: true,
    },
    radius: { label: { en: "Corner radius (px)" }, type: "Number", options: { min: 0, max: 32, step: 1 }, defaultValue: 16, bindable: true },
  },
};
