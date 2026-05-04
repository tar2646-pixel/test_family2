import { useState, useRef, useCallback, useEffect } from “react”;

// ============================================================
// DATA MODEL & HELPERS
// ============================================================
const generateId = () => Math.random().toString(36).substr(2, 9);

const initialData = {
id: “root”,
name: “الجد الأكبر”,
title: “الجذر”,
birth: “”,
death: “”,
notes: “”,
children: [
{
id: generateId(),
name: “الابن الأول”,
title: “”,
birth: “”,
death: “”,
notes: “”,
children: [
{ id: generateId(), name: “الحفيد الأول”, title: “”, birth: “”, death: “”, notes: “”, children: [] },
{ id: generateId(), name: “الحفيدة الأولى”, title: “”, birth: “”, death: “”, notes: “”, children: [] },
],
},
{
id: generateId(),
name: “الابن الثاني”,
title: “”,
birth: “”,
death: “”,
notes: “”,
children: [
{ id: generateId(), name: “الحفيد الثاني”, title: “”, birth: “”, death: “”, notes: “”, children: [] },
],
},
{ id: generateId(), name: “البنت الأولى”, title: “”, birth: “”, death: “”, notes: “”, children: [] },
],
};

function findNode(tree, id) {
if (tree.id === id) return tree;
for (const child of tree.children || []) {
const found = findNode(child, id);
if (found) return found;
}
return null;
}

function findParent(tree, id, parent = null) {
if (tree.id === id) return parent;
for (const child of tree.children || []) {
const found = findParent(child, id, tree);
if (found !== undefined) return found;
}
return undefined;
}

function cloneTree(node) {
return JSON.parse(JSON.stringify(node));
}

function countDescendants(node) {
if (!node.children || node.children.length === 0) return 0;
return node.children.reduce((sum, c) => sum + 1 + countDescendants(c), 0);
}

function getAllNodes(node, list = []) {
list.push(node);
(node.children || []).forEach(c => getAllNodes(c, list));
return list;
}

// ============================================================
// TREE VIEW COMPONENT
// ============================================================
function TreeNode({ node, onSelect, selectedId, depth = 0 }) {
const [collapsed, setCollapsed] = useState(false);
const hasChildren = node.children && node.children.length > 0;
const isSelected = node.id === selectedId;
const desc = countDescendants(node);

return (
<div style={{ marginRight: depth === 0 ? 0 : 24, position: “relative” }}>
{depth > 0 && (
<div style={{
position: “absolute”, right: -24, top: 20,
width: 20, height: 2, background: “var(–accent)”,
opacity: 0.4
}} />
)}
<div
style={{
display: “flex”, alignItems: “center”, gap: 8,
marginBottom: 8, position: “relative”
}}
>
{hasChildren && (
<button
onClick={() => setCollapsed(!collapsed)}
style={{
width: 20, height: 20, borderRadius: “50%”,
border: “2px solid var(–accent)”, background: collapsed ? “var(–accent)” : “transparent”,
color: collapsed ? “#fff” : “var(–accent)”, fontSize: 12,
cursor: “pointer”, flexShrink: 0, display: “flex”,
alignItems: “center”, justifyContent: “center”,
transition: “all 0.2s”
}}
>
{collapsed ? “+” : “−”}
</button>
)}
{!hasChildren && <div style={{ width: 20 }} />}

```
    <div
      onClick={() => onSelect(node.id)}
      style={{
        padding: "6px 14px",
        borderRadius: 8,
        cursor: "pointer",
        background: isSelected
          ? "var(--accent)"
          : hasChildren
          ? "var(--card-bg)"
          : "var(--leaf-bg)",
        border: isSelected
          ? "2px solid var(--accent)"
          : hasChildren
          ? "2px solid var(--accent)"
          : "2px dashed var(--border)",
        color: isSelected ? "#fff" : "var(--text)",
        fontWeight: hasChildren ? 700 : 400,
        fontSize: 14,
        transition: "all 0.2s",
        display: "flex", alignItems: "center", gap: 8,
        fontFamily: "var(--font-arabic)",
        boxShadow: isSelected ? "0 4px 16px var(--glow)" : "none"
      }}
    >
      <span>{node.name}</span>
      {hasChildren && (
        <span style={{
          fontSize: 10, background: "var(--accent-2)",
          color: "#fff", borderRadius: 10, padding: "1px 6px"
        }}>
          {desc} فرد
        </span>
      )}
    </div>
  </div>

  {hasChildren && !collapsed && (
    <div style={{
      marginRight: 28,
      borderRight: "2px solid var(--accent)",
      paddingRight: 4,
      opacity: 0.9,
      borderRightColor: "var(--tree-line)"
    }}>
      {node.children.map(child => (
        <TreeNode
          key={child.id}
          node={child}
          onSelect={onSelect}
          selectedId={selectedId}
          depth={depth + 1}
        />
      ))}
    </div>
  )}
</div>
```

);
}

