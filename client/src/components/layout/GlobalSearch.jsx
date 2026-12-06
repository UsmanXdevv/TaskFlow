
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  X,
  ListTodo,
  FolderKanban,
  ArrowUpRight,
  LoaderCircle,
  Command,
} from "lucide-react";

import { useGetTasksQuery } from "../../features/tasks/taskApi";
import { useGetProjectsQuery } from "../../features/projects/projectApi";

export default function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  const { data: tasksResponse, isLoading: tasksLoading } =
    useGetTasksQuery();

  const { data: projectsResponse, isLoading: projectsLoading } =
    useGetProjectsQuery();

  const tasks = useMemo(() => Array.isArray(tasksResponse?.data) ? tasksResponse.data : [], [tasksResponse]);

  const projects = useMemo(() => Array.isArray(projectsResponse?.data) ? projectsResponse.data : [], [projectsResponse]);

  const normalizedQuery = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!normalizedQuery) {
      return { tasks: [], projects: [] };
    }

    return {
      tasks: tasks
        .filter((task) =>
          [
            task.title,
            task.description,
            task.status,
            task.priority,
          ]
            .filter(Boolean)
            .some((value) =>
              String(value).toLowerCase().includes(normalizedQuery)
            )
        )
        .slice(0, 5),

      projects: projects
        .filter((project) =>
          [
            project.name,
            project.description,
            project.status,
          ]
            .filter(Boolean)
            .some((value) =>
              String(value).toLowerCase().includes(normalizedQuery)
            )
        )
        .slice(0, 5),
    };
  }, [normalizedQuery, tasks, projects]);

  const totalResults =
    results.tasks.length + results.projects.length;

  const isLoading = tasksLoading || projectsLoading;

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleResultClick = () => {
    setIsOpen(false);
    setQuery("");
  };

  const clearSearch = () => {
    setQuery("");
    setIsOpen(true);
  };

  return (
    <div
      ref={wrapperRef}
      className="relative ml-1 hidden w-52 md:block lg:ml-8 lg:w-80"
    >
      <div
        className={`relative flex items-center rounded-xl border bg-[#f5f7f7] transition-all duration-200 ${
          isOpen
            ? "border-[#203232] bg-white shadow-sm"
            : "border-[#c8cccc] hover:border-[#909999]"
        }`}
      >
        <Search
          size={17}
          className="absolute left-3 text-[#909999]"
        />

        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search tasks & projects..."
          aria-label="Search tasks and projects"
          aria-expanded={isOpen}
          className="w-full rounded-xl bg-transparent py-2.5 pl-10 pr-10 text-sm text-[#203232] outline-none placeholder:text-[#909999]"
        />

        {query ? (
          <button
            type="button"
            onClick={clearSearch}
            aria-label="Clear search"
            className="absolute right-3 rounded-md p-1 text-[#909999] transition hover:bg-[#e8eded] hover:text-[#203232]"
          >
            <X size={15} />
          </button>
        ) : (
          <Command
            size={15}
            className="absolute right-3 text-[#aab2b2]"
          />
        )}
      </div>

      <AnimatePresence>
        {isOpen && query.trim() && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute left-0 right-0 top-full z-[60] mt-3 max-h-[min(70vh, thirtyrem)] overflow-y-auto rounded-2xl border border-[#c8cccc] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#edf0f0] px-4 py-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#586666]">
                  Search results
                </p>
                <p className="mt-0.5 text-[11px] text-[#909999]">
                  Tasks and projects
                </p>
              </div>

              {!isLoading && (
                <span className="rounded-full bg-[#f0f3f2] px-2.5 py-1 text-xs font-semibold text-[#586666]">
                  {totalResults} found
                </span>
              )}
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-[#909999]">
                <LoaderCircle size={18} className="animate-spin" />
                Searching your workspace...
              </div>
            ) : totalResults === 0 ? (
              <div className="px-5 py-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f5f7f7] text-[#909999]">
                  <Search size={22} />
                </div>
                <p className="mt-3 text-sm font-semibold text-[#203232]">
                  No results found
                </p>
                <p className="mt-1 text-xs text-[#909999]">
                  Try another task or project name.
                </p>
              </div>
            ) : (
              <div className="p-2">
                {results.tasks.length > 0 && (
                  <section>
                    <div className="flex items-center gap-2 px-3 py-2">
                      <ListTodo size={14} className="text-[#586666]" />
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#909999]">
                        Tasks
                      </h3>
                    </div>

                    {results.tasks.map((task) => (
                      <Link
                        key={task._id}
                        to={`/tasks/${task._id}`}
                        onClick={handleResultClick}
                        className="group flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-[#f5f7f7]"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eaf0ed] text-[#3F4F44]">
                          <ListTodo size={17} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#203232]">
                            {task.title}
                          </p>
                          <p className="mt-0.5 truncate text-xs capitalize text-[#909999]">
                            {task.status || "Task"} · {task.priority || "Normal"} priority
                          </p>
                        </div>

                        <ArrowUpRight
                          size={16}
                          className="shrink-0 text-[#aab2b2] transition group-hover:text-[#203232]"
                        />
                      </Link>
                    ))}
                  </section>
                )}

                {results.projects.length > 0 && (
                  <section className="mt-2">
                    <div className="flex items-center gap-2 border-t border-[#edf0f0] px-3 py-3">
                      <FolderKanban size={14} className="text-[#586666]" />
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#909999]">
                        Projects
                      </h3>
                    </div>

                    {results.projects.map((project) => (
                      <Link
                        key={project._id}
                        to={`/projects/${project._id}`}
                        onClick={handleResultClick}
                        className="group flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-[#f5f7f7]"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f2eee9] text-[#A27B5C]">
                          <FolderKanban size={17} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#203232]">
                            {project.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs capitalize text-[#909999]">
                            {project.status || "Project"}
                          </p>
                        </div>

                        <ArrowUpRight
                          size={16}
                          className="shrink-0 text-[#aab2b2] transition group-hover:text-[#203232]"
                        />
                      </Link>
                    ))}
                  </section>
                )}
              </div>
            )}

            <div className="border-t border-[#edf0f0] bg-[#fafbfb] px-4 py-2.5">
              <p className="text-center text-[10px] text-[#909999]">
                Search across your TaskFlow workspace
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

