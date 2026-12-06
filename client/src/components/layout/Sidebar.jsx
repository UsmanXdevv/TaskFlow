import { NavLink } from "react-router";
import {
  LayoutDashboard,
  CheckSquare,
  KanbanSquare,
  FolderKanban,
  ChartNoAxesCombined,
  Settings,
  X,
  Zap,
} from "lucide-react";

const navigation = [
  {
    title: "WORKSPACE",
    items: [
      {
        label: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
      },
      {
        label: "My Tasks",
        path: "/tasks",
        icon: CheckSquare,
      },
      {
        label: "Kanban Board",
        path: "/kanban",
        icon: KanbanSquare,
      },
      {
        label: "Projects",
        path: "/projects",
        icon: FolderKanban,
      },
    ],
  },
  {
    title: "INSIGHTS",
    items: [
      {
        label: "Analytics",
        path: "/analytics",
        icon: ChartNoAxesCombined,
      },
      {
        label: "Settings",
        path: "/settings",
        icon: Settings,
      },
    ],
  },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-[#203232]/30 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-64 flex-col
          border-r border-[#c8cccc]
          bg-white
          transition-transform duration-300
          lg:translate-x-0
          ${open ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="flex h-20 items-center justify-between border-b border-[#c8cccc] px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#203232] shadow-sm">
              <Zap size={22} className="text-white" />
            </div>

            <span className="text-xl font-bold tracking-tight text-[#203232]">
              TaskFlow
            </span>
          </div>

          <button
            onClick={onClose}
            className="text-[#586666] transition hover:text-[#203232] lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        <div className="mx-5 my-5 rounded-xl border border-[#c8cccc] bg-[#f5f7f7] p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#909999]">
            Workspace
          </p>
          <p className="mt-1 font-medium text-[#203232]">
            My Workspace
          </p>
        </div>

        <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-2">
          {navigation.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-[#909999]">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `
                          flex items-center gap-3
                          rounded-xl px-3 py-3
                          text-sm font-medium
                          transition-all duration-200
                          ${
                            isActive
                              ? "bg-[#203232] text-white shadow-sm"
                              : "text-[#586666] hover:bg-[#f5f7f7] hover:text-[#203232]"
                          }
                        `
                      }
                    >
                      <Icon size={19} />
                      {item.label}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="m-4 rounded-2xl border border-[#c8cccc] bg-[#f5f7f7] p-4">
          <div className="mb-2 flex items-center gap-2 text-[#203232]">
            <Zap size={17} />
            <span className="text-sm font-semibold">
              Stay productive
            </span>
          </div>

          <p className="text-xs leading-5 text-[#586666]">
            Organize your work and achieve your goals with TaskFlow.
          </p>
        </div>
      </aside>
    </>
  );
}