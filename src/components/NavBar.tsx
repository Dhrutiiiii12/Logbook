import { NavLink } from "react-router-dom";

const tabs = [
  { to: "/", label: "Page", icon: "▤" },
  { to: "/settings", label: "Settings", icon: "⚙" },
];

export function NavBar() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-ink/10 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-md">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.to === "/"}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs ${
                isActive ? "text-ink" : "text-ink/40"
              }`
            }
          >
            <span className="text-base leading-none">{tab.icon}</span>
            {tab.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
