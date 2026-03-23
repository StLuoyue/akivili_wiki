import { useState } from "react";
import "./App.css";

const modules = [
  {
    id: "dashboard",
    label: "总览",
    icon: "dashboard",
    eyebrow: "模块 01",
    title: "项目总览中心",
    description: "集中查看系统状态、任务进度与本周重点，让常用信息先到达顶层。",
    stats: [
      { label: "在线服务", value: "12" },
      { label: "待处理任务", value: "05" },
      { label: "异常提醒", value: "01" },
    ],
    quickActions: ["查看实时状态", "追踪最新更新", "进入日报详情"],
    items: [
      {
        id: "dashboard-live",
        name: "运行概览",
        summary: "展示核心运行指标和当天的服务波动情况。",
        detail:
          "适合作为默认首页，帮助用户第一时间看到整体运行是否稳定。",
      },
      {
        id: "dashboard-progress",
        name: "进度追踪",
        summary: "快速浏览当前任务完成度和优先级排序。",
        detail: "结合里程碑和负责人信息，可以作为项目推进的主入口。",
      },
      {
        id: "dashboard-report",
        name: "日报摘要",
        summary: "聚合本日更新、异常和待确认信息。",
        detail: "适合给管理者查看每日变化，也方便后续接入接口数据。",
      },
    ],
  },
  {
    id: "analytics",
    label: "分析",
    icon: "analytics",
    eyebrow: "模块 02",
    title: "数据分析模块",
    description: "把核心图表和趋势入口集中在一起，便于从顶栏一键切换到分析视角。",
    stats: [
      { label: "趋势图表", value: "08" },
      { label: "关键指标", value: "16" },
      { label: "分析模板", value: "04" },
    ],
    quickActions: ["查看趋势图", "对比时间区间", "导出分析结果"],
    items: [
      {
        id: "analytics-trend",
        name: "趋势分析",
        summary: "对比近期数据波动，发现增长和回落节点。",
        detail: "适合承接折线图、面积图等趋势型图表内容。",
      },
      {
        id: "analytics-compare",
        name: "维度对比",
        summary: "按地区、产品或时间段进行横向比较。",
        detail: "后续可以扩展筛选器，让用户快速定位差异来源。",
      },
      {
        id: "analytics-export",
        name: "结果导出",
        summary: "整理当前分析结果，方便发送或归档。",
        detail: "可以作为后续增加下载、分享、打印能力的入口。",
      },
    ],
  },
  {
    id: "projects",
    label: "项目",
    icon: "projects",
    eyebrow: "模块 03",
    title: "项目协作模块",
    description: "将任务、成员与交付节点归拢到一个工作区，方便团队跨模块切换。",
    stats: [
      { label: "活跃项目", value: "06" },
      { label: "协作成员", value: "24" },
      { label: "本周节点", value: "09" },
    ],
    quickActions: ["查看任务看板", "打开成员列表", "检查交付状态"],
    items: [
      {
        id: "projects-board",
        name: "任务看板",
        summary: "按阶段展示任务流转情况和阻塞项。",
        detail: "适合作为项目模块的默认视图，便于快速了解推进节奏。",
      },
      {
        id: "projects-team",
        name: "成员协作",
        summary: "汇总负责人、参与人和沟通状态。",
        detail: "后续可以扩展头像、在线状态和消息入口。",
      },
      {
        id: "projects-delivery",
        name: "交付节点",
        summary: "聚焦即将到期和刚完成的关键里程碑。",
        detail: "适合接入时间轴和提醒机制，减少遗漏风险。",
      },
    ],
  },
  {
    id: "settings",
    label: "设置",
    icon: "settings",
    eyebrow: "模块 04",
    title: "系统设置模块",
    description: "统一收纳权限、通知和偏好配置，让顶栏跳转也覆盖到管理场景。",
    stats: [
      { label: "权限组", value: "07" },
      { label: "通知规则", value: "12" },
      { label: "主题方案", value: "03" },
    ],
    quickActions: ["管理权限", "配置通知", "调整界面偏好"],
    items: [
      {
        id: "settings-access",
        name: "权限管理",
        summary: "控制不同角色可访问的模块和操作范围。",
        detail: "后续可接入角色列表、授权弹窗与审批流程。",
      },
      {
        id: "settings-notice",
        name: "通知中心",
        summary: "统一配置消息提醒、邮件和系统推送规则。",
        detail: "适合作为告警策略和通知订阅的聚合入口。",
      },
      {
        id: "settings-theme",
        name: "界面偏好",
        summary: "调整主题、布局和常用模块显示方式。",
        detail: "能帮助用户建立更稳定的个性化工作界面。",
      },
    ],
  },
];

function ModuleIcon({ icon }) {
  switch (icon) {
    case "dashboard":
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
    case "projects":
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
  const [currentItemId, setCurrentItemId] = useState(modules[0].items[0].id);

  const activeModule =
    modules.find((module) => module.id === activeModuleId) ?? modules[0];
  const currentItem =
    activeModule.items.find((item) => item.id === currentItemId) ??
    activeModule.items[0];

  const handleModuleChange = (moduleId) => {
    const nextModule = modules.find((module) => module.id === moduleId);

    if (!nextModule) {
      return;
    }

    setActiveModuleId(nextModule.id);
    setCurrentItemId(nextModule.items[0]?.id ?? "");
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-brand">
          <span className="brand-title">Akivili Console</span>
          <span className="brand-subtitle">Topbar module navigator</span>
        </div>

        <nav className="topbar-nav" aria-label="模块导航">
          {modules.map((module) => (
            <button
              key={module.id}
              type="button"
              className={`topbar-icon ${
                module.id === activeModule.id ? "is-active" : ""
              }`}
              onClick={() => handleModuleChange(module.id)}
              aria-pressed={module.id === activeModule.id}
            >
              <span className="topbar-icon-mark">
                <ModuleIcon icon={module.icon} />
              </span>
              <span className="topbar-icon-label">{module.label}</span>
            </button>
          ))}
        </nav>

        <div className="topbar-meta">
          <span className="meta-label">当前模块</span>
          <strong>{activeModule.label}</strong>
        </div>
      </header>

      <main className="workspace">
        <aside className="sidebar">
          <div className="sidebar-header">
            <span className="sidebar-kicker">{activeModule.eyebrow}</span>
            <h2>{activeModule.title}</h2>
            <p>{activeModule.description}</p>
          </div>

          <div className="sidebar-list">
            {activeModule.items.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`sidebar-item ${
                  item.id === currentItem.id ? "is-active" : ""
                }`}
                onClick={() => setCurrentItemId(item.id)}
              >
                <span className="sidebar-item-name">{item.name}</span>
                <span className="sidebar-item-summary">{item.summary}</span>
              </button>
            ))}
          </div>
        </aside>

        <section className="content-panel">
          <article className="hero-card">
            <span className="hero-kicker">{activeModule.eyebrow}</span>
            <h1>{currentItem.name}</h1>
            <p className="hero-summary">{currentItem.summary}</p>
            <p className="hero-detail">{currentItem.detail}</p>

            <div className="stat-grid">
              {activeModule.stats.map((stat) => (
                <div className="stat-card" key={stat.label}>
                  <span>{stat.label}</span>
                  <strong>{stat.value}</strong>
                </div>
              ))}
            </div>
          </article>

          <aside className="detail-card">
            <h2>模块动作</h2>
            <p>顶部图标负责切换模块，当前右侧内容会跟随同步更新。</p>

            <div className="action-list">
              {activeModule.quickActions.map((action) => (
                <div key={action} className="action-item">
                  {action}
                </div>
              ))}
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}

export default App;
