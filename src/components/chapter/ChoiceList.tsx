import { isMulti, type Question } from "../../data/quiz.ts";
import { OPTION_BASE, OPTION_TONE } from "./options.ts";

/**
 * The options of a bank question, for single choice and "choose N".
 * `selected` = what the user picked so far; `revealed` = show right / wrong.
 * Without `revealed`, picked options get the neutral copper mark (exam, or a
 * "choose N" question before Check).
 */
export function ChoiceList({
  q,
  selected,
  revealed,
  onToggle,
}: {
  q: Question;
  selected: readonly number[];
  revealed: boolean;
  onToggle: (i: number) => void;
}) {
  const multi = isMulti(q);
  return (
    <>
      {multi && (
        <p className="caps mb-2 text-gold-soft">
          Choose {q.answer.length} · {selected.length} / {q.answer.length} picked
        </p>
      )}
      <div className="flex flex-col gap-2">
        {q.options.map((opt, i) => {
          const isPicked = selected.includes(i);
          const tone = revealed
            ? q.answer.includes(i)
              ? OPTION_TONE.correct
              : isPicked
                ? OPTION_TONE.wrong
                : OPTION_TONE.dim
            : isPicked
              ? "border-copper bg-copper/10 text-ink"
              : OPTION_TONE.idle;
          return (
            <button
              key={i}
              disabled={revealed}
              onClick={() => onToggle(i)}
              aria-pressed={multi ? isPicked : undefined}
              className={`${OPTION_BASE} ${tone} ${multi ? "flex items-start gap-3" : ""}`}
            >
              {multi && (
                <span
                  aria-hidden
                  className={`mt-[3px] inline-block h-[14px] w-[14px] shrink-0 border ${
                    isPicked ? "border-copper bg-copper" : "border-ink-faint"
                  }`}
                />
              )}
              <span>{opt}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

/**
 * Next selection after a click. Single choice: the clicked option.
 * "Choose N": toggle; when N are already picked, a new click is ignored.
 */
export function toggleChoice(q: Question, selected: readonly number[], i: number): number[] {
  if (!isMulti(q)) return [i];
  if (selected.includes(i)) return selected.filter((x) => x !== i);
  if (selected.length >= q.answer.length) return [...selected];
  return [...selected, i];
}
