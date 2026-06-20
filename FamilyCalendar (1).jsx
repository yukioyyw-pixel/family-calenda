import { useState } from "react";

const MEMBERS = {
  me: { label: "自分", color: "#534AB7", bg: "#EEEDFE", text: "#3C3489" },
  partner: { label: "パートナー", color: "#1D9E75", bg: "#E1F5EE", text: "#0F6E56" },
  both: { label: "共通", color: "#D85A30", bg: "#FAECE7", text: "#993C1D" },
};

const EVENTS = {
  2: [{ id: 1, title: "定例MTG", time: "10:00", who: "me" }],
  4: [{ id: 2, title: "病院", time: "11:00", who: "partner" }],
  8: [
    { id: 3, title: "チームMTG", time: "09:00", who: "me" },
    { id: 4, title: "ヨガ", time: "18:00", who: "partner" },
  ],
  10: [{ id: 5, title: "報告書締切", time: "17:00", who: "me" }],
  15: [{ id: 6, title: "保護者会", time: "14:00", who: "partner" }],
  17: [
    { id: 7, title: "プロジェクト発表", time: "10:00", who: "me" },
    { id: 8, title: "発表観覧", time: "10:00", who: "partner" },
  ],
  20: [{ id: 9, title: "ランチMTG", time: "12:00", who: "me" }],
  23: [{ id: 10, title: "美容院", time: "14:00", who: "partner" }],
  25: [{ id: 11, title: "家族旅行", time: "終日", who: "both" }],
  26: [{ id: 12, title: "家族旅行", time: "終日", who: "both" }],
  30: [{ id: 13, title: "月次レビュー", time: "10:00", who: "me" }],
};

const TODOS = [
  { id: 1, text: "週次レポートを送付", done: true, who: "me" },
  { id: 2, text: "プレゼン資料の作成", done: false, who: "me" },
  { id: 3, text: "美容院の予約確認", done: false, who: "partner" },
  { id: 4, text: "旅行の荷物準備", done: false, who: "both" },
];

const DAYS = ["日", "月", "火", "水", "木", "金", "土"];