// ============================================================
// HORIZONTAL CHART VIEW
// ============================================================
const NODE_W = 140;
const NODE_H = 56;
const H_GAP = 60;
const V_GAP = 80;

function layoutTree(node, depth = 0, startX = 0) {
const children = node.children || [];
let width;
let childLayouts = [];
if (children.length === 0) {
width = NODE_W + H_GAP;
return { node, x: startX, y: depth * (NODE_H + V_GAP), width, children: [] };
}
let cx = startX;
for (const child of children) {
const layout = layoutTree(child, depth + 1, cx);
childLayouts.push(layout);
cx += layout.width;
}
width = cx - startX;
const x = startX + (width - NODE_W) / 2;
return { node, x, y: depth * (NODE_H + V_GAP), width, children: childLayouts };
}

function flattenLayout(layout, list = []) {
list.push(layout);
(layout.children || []).forEach(c => flattenLayout(c, list));
return list;
}

function ChartView({ tree, onSelect, selectedId, viewMode }) {
const layout = layoutTree(tree);
const nodes = flattenLayout(layout);
const totalW = layout.width;
const maxDepth = Math.max(…nodes.map(n => n.y));
const svgH = maxDepth + NODE_H + 40;
const svgW = totalW + 20;

// Radial layout
if (viewMode === “radial”) {
return <RadialView tree={tree} onSelect={onSelect} selectedId={selectedId} />;
}

return (
<div style={{ overflowX: “auto”, overflowY: “auto”, maxHeight: “100%” }}>
<svg
width={svgW} height={svgH}
style={{ direction: “rtl”, fontFamily: “var(–font-arabic)” }}
>
{/* Lines */}
{nodes.map(n =>
n.children.map(child => (
<path
key={child.node.id}
d={`M${n.x + NODE_W / 2},${n.y + NODE_H}  C${n.x + NODE_W / 2},${n.y + NODE_H + V_GAP / 2}  ${child.x + NODE_W / 2},${child.y - V_GAP / 2}  ${child.x + NODE_W / 2},${child.y}`}
fill=“none”
stroke=“var(–accent)”
strokeWidth={2}
strokeDasharray={child.node.children?.length ? “none” : “5,3”}
opacity={0.6}
/>
))
)}
{/* Nodes */}
{nodes.map(n => {
const hasKids = n.node.children?.length > 0;
const isSel = n.node.id === selectedId;
return (
<g key={n.node.id} onClick={() => onSelect(n.node.id)} style={{ cursor: “pointer” }}>
<rect
x={n.x} y={n.y} width={NODE_W} height={NODE_H}
rx={10}
fill={isSel ? “var(–accent)” : hasKids ? “var(–card-bg)” : “var(–leaf-bg)”}
stroke={isSel ? “var(–accent)” : hasKids ? “var(–accent)” : “var(–border)”}
strokeWidth={isSel ? 3 : 2}
strokeDasharray={!hasKids && !isSel ? “5,3” : “none”}
style={{ filter: isSel ? “drop-shadow(0 0 8px var(–glow))” : “none” }}
/>
<text
x={n.x + NODE_W / 2} y={n.y + NODE_H / 2 - 4}
textAnchor=“middle” dominantBaseline=“middle”
fill={isSel ? “#fff” : “var(–text)”}
fontSize={hasKids ? 13 : 12}
fontWeight={hasKids ? 700 : 400}
>
{n.node.name.length > 12 ? n.node.name.slice(0, 12) + “…” : n.node.name}
</text>
{hasKids && (
<text
x={n.x + NODE_W / 2} y={n.y + NODE_H / 2 + 14}
textAnchor=“middle” fill={isSel ? “rgba(255,255,255,0.8)” : “var(–accent-2)”}
fontSize={10}
>
{countDescendants(n.node)} فرد
</text>
)}
</g>
);
})}
</svg>
</div>
);
}

// ============================================================
// RADIAL VIEW
// ============================================================
function RadialView({ tree, onSelect, selectedId }) {
const CX = 400, CY = 400, R_STEP = 120;

function radialLayout(node, angle, span, depth, list = []) {
const x = CX + (depth === 0 ? 0 : depth * R_STEP * Math.cos(angle));
const y = CY + (depth === 0 ? 0 : depth * R_STEP * Math.sin(angle));
list.push({ node, x, y, depth, angle });
const kids = node.children || [];
if (kids.length > 0) {
const childSpan = span / kids.length;
kids.forEach((child, i) => {
const childAngle = angle - span / 2 + childSpan * (i + 0.5);
radialLayout(child, childAngle, childSpan, depth + 1, list);
});
}
return list;
}

const nodes = radialLayout(tree, -Math.PI / 2, Math.PI * 2, 0);
const svgSize = 800;

const buildLine = (from, to) =>
`M${from.x},${from.y} L${to.x},${to.y}`;

function getParentNode(nodeItem, list) {
const parent = findParent(tree, nodeItem.node.id);
if (!parent) return null;
return list.find(n => n.node.id === parent.id);
}

return (
<div style={{ overflowX: “auto”, overflowY: “auto”, maxHeight: “100%” }}>
<svg width={svgSize} height={svgSize} style={{ fontFamily: “var(–font-arabic)” }}>
<defs>
<radialGradient id="radGrad">
<stop offset="0%" stopColor="var(--bg)" />
<stop offset="100%" stopColor="var(--card-bg)" />
</radialGradient>
</defs>
<circle cx={CX} cy={CY} r={380} fill="url(#radGrad)" stroke="var(--border)" strokeWidth={1} />
{[1,2,3,4].map(r => (
<circle key={r} cx={CX} cy={CY} r={r * R_STEP}
fill=“none” stroke=“var(–border)” strokeWidth={1} opacity={0.3}
strokeDasharray=“4,4”
/>
))}
{nodes.map(n => {
const par = getParentNode(n, nodes);
if (!par) return null;
return (
<line key={`l-${n.node.id}`}
x1={par.x} y1={par.y} x2={n.x} y2={n.y}
stroke=“var(–accent)” strokeWidth={1.5} opacity={0.5}
strokeDasharray={n.node.children?.length ? “none” : “4,3”}
/>
);
})}
{nodes.map(n => {
const hasKids = n.node.children?.length > 0;
const isSel = n.node.id === selectedId;
const r = n.depth === 0 ? 36 : hasKids ? 28 : 22;
return (
<g key={n.node.id} onClick={() => onSelect(n.node.id)} style={{ cursor: “pointer” }}>
<circle cx={n.x} cy={n.y} r={r + (isSel ? 4 : 0)}
fill={isSel ? “var(–accent)” : hasKids ? “var(–card-bg)” : “var(–leaf-bg)”}
stroke={isSel ? “var(–accent)” : hasKids ? “var(–accent)” : “var(–border)”}
strokeWidth={isSel ? 3 : 2}
style={{ filter: isSel ? “drop-shadow(0 0 10px var(–glow))” : “none” }}
/>
<text x={n.x} y={n.y} textAnchor=“middle” dominantBaseline=“middle”
fill={isSel ? “#fff” : “var(–text)”}
fontSize={n.depth === 0 ? 11 : hasKids ? 10 : 9}
fontWeight={hasKids ? 700 : 400}
>
{n.node.name.length > 6 ? n.node.name.slice(0, 6) + “…” : n.node.name}
</text>
</g>
);
})}
</svg>
</div>
);
}

// ============================================================
// EDIT PANEL
// ============================================================
function EditPanel({ node, tree, onUpdate, onAdd, onDelete, onClose }) {
const [form, setForm] = useState({ …node });
const isRoot = node.id === “root”;

const handleSave = () => { onUpdate(form); onClose(); };

return (
<div style={{
background: “var(–panel-bg)”,
borderRadius: 16, padding: 24,
border: “1px solid var(–border)”,
backdropFilter: “blur(20px)”,
maxWidth: 360, width: “100%”
}}>
<div style={{ display: “flex”, justifyContent: “space-between”, alignItems: “center”, marginBottom: 20 }}>
<h3 style={{ margin: 0, color: “var(–accent)”, fontSize: 16, fontFamily: “var(–font-arabic)” }}>
تحرير: {node.name}
</h3>
<button onClick={onClose} style={{
background: “none”, border: “none”, cursor: “pointer”,
color: “var(–text-muted)”, fontSize: 20, lineHeight: 1
}}>✕</button>
</div>

```
  {[
    { label: "الاسم *", key: "name", type: "text" },
    { label: "اللقب / الكنية", key: "title", type: "text" },
    { label: "سنة الميلاد", key: "birth", type: "text" },
    { label: "سنة الوفاة", key: "death", type: "text" },
  ].map(f => (
    <div key={f.key} style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontSize: 12, color: "var(--text-muted)", marginBottom: 4, fontFamily: "var(--font-arabic)" }}>
        {f.label}
      </label>
      <input
        type={f.type}
        value={form[f.key] || ""}
        onChange={e => setForm({ ...form, [f.key]: e.target.value })}
        style={{
          width: "100%", padding: "8px 12px", borderRadius: 8,
          border: "1px solid var(--border)", background: "var(--input-bg)",
          color: "var(--text)", fontSize: 14, outline: "none",
          fontFamily: "var(--font-arabic)", boxSizing: "border-box",
          direction: "rtl"
        }}
      />
    </div>
  ))}

  <div style={{ marginBottom: 14 }}>
    <label style={{ display: "block", fontSize: 12, color: "var(--text-muted)", marginBottom: 4, fontFamily: "var(--font-arabic)" }}>
      ملاحظات
    </label>
    <textarea
      value={form.notes || ""}
      onChange={e => setForm({ ...form, notes: e.target.value })}
      rows={3}
      style={{
        width: "100%", padding: "8px 12px", borderRadius: 8,
        border: "1px solid var(--border)", background: "var(--input-bg)",
        color: "var(--text)", fontSize: 13, outline: "none", resize: "vertical",
        fontFamily: "var(--font-arabic)", boxSizing: "border-box", direction: "rtl"
      }}
    />
  </div>

  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
    <button onClick={handleSave} style={{
      flex: 1, padding: "10px 0", borderRadius: 8,
      background: "var(--accent)", color: "#fff", border: "none",
      cursor: "pointer", fontWeight: 700, fontSize: 13,
      fontFamily: "var(--font-arabic)"
    }}>حفظ</button>

    <button onClick={() => onAdd(node.id)} style={{
      flex: 1, padding: "10px 0", borderRadius: 8,
      background: "var(--accent-2)", color: "#fff", border: "none",
      cursor: "pointer", fontWeight: 700, fontSize: 13,
      fontFamily: "var(--font-arabic)"
    }}>+ إضافة فرع</button>

    {!isRoot && (
      <button onClick={() => onDelete(node.id)} style={{
        flex: 1, padding: "10px 0", borderRadius: 8,
        background: "#e53e3e", color: "#fff", border: "none",
        cursor: "pointer", fontWeight: 700, fontSize: 13,
        fontFamily: "var(--font-arabic)"
      }}>حذف</button>
    )}
  </div>
</div>
```

);
}

// ============================================================
// STATS BAR
// ============================================================
function StatsBar({ tree }) {
const all = getAllNodes(tree);
const leaves = all.filter(n => !n.children || n.children.length === 0);
const branches = all.filter(n => n.children && n.children.length > 0);
const maxDepth = (node, d = 0) => {
if (!node.children || node.children.length === 0) return d;
return Math.max(…node.children.map(c => maxDepth(c, d + 1)));
};

const stats = [
{ label: “إجمالي الأفراد”, value: all.length, icon: “👥” },
{ label: “أصحاب الفروع”, value: branches.length, icon: “🌿” },
{ label: “الأطراف (بلا فروع)”, value: leaves.length, icon: “🍃” },
{ label: “أعمق نسب”, value: maxDepth(tree) + 1 + “ جيل”, icon: “⛓” },
];

return (
<div style={{
display: “flex”, gap: 12, flexWrap: “wrap”, marginBottom: 20
}}>
{stats.map(s => (
<div key={s.label} style={{
flex: “1 1 130px”,
background: “var(–card-bg)”, borderRadius: 12, padding: “12px 16px”,
border: “1px solid var(–border)”, textAlign: “center”
}}>
<div style={{ fontSize: 22 }}>{s.icon}</div>
<div style={{ fontSize: 20, fontWeight: 800, color: “var(–accent)”, lineHeight: 1.2 }}>{s.value}</div>
<div style={{ fontSize: 11, color: “var(–text-muted)”, fontFamily: “var(–font-arabic)” }}>{s.label}</div>
</div>
))}
</div>
);
}

// ============================================================
// EXPORT / SHARE
// ============================================================
function exportJSON(tree) {
const blob = new Blob([JSON.stringify(tree, null, 2)], { type: “application/json” });
const url = URL.createObjectURL(blob);
const a = document.createElement(“a”); a.href = url; a.download = “family-tree.json”; a.click();
}

function exportText(tree, indent = 0) {
let out = “  “.repeat(indent) + “• “ + tree.name + (tree.title ? ` (${tree.title})` : “”) + “\n”;
(tree.children || []).forEach(c => { out += exportText(c, indent + 1); });
return out;
}

function copyTextExport(tree) {
navigator.clipboard.writeText(exportText(tree));
}

// ============================================================
// SEARCH
// ============================================================
function SearchBar({ tree, onSelect }) {
const [q, setQ] = useState(””);
const all = getAllNodes(tree);
const results = q.length > 1 ? all.filter(n => n.name.includes(q)) : [];

return (
<div style={{ position: “relative”, marginBottom: 16 }}>
<input
value={q}
onChange={e => setQ(e.target.value)}
placeholder=“🔍 ابحث عن اسم…”
style={{
width: “100%”, padding: “10px 14px”, borderRadius: 10,
border: “1px solid var(–border)”, background: “var(–input-bg)”,
color: “var(–text)”, fontSize: 14, outline: “none”,
fontFamily: “var(–font-arabic)”, direction: “rtl”,
boxSizing: “border-box”
}}
/>
{results.length > 0 && (
<div style={{
position: “absolute”, top: “100%”, right: 0, left: 0, zIndex: 100,
background: “var(–panel-bg)”, border: “1px solid var(–border)”,
borderRadius: 10, overflow: “hidden”, boxShadow: “0 8px 32px rgba(0,0,0,0.4)”
}}>
{results.map(n => (
<div key={n.id} onClick={() => { onSelect(n.id); setQ(””); }}
style={{
padding: “10px 16px”, cursor: “pointer”, fontFamily: “var(–font-arabic)”,
fontSize: 13, color: “var(–text)”, direction: “rtl”,
borderBottom: “1px solid var(–border)”,
transition: “background 0.15s”
}}
onMouseOver={e => e.currentTarget.style.background = “var(–hover)”}
onMouseOut={e => e.currentTarget.style.background = “transparent”}
>
{n.name} {n.children?.length > 0 ? `(${countDescendants(n)} فرع)` : “(طرف شجرة)”}
</div>
))}
</div>
)}
</div>
);
}

// ============================================================
// MAIN APP
// ============================================================
export default function FamilyTreeApp() {
const [tree, setTree] = useState(() => cloneTree(initialData));
const [selectedId, setSelectedId] = useState(null);
const [viewMode, setViewMode] = useState(“tree”); // tree | chart | radial
const [darkMode, setDarkMode] = useState(true);
const [showEdit, setShowEdit] = useState(false);

const selectedNode = selectedId ? findNode(tree, selectedId) : null;

const handleSelect = useCallback((id) => {
setSelectedId(id);
setShowEdit(true);
}, []);

const handleUpdate = useCallback((updated) => {
const newTree = cloneTree(tree);
const node = findNode(newTree, updated.id);
if (node) Object.assign(node, updated);
setTree(newTree);
}, [tree]);

const handleAdd = useCallback((parentId) => {
const newTree = cloneTree(tree);
const parent = findNode(newTree, parentId);
if (parent) {
const newNode = {
id: generateId(), name: “اسم جديد”, title: “”, birth: “”, death: “”, notes: “”, children: []
};
parent.children = parent.children || [];
parent.children.push(newNode);
setTree(newTree);
setSelectedId(newNode.id);
}
}, [tree]);

const handleDelete = useCallback((id) => {
if (id === “root”) return;
const newTree = cloneTree(tree);
const parent = findParent(newTree, id);
if (parent) {
parent.children = parent.children.filter(c => c.id !== id);
setTree(newTree);
setSelectedId(null);
setShowEdit(false);
}
}, [tree]);

const handleImport = (e) => {
const file = e.target.files[0];
if (!file) return;
const reader = new FileReader();
reader.onload = ev => {
try {
const data = JSON.parse(ev.target.result);
setTree(data);
setSelectedId(null);
} catch { alert(“ملف غير صالح”); }
};
reader.readAsText(file);
};

const colors = darkMode ? {
“–bg”: “#0d1117”,
“–card-bg”: “#161b22”,
“–leaf-bg”: “#1a2030”,
“–panel-bg”: “#161b22ee”,
“–input-bg”: “#0d1117”,
“–border”: “#30363d”,
“–text”: “#e6edf3”,
“–text-muted”: “#8b949e”,
“–accent”: “#58a6ff”,
“–accent-2”: “#3fb950”,
“–glow”: “rgba(88,166,255,0.35)”,
“–tree-line”: “#58a6ff88”,
“–hover”: “#21262d”,
} : {
“–bg”: “#f8f9fc”,
“–card-bg”: “#ffffff”,
“–leaf-bg”: “#f0f4ff”,
“–panel-bg”: “#ffffffee”,
“–input-bg”: “#f8f9fc”,
“–border”: “#d0d7de”,
“–text”: “#1f2328”,
“–text-muted”: “#656d76”,
“–accent”: “#1f6feb”,
“–accent-2”: “#2da44e”,
“–glow”: “rgba(31,111,235,0.2)”,
“–tree-line”: “#1f6feb88”,
“–hover”: “#f6f8fa”,
};

return (
<div style={{
…colors,
minHeight: “100vh”,
background: “var(–bg)”,
color: “var(–text)”,
fontFamily: “‘Segoe UI’, sans-serif”,
direction: “rtl”,
}}>
{/* Header */}
<div style={{
background: “var(–card-bg)”,
borderBottom: “1px solid var(–border)”,
padding: “14px 24px”,
display: “flex”, alignItems: “center”, justifyContent: “space-between”,
flexWrap: “wrap”, gap: 12, position: “sticky”, top: 0, zIndex: 50,
backdropFilter: “blur(12px)”
}}>
<div style={{ display: “flex”, alignItems: “center”, gap: 12 }}>
<div style={{
width: 40, height: 40, borderRadius: 10,
background: “linear-gradient(135deg, var(–accent), var(–accent-2))”,
display: “flex”, alignItems: “center”, justifyContent: “center”,
fontSize: 22
}}>🌳</div>
<div>
<div style={{ fontWeight: 800, fontSize: 18, fontFamily: “var(–font-arabic)”, letterSpacing: -0.5 }}>
شجرة الأنساب
</div>
<div style={{ fontSize: 11, color: “var(–text-muted)” }}>نظام إدارة الأنساب العربية</div>
</div>
</div>

```
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      {/* View Modes */}
      {[
        { id: "tree", label: "🌿 شجرة" },
        { id: "chart", label: "📊 بياني" },
        { id: "radial", label: "🌀 دائري" },
      ].map(v => (
        <button key={v.id} onClick={() => setViewMode(v.id)} style={{
          padding: "7px 14px", borderRadius: 8,
          background: viewMode === v.id ? "var(--accent)" : "var(--input-bg)",
          color: viewMode === v.id ? "#fff" : "var(--text)",
          border: "1px solid var(--border)", cursor: "pointer", fontSize: 13,
          fontFamily: "var(--font-arabic)", fontWeight: viewMode === v.id ? 700 : 400,
          transition: "all 0.2s"
        }}>
          {v.label}
        </button>
      ))}

      <div style={{ width: 1, height: 28, background: "var(--border)" }} />

      {/* Actions */}
      <button onClick={() => handleAdd(tree.id)} style={{
        padding: "7px 14px", borderRadius: 8,
        background: "var(--accent-2)", color: "#fff",
        border: "none", cursor: "pointer", fontSize: 13,
        fontFamily: "var(--font-arabic)", fontWeight: 700
      }}>+ إضافة</button>

      <button onClick={() => exportJSON(tree)} style={{
        padding: "7px 14px", borderRadius: 8,
        background: "var(--input-bg)", color: "var(--text)",
        border: "1px solid var(--border)", cursor: "pointer", fontSize: 13,
        fontFamily: "var(--font-arabic)"
      }}>📥 تصدير</button>

      <label style={{
        padding: "7px 14px", borderRadius: 8,
        background: "var(--input-bg)", color: "var(--text)",
        border: "1px solid var(--border)", cursor: "pointer", fontSize: 13,
        fontFamily: "var(--font-arabic)"
      }}>
        📂 استيراد
        <input type="file" accept=".json" onChange={handleImport} style={{ display: "none" }} />
      </label>

      <button onClick={() => copyTextExport(tree)} style={{
        padding: "7px 14px", borderRadius: 8,
        background: "var(--input-bg)", color: "var(--text)",
        border: "1px solid var(--border)", cursor: "pointer", fontSize: 13,
        fontFamily: "var(--font-arabic)"
      }}>📋 نسخ</button>

      <button onClick={() => setDarkMode(!darkMode)} style={{
        padding: "7px 12px", borderRadius: 8,
        background: "var(--input-bg)", color: "var(--text)",
        border: "1px solid var(--border)", cursor: "pointer", fontSize: 16
      }}>
        {darkMode ? "☀️" : "🌙"}
      </button>
    </div>
  </div>

  {/* Main Layout */}
  <div style={{
    display: "flex", gap: 0,
    height: "calc(100vh - 73px)",
    overflow: "hidden"
  }}>
    {/* Sidebar */}
    <div style={{
      width: 320, flexShrink: 0,
      borderLeft: "1px solid var(--border)",
      display: "flex", flexDirection: "column",
      background: "var(--card-bg)",
      overflow: "hidden"
    }}>
      <div style={{ padding: 16, borderBottom: "1px solid var(--border)" }}>
        <SearchBar tree={tree} onSelect={handleSelect} />
        <StatsBar tree={tree} />
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        {showEdit && selectedNode ? (
          <EditPanel
            node={selectedNode}
            tree={tree}
            onUpdate={handleUpdate}
            onAdd={handleAdd}
            onDelete={handleDelete}
            onClose={() => setShowEdit(false)}
          />
        ) : (
          <div style={{
            textAlign: "center", padding: "40px 20px",
            color: "var(--text-muted)", fontFamily: "var(--font-arabic)"
          }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>👆</div>
            <div style={{ fontSize: 14 }}>اختر اسمًا من الشجرة لتحريره أو إضافة فروع</div>
          </div>
        )}
      </div>

      {/* Legend */}
      <div style={{
        padding: 14, borderTop: "1px solid var(--border)",
        display: "flex", gap: 16, flexWrap: "wrap"
      }}>
        {[
          { color: "var(--accent)", border: "solid", label: "له فروع" },
          { color: "var(--leaf-bg)", border: "dashed", label: "طرف شجرة" },
        ].map(l => (
          <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{
              width: 16, height: 16, borderRadius: 4,
              background: l.color,
              border: `2px ${l.border} var(--accent)`
            }} />
            <span style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "var(--font-arabic)" }}>
              {l.label}
            </span>
          </div>
        ))}
      </div>
    </div>

    {/* Main Canvas */}
    <div style={{
      flex: 1, overflow: "auto", padding: 24,
      background: "var(--bg)",
      position: "relative"
    }}>
      {viewMode === "tree" ? (
        <div style={{ minWidth: 400 }}>
          <TreeNode node={tree} onSelect={handleSelect} selectedId={selectedId} />
        </div>
      ) : (
        <ChartView
          tree={tree}
          onSelect={handleSelect}
          selectedId={selectedId}
          viewMode={viewMode}
        />
      )}
    </div>
  </div>

  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@400;700&display=swap');
    :root { --font-arabic: 'Noto Naskh Arabic', 'Segoe UI', sans-serif; }
    * { box-sizing: border-box; }
    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: var(--bg); }
    ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }
    input, textarea, button { font-family: var(--font-arabic); }
  `}</style>
</div>
```

);
}