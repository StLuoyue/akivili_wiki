import "./Topbar.css";

function TopbarIcon({ icon }) {
  switch (icon) {
    case "event":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 3a1 1 0 0 1 1 1v1h8V4a1 1 0 1 1 2 0v1h1a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h1V4a1 1 0 0 1 1-1Zm12 8H5v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7ZM6 7a1 1 0 0 0-1 1v1h14V8a1 1 0 0 0-1-1H6Zm2.5 6h3a1 1 0 1 1 0 2h-3a1 1 0 1 1 0-2Z" />
        </svg>
      );
    default:
      return null;
  }
}

function Topbar({ modules, activeModuleId, onModuleChange }) {
  const activeModule =
    modules.find((module) => module.id === activeModuleId) ?? modules[0];

  return (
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
              onClick={() => onModuleChange(module.id)}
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
  );
}

export default Topbar;
