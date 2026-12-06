
import { Link } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import {
  Zap,
  ArrowUpRight,
  LayoutDashboard,
  ListTodo,
  FolderKanban,
  ChartNoAxesCombined,
  Check,
  ShieldCheck,
  Circle,
  CalendarDays,
} from "lucide-react";

const features = [
  { icon: ListTodo, title: "Manage tasks", description: "Turn ideas into action." },
  { icon: FolderKanban, title: "Track projects", description: "Keep every deadline in sight." },
  { icon: ChartNoAxesCombined, title: "Measure progress", description: "Build better work habits." },
];

const previewTasks = [
  { title: "Plan weekly priorities", project: "Workspace", done: true },
  { title: "Review project milestones", project: "Product design", done: true },
  { title: "Complete dashboard design", project: "Development", done: false },
  { title: "Prepare project delivery", project: "Planning", done: false },
];

export default function AuthLayout({ children, mode = "login" }) {
  const reduceMotion = useReducedMotion();
  const isRegister = mode === "register";

  return (
    <main className="min-h-dvh bg-[#f5f7f7] lg:grid lg:grid-cols-[1.05fr_1fr] lg:items-start">
      {/* Product showcase */}
      <section className="relative overflow-hidden bg-[#203232] px-5 py-5 text-white sm:px-8 lg:flex lg:min-h-dvh lg:flex-col lg:justify-between lg:px-8 lg:py-6 xl:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-[#a5d6b7]/20 blur-[120px]" />

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/login" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#cce8d7] text-[#203232]">
              <Zap size={23} fill="currentColor" />
            </span>

            <div>
              <span className="block text-xl font-bold tracking-tight">
                TaskFlow
              </span>
              <span className="text-[10px] tracking-[0.2em] text-white/50">
                YOUR PRODUCTIVITY SPACE
              </span>
            </div>
          </Link>

          <span className="hidden rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/70 sm:block">
            Personal workspace
          </span>
        </div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 my-5 lg:my-5"
        >
          <div className="mb-3 hidden lg:inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-[#cce8d7]">
            <span className="h-2 w-2 rounded-full bg-[#a5d6b7]" />
            Everything you need to stay organized
          </div>

          <h1 className="max-w-xl text-2xl font-semibold leading-[1.12] tracking-[-0.04em] sm:text-3xl lg:text-4xl">
            {isRegister ? "Turn your plans" : "Organize your work."}
            <span className="mt-1 block text-[#a5d6b7]">
              {isRegister ? "into progress." : "Achieve more."}
            </span>
          </h1>

          <p className="mt-3 max-w-lg text-xs leading-relaxed text-white/75 lg:text-sm">
            One workspace to manage your tasks, organize projects,
            track deadlines and understand your productivity.
            Less clutter. More focus.
          </p>

          {/* Illustrative product preview */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: reduceMotion ? 0 : 0.15 }}
            className="relative mt-5 hidden max-w-xl rounded-[24px] lg:block [@media(max-height:800px)]:hidden border border-white/15 bg-white/5 p-2 shadow-2xl lg:block"
          >
            <div className="overflow-hidden rounded-[18px] bg-[#f5f7f7] text-[#203232]">
              <div className="flex items-center justify-between border-b border-[#e1e6e3] bg-white px-5 py-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <LayoutDashboard size={15} />
                  Workspace overview
                </div>

                <div className="flex items-center gap-1.5">
                  {["#c8cccc", "#a5d6b7", "#586666"].map((color) => (
                    <span
                      key={color}
                      style={{ backgroundColor: color }}
                      className="h-2 w-2 rounded-full"
                    />
                  ))}
                </div>
              </div>

              <div className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-[#586666]">
                      Your workspace
                    </p>
                    <h2 className="mt-1 text-xl font-bold">
                      Make today count.
                    </h2>
                  </div>

                  <span className="rounded-xl bg-[#e4eee8] p-3">
                    <CalendarDays size={19} />
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    { label: "Total tasks", value: "24" },
                    { label: "Completed", value: "18" },
                    { label: "Projects", value: "04" },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-[#e1e6e3] bg-white p-3"
                    >
                      <p className="text-[10px] text-[#586666]">
                        {stat.label}
                      </p>
                      <p className="mt-2 text-2xl font-bold">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-2 rounded-xl border border-[#e1e6e3] bg-white p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">Weekly progress</span>
                    <span className="font-bold text-[#427957]">75%</span>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#edf0ee]">
                    <motion.div
                      initial={{ width: reduceMotion ? "75%" : 0 }}
                      animate={{ width: "75%" }}
                      transition={{ duration: reduceMotion ? 0 : 1 }}
                      className="h-full rounded-full bg-[#659b79]"
                    />
                  </div>
                </div>

                <div className="mt-2 rounded-xl border border-[#e1e6e3] bg-white p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-xs font-bold">Today's tasks</h3>
                    <ArrowUpRight size={15} className="text-[#586666]" />
                  </div>

                  <div className="divide-y divide-[#edf0ee]">
                    {previewTasks.slice(0, 2).map((task) => (
                      <div
                        key={task.title}
                        className="flex items-center gap-3 py-1.5"
                      >
                        {task.done ? (
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#dceee2] text-[#427957]">
                            <Check size={12} strokeWidth={3} />
                          </span>
                        ) : (
                          <Circle
                            size={20}
                            className="shrink-0 text-[#c8cccc]"
                          />
                        )}

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11px] font-semibold">
                            {task.title}
                          </p>
                          <p className="text-[10px] text-[#586666]">
                            {task.project}
                          </p>
                        </div>

                        <span className={`rounded-md px-2 py-1 text-[9px] font-medium ${
                          task.done
                            ? "bg-[#e5f2e9] text-[#427957]"
                            : "bg-[#f5f0e3] text-[#8a6c2c]"
                        }`}>
                          {task.done ? "Done" : "Pending"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="mt-3 text-center text-[10px] text-[#586666]">
                  Illustrative workspace preview
                </p>
              </div>
            </div>
          </motion.div>

          <div className="mt-5 hidden gap-3 lg:grid lg:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex items-start gap-3 sm:block">
                <div className="mb-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#a5d6b7]">
                  <Icon size={18} />
                </div>
                <div>
                  <p className="text-xs font-semibold">{title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-white/55">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="relative z-10 hidden items-center justify-between border-t border-white/10 pt-5 text-xs text-white/50 lg:flex">
          <span>TaskFlow — Work smarter, every day.</span>
          <ShieldCheck size={18} />
        </div>
      </section>

      {/* Authentication section */}
      <section className="relative flex min-w-0 flex-col justify-center px-5 py-7 sm:px-10 lg:sticky lg:top-0 lg:min-h-dvh lg:px-12 lg:py-8">
        <div className="mx-auto mb-5 flex w-full max-w-md items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#586666]">
            Your workspace awaits
          </span>

          <Link
            to={isRegister ? "/login" : "/register"}
            className="rounded-full border border-[#c8cccc] bg-white px-4 py-2 text-xs font-semibold text-[#203232] transition hover:bg-[#e4eee8]"
          >
            {isRegister ? "Sign in" : "Get started"}
          </Link>
        </div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mx-auto w-full max-w-md"
        >
          {children}
        </motion.div>

        <footer className="mx-auto mt-6 flex w-full max-w-md items-center justify-between border-t border-[#c8cccc] pt-5 text-[11px] text-[#586666]">
          <span>© {new Date().getFullYear()} TaskFlow</span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={14} />
            Protected workspace
          </span>
        </footer>
      </section>
    </main>
  );
}