export default function App() {
  const [tab, setTab] = useState("cal"); // cal | todo | ai
  const [show, setShow] = useState({ me: true, partner: true });
  const [selectedDay, setSelectedDay] = useState(20);
  const [todos, setTodos] = useState(TODOS);
  const [newTodo, setNewTodo] = useState("");
  const [aiInput, setAiInput] = useState("");
  const [aiMessages, setAiMessages] = useState([
    { role: "ai", text: "こんにちは！6/25〜27は家族旅行ですね。準備リストを作りましょうか？" },
  ]);
  const [aiLoading, setAiLoading] = useState(false);

  const toggleMember = (who) =>
    setShow((s) => ({ ...s, [who]: !s[who] }));

  const toggleTodo = (id) =>
    setTodos((ts) => ts.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const addTodo = () => {
    if (!newTodo.trim()) return;
    setTodos((ts) => [...ts, { id: Date.now(), text: newTodo.trim(), done: false, who: "me" }]);
    setNewTodo("");
  };

  const dayEvents = (d) =>
    (EVENTS[d] || []).filter((e) => {
      if (e.who === "both") return show.me || show.partner;
      return show[e.who];
    });

  const sendAI = async () => {
    if (!aiInput.trim() || aiLoading) return;
    const userMsg = aiInput.trim();
    setAiMessages((m) => [...m, { role: "user", text: userMsg }]);
    setAiInput("");
    setAiLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: "あなたは家族スケジュール管理アプリのAIアシスタントです。夫婦2人のスケジュール管理を手伝います。返答は2〜3文の短い日本語でお願いします。",
          messages: [{ role: "user", content: userMsg }],
        }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "すみません、うまく答えられませんでした。";
      setAiMessages((m) => [...m, { role: "ai", text: reply }]);
    } catch {
      setAiMessages((m) => [...m, { role: "ai", text: "エラーが発生しました。もう一度お試しください。" }]);
    } finally {
      setAiLoading(false);
    }
  };

  // Build calendar grid for June 2026 (starts Thursday = index 4)
  const startDow = 1; // June 1 2026 is Monday
  const daysInMonth = 30;
  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push({ d: 31 - startDow + 1 + i, other: true });
  for (let d = 1; d <= daysInMonth; d++) cells.push({ d, other: false });
  while (cells.length % 7 !== 0) cells.push({ d: cells.length - daysInMonth - startDow + 1, other: true });

  const selectedEvents = dayEvents(selectedDay);

  const s = {
    app: { maxWidth: 390, margin: "0 auto", minHeight: 640, display: "flex", flexDirection: "column", background: "var(--color-background-primary)", fontFamily: "var(--font-sans)", color: "var(--color-text-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 24, overflow: "hidden" },
    header: { padding: "14px 16px 10px", borderBottom: "0.5px solid var(--color-border-tertiary)" },
    headerTop: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
    title: { fontSize: 17, fontWeight: 500 },
    pills: { display: "flex", gap: 6 },
    pill: (who) => ({ display: "flex", alignItems: "center", gap: 5, padding: "4px 12px", borderRadius: 999, fontSize: 12, fontWeight: 500, cursor: "pointer", background: show[who] ? MEMBERS[who].bg : "var(--color-background-secondary)", color: show[who] ? MEMBERS[who].text : "var(--color-text-tertiary)", border: "none" }),
    dot: (who) => ({ width: 8, height: 8, borderRadius: "50%", background: show[who] ? MEMBERS[who].color : "var(--color-text-tertiary)" }),
    monthNav: { display: "flex", alignItems: "center", justifyContent: "space-between" },
    monthLabel: { fontSize: 14, fontWeight: 500 },
    navBtn: { background: "none", border: "none", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 18, padding: "0 8px" },
    calGrid: { padding: "0 8px 8px" },
    wdRow: { display: "grid", gridTemplateColumns: "repeat(7,1fr)", textAlign: "center", padding: "6px 0 2px" },
    wdLabel: { fontSize: 11, color: "var(--color-text-tertiary)" },
    daysGrid: { display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2 },
    cell: (d, other) => ({
      minHeight: 46, padding: 2, borderRadius: 6, cursor: "pointer", border: d === selectedDay && !other ? `1.5px solid #534AB7` : "0.5px solid var(--color-border-tertiary)", background: d === selectedDay && !other ? "#EEEDFE" : "transparent", opacity: other ? 0.35 : 1,
    }),
    dateNum: (d, other) => ({ fontSize: 11, fontWeight: 500, width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", margin: "0 auto 1px", background: d === 20 && !other ? "#534AB7" : "transparent", color: d === 20 && !other ? "#fff" : "var(--color-text-primary)" }),
    evDot: (who) => ({ width: 5, height: 5, borderRadius: "50%", background: MEMBERS[who]?.color || "#888", display: "inline-block", margin: "0 1px" }),
    evDotsRow: { display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 1, minHeight: 6 },
    dayPanel: { padding: "10px 16px", borderTop: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-secondary)" },
    dayPanelTitle: { fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 8 },
    evItem: (who) => ({ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 10, marginBottom: 6, background: MEMBERS[who]?.bg || "#f5f5f5" }),
    evStripe: (who) => ({ width: 3, height: 32, borderRadius: 2, background: MEMBERS[who]?.color || "#888", flexShrink: 0 }),
    evTitle: { fontSize: 13, fontWeight: 500 },
    evTime: { fontSize: 11, color: "var(--color-text-tertiary)" },
    evWho: (who) => ({ marginLeft: "auto", fontSize: 11, padding: "2px 8px", borderRadius: 999, background: MEMBERS[who]?.color || "#888", color: "#fff" }),
    emptyDay: { fontSize: 13, color: "var(--color-text-tertiary)", textAlign: "center", padding: "12px 0" },
    todoList: { flex: 1, overflowY: "auto", padding: "12px 16px" },
    todoItem: (done) => ({ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: "0.5px solid var(--color-border-tertiary)" }),
    checkBox: (done, who) => ({ width: 20, height: 20, borderRadius: 6, border: done ? "none" : `1.5px solid ${MEMBERS[who]?.color || "#888"}`, background: done ? MEMBERS[who]?.color || "#888" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }),
    todoText: (done) => ({ fontSize: 14, textDecoration: done ? "line-through" : "none", color: done ? "var(--color-text-tertiary)" : "var(--color-text-primary)", flex: 1 }),
    addRow: { display: "flex", gap: 8, padding: "10px 16px", borderTop: "0.5px solid var(--color-border-tertiary)" },
    input: { flex: 1, padding: "9px 12px", border: "0.5px solid var(--color-border-secondary)", borderRadius: 12, fontSize: 14, background: "var(--color-background-primary)", color: "var(--color-text-primary)", outline: "none" },
    addBtn: { padding: "9px 16px", borderRadius: 12, background: "#534AB7", color: "#fff", border: "none", fontSize: 14, cursor: "pointer", fontWeight: 500 },
    aiChat: { flex: 1, overflowY: "auto", padding: "12px 16px", display: "flex", flexDirection: "column", gap: 8 },
    aiMsg: (role) => ({ maxWidth: "80%", padding: "9px 13px", borderRadius: role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px", fontSize: 13, lineHeight: 1.6, background: role === "user" ? "#534AB7" : "var(--color-background-secondary)", color: role === "user" ? "#fff" : "var(--color-text-primary)", alignSelf: role === "user" ? "flex-end" : "flex-start" }),
    aiInputRow: { display: "flex", gap: 8, padding: "10px 16px", borderTop: "0.5px solid var(--color-border-tertiary)" },
    sendBtn: { padding: "9px 16px", borderRadius: 12, background: aiLoading ? "#AFA9EC" : "#534AB7", color: "#fff", border: "none", fontSize: 14, cursor: aiLoading ? "not-allowed" : "pointer", fontWeight: 500, whiteSpace: "nowrap" },
    bottomNav: { display: "flex", borderTop: "0.5px solid var(--color-border-tertiary)" },
    navItem: (active) => ({ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "10px 0 12px", cursor: "pointer", background: "none", border: "none", color: active ? "#534AB7" : "var(--color-text-tertiary)", gap: 3 }),
    navLabel: (active) => ({ fontSize: 10, fontWeight: active ? 500 : 400 }),
  };

  return (
    <div style={s.app}>
      <h2 className="sr-only" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0,0,0,0)" }}>家族共有スケジュールアプリ</h2>

      {/* Header */}
      <div style={s.header}>
        <div style={s.headerTop}>
          <span style={s.title}>📅 家族カレンダー</span>
          <div style={s.pills}>
            <button style={s.pill("me")} onClick={() => toggleMember("me")}>
              <span style={s.dot("me")}></span>自分
            </button>
            <button style={s.pill("partner")} onClick={() => toggleMember("partner")}>
              <span style={s.dot("partner")}></span>パートナー
            </button>
          </div>
        </div>
        {tab === "cal" && (
          <div style={s.monthNav}>
            <button style={s.navBtn}>‹</button>
            <span style={s.monthLabel}>2026年6月</span>
            <button style={s.navBtn}>›</button>
          </div>
        )}
        {tab === "todo" && <span style={s.monthLabel}>タスク一覧</span>}
        {tab === "ai" && <span style={s.monthLabel}>AIアシスタント</span>}
      </div>

      {/* Calendar Tab */}
      {tab === "cal" && (
        <>
          <div style={s.calGrid}>
            <div style={s.wdRow}>{DAYS.map((d) => <div key={d} style={s.wdLabel}>{d}</div>)}</div>
            <div style={s.daysGrid}>
              {cells.map((c, i) => {
                const evs = (EVENTS[c.d] || []).filter((e) => !c.other && (e.who === "both" ? show.me || show.partner : show[e.who]));
                return (
                  <div key={i} style={s.cell(c.d, c.other)} onClick={() => !c.other && setSelectedDay(c.d)}>
                    <div style={s.dateNum(c.d, c.other)}>{c.d}</div>
                    <div style={s.evDotsRow}>
                      {evs.slice(0, 3).map((e) => <span key={e.id} style={s.evDot(e.who)}></span>)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div style={s.dayPanel}>
            <div style={s.dayPanelTitle}>6月{selectedDay}日の予定</div>
            {selectedEvents.length === 0
              ? <div style={s.emptyDay}>予定なし</div>
              : selectedEvents.map((e) => (
                <div key={e.id} style={s.evItem(e.who)}>
                  <div style={s.evStripe(e.who)}></div>
                  <div>
                    <div style={s.evTitle}>{e.title}</div>
                    <div style={s.evTime}>{e.time}</div>
                  </div>
                  <span style={s.evWho(e.who)}>{MEMBERS[e.who].label}</span>
                </div>
              ))}
          </div>
        </>
      )}

      {/* Todo Tab */}
      {tab === "todo" && (
        <>
          <div style={s.todoList}>
            {todos.filter((t) => t.who === "both" ? show.me || show.partner : show[t.who]).map((t) => (
              <div key={t.id} style={s.todoItem(t.done)}>
                <div style={s.checkBox(t.done, t.who)} onClick={() => toggleTodo(t.id)}>
                  {t.done && <span style={{ color: "#fff", fontSize: 12, fontWeight: 700 }}>✓</span>}
                </div>
                <span style={s.todoText(t.done)}>{t.text}</span>
                <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 999, background: MEMBERS[t.who].bg, color: MEMBERS[t.who].text }}>{MEMBERS[t.who].label}</span>
              </div>
            ))}
          </div>
          <div style={s.addRow}>
            <input style={s.input} value={newTodo} onChange={(e) => setNewTodo(e.target.value)} placeholder="タスクを追加..." onKeyDown={(e) => e.key === "Enter" && addTodo()} />
            <button style={s.addBtn} onClick={addTodo}>追加</button>
          </div>
        </>
      )}

      {/* AI Tab */}
      {tab === "ai" && (
        <>
          <div style={s.aiChat}>
            {aiMessages.map((m, i) => (
              <div key={i} style={s.aiMsg(m.role)}>{m.text}</div>
            ))}
            {aiLoading && <div style={s.aiMsg("ai")}>考え中...</div>}
          </div>
          <div style={s.aiInputRow}>
            <input style={s.input} value={aiInput} onChange={(e) => setAiInput(e.target.value)} placeholder="AIに質問する..." onKeyDown={(e) => e.key === "Enter" && sendAI()} />
            <button style={s.sendBtn} onClick={sendAI} disabled={aiLoading}>送信</button>
          </div>
        </>
      )}

      {/* Bottom Nav */}
      <div style={s.bottomNav}>
        {[
          { id: "cal", icon: "📅", label: "カレンダー" },
          { id: "todo", icon: "✅", label: "タスク" },
          { id: "ai", icon: "✨", label: "AI" },
        ].map((item) => (
          <button key={item.id} style={s.navItem(tab === item.id)} onClick={() => setTab(item.id)}>
            <span style={{ fontSize: 22 }}>{item.icon}</span>
            <span style={s.navLabel(tab === item.id)}>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
