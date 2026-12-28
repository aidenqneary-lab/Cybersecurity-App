/** Which modules students can open, for the whole class or for one student. */
import { useLocation } from "wouter";
import { useGame } from "@/contexts/GameContext";
import { byName, classroomOf, studentName, type ModuleMode } from "@/lib/classroom";
import { DIFFICULTY, WORLDS } from "@/lib/gameData";
import type { KidProfile } from "@/lib/storage";
import { Card, LinkButton, PageHead, Segmented } from "./bits";

const MODES: { value: ModuleMode; label: string }[] = [
  { value: "auto", label: "Automatic" },
  { value: "open", label: "Open" },
  { value: "closed", label: "Closed" },
];
const labelOf = (m: ModuleMode) => MODES.find((x) => x.value === m)!.label;

export function Modules({ kid }: { kid?: KidProfile }) {
  const [, navigate] = useLocation();
  const { family, updateClassroom, updateStudent } = useGame();
  const c = classroomOf(family);
  const kids = [...(family?.kids ?? [])].sort(byName);

  const setMode = (worldId: string, mode: ModuleMode | "class") => {
    if (kid) {
      const { [worldId]: _old, ...rest } = kid.modules ?? {};
      updateStudent(kid.id, { modules: mode === "class" ? rest : { ...rest, [worldId]: mode } });
    } else if (mode !== "class") updateClassroom((room) => ({ ...room, modules: { ...room.modules, [worldId]: mode } }));
  };
  const setAll = (mode: ModuleMode) =>
    updateClassroom((room) => ({ ...room, modules: Object.fromEntries(WORLDS.map((w) => [w.id, mode])) }));

  return (
    <>
      <PageHead title="Module access" sub="Decide what students can open. Lessons you set as tasks always open, even in a closed module." />
      <Card>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <label className="block text-[14px] font-extrabold text-[#15294d]">
            Set rules for
            <select
              value={kid?.id ?? ""}
              onChange={(e) => navigate(e.target.value ? `/teacher/modules/${e.target.value}` : "/teacher/modules")}
              className="mt-1.5 block w-64 max-w-full rounded-xl border-2 border-[#dce7ea] bg-[#f4fafb] px-3 py-2.5 text-[15px] font-bold"
            >
              <option value="">The whole class</option>
              {kids.map((k) => (
                <option key={k.id} value={k.id}>{studentName(k)}</option>
              ))}
            </select>
          </label>
          {kid ? (
            <LinkButton onClick={() => updateStudent(kid.id, { modules: {} })}>Use the class rules for everything</LinkButton>
          ) : (
            <div className="flex flex-wrap gap-x-5 gap-y-1">
              <LinkButton onClick={() => setAll("auto")}>All automatic</LinkButton>
              <LinkButton onClick={() => setAll("open")}>Open all</LinkButton>
              <LinkButton onClick={() => setAll("closed")}>Close all</LinkButton>
            </div>
          )}
        </div>
        <dl className="mt-4 grid gap-x-6 gap-y-1 text-[13px] font-bold text-[#5b6b85] md:grid-cols-3">
          <div><dt className="inline font-extrabold text-[#15294d]">Automatic: </dt><dd className="inline">unlocks when the student beats the boss before it.</dd></div>
          <div><dt className="inline font-extrabold text-[#15294d]">Open: </dt><dd className="inline">can be started now. Its lessons still go in order.</dd></div>
          <div><dt className="inline font-extrabold text-[#15294d]">Closed: </dt><dd className="inline">can't be opened. An automatic module after it stays locked too.</dd></div>
        </dl>
      </Card>

      <Card>
        <ul className="divide-y-2 divide-[#eef3f5] -my-3">
          {WORLDS.map((w) => {
            const classMode = c.modules[w.id] ?? "auto";
            const own = kids.filter((k) => k.modules?.[w.id]);
            return (
              <li key={w.id} className="py-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <span className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl" aria-hidden>{w.icon}</span>
                  <span className="min-w-0">
                    <span className="block font-extrabold text-[15px] text-[#15294d]">{w.name}</span>
                    <span className="block text-[13px] font-bold text-[#5b6b85]">
                      {DIFFICULTY[w.difficulty].label}, ages {w.ages}
                      {!kid && own.length > 0 && ` · different for ${own.length <= 2 ? own.map(studentName).join(" and ") : `${own.length} students`}`}
                    </span>
                  </span>
                </span>
                {kid ? (
                  <Segmented
                    label={`${w.name} for ${studentName(kid)}`}
                    value={kid.modules?.[w.id] ?? "class"}
                    onChange={(m) => setMode(w.id, m)}
                    options={[{ value: "class" as const, label: `Same as class (${labelOf(classMode)})` }, ...MODES]}
                  />
                ) : (
                  <Segmented label={w.name} value={classMode} onChange={(m) => setMode(w.id, m)} options={MODES} />
                )}
              </li>
            );
          })}
        </ul>
      </Card>

      {!kid && (
        <Card>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={c.allowSkip}
              onChange={(e) => {
                const allowSkip = e.target.checked;
                updateClassroom((room) => ({ ...room, allowSkip }));
              }}
              className="mt-0.5 w-5 h-5 accent-[#0e8a98] shrink-0"
            />
            <span>
              <span className="block font-extrabold text-[15px] text-[#15294d]">Let students test out</span>
              <span className="block text-[13px] font-bold text-[#5b6b85]">
                A 10-question test that marks a module, and every one before it, as done. A test-out doesn't finish a task.
              </span>
            </span>
          </label>
        </Card>
      )}
    </>
  );
}
