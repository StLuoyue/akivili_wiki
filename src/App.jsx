import { useState } from "react";
import Sidebar from "./Sidebar";
import "./App.css";

const modules = [
  {
    id: "overview",
    label: "总览",
    icon: "overview",
    items: [
      { id: 1, name: "总览概况" },
      { id: 2, name: "实时数据" },
      { id: 3, name: "最新动态" },
    ],
  },
  {
    id: "analytics",
    label: "分析",
    icon: "analytics",
    items: [
      { id: 4, name: "趋势分析" },
      { id: 5, name: "数据报表" },
      { id: 6, name: "对比视图" },
    ],
  },
  {
    id: "project",
    label: "项目",
    icon: "project",
    items: [
      { id: 7, name: "项目列表" },
      { id: 8, name: "任务看板" },
      { id: 9, name: "成员管理" },
    ],
  },
  {
    id: "settings",
    label: "设置",
    icon: "settings",
    items: [
      { id: 10, name: "基础配置" },
      { id: 11, name: "权限管理" },
      { id: 12, name: "消息通知" },
    ],
  },
];

function TopbarIcon({ icon }) {
  switch (icon) {
    case "overview":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 4h7v7H4V4Zm9 0h7v5h-7V4ZM4 13h5v7H4v-7Zm7 0h9v7h-9v-7Z" />
        </svg>
      );
    case "analytics":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 19V9h3v10H5Zm5 0V5h3v14h-3Zm5 0v-7h3v7h-3Zm4 2H4a1 1 0 0 1-1-1V4h2v15h14v2Z" />
        </svg>
      );
    case "project":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 4h10l3 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8l3-4Zm1.04 2L6.5 8h11l-1.54-2H8.04ZM7 11h4v2H7v-2Zm0 4h7v2H7v-2Zm6-4h4v2h-4v-2Z" />
        </svg>
      );
    case "settings":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m12 2 1.2 2.54 2.8.4.74 2.72 2.52 1.22-.44 2.78L21 14l-1.98 1.34.44 2.78-2.52 1.22-.74 2.72-2.8.4L12 22l-1.2-2.54-2.8-.4-.74-2.72-2.52-1.22.44-2.78L3 14l1.98-1.34-.44-2.78 2.52-1.22.74-2.72 2.8-.4L12 2Zm0 6.5A3.5 3.5 0 1 0 12 15.5a3.5 3.5 0 0 0 0-7Z" />
        </svg>
      );
    default:
      return null;
  }
}

function App() {
  const [activeModuleId, setActiveModuleId] = useState(modules[0].id);
  const activeModule =
    modules.find((module) => module.id === activeModuleId) ?? modules[0];

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-brand">
          <span className="topbar-title">Topbar</span>
          <span className="topbar-subtitle">Centered icon navigation</span>
        </div>

        <nav className="topbar-nav" aria-label="模块导航">
          {modules.map((module) => {
            const isActive = module.id === activeModule.id;

            return (
              <button
                key={module.id}
                type="button"
                className={`topbar-nav-item ${isActive ? "is-active" : ""}`}
                onClick={() => setActiveModuleId(module.id)}
                aria-pressed={isActive}
              >
                <span className="topbar-nav-icon">
                  <TopbarIcon icon={module.icon} />
                </span>
                <span className="topbar-nav-label">{module.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="topbar-status">
          <span className="topbar-status-label">当前模块</span>
          <strong>{activeModule.label}</strong>
        </div>
      </header>

      <main className="app-content">
        <Sidebar items={activeModule.items} />
      </main>
    </div>
  );
}

export default App;
