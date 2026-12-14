"use client"
import { Quest, QUEST_STATUSES, QuestStatus } from "@/domain/quest/types";
import { QuestIcon } from "@/components/ui/QuestIcon";
import { DndContext, DragEndEvent, DragOverEvent, DragOverlay, DragStartEvent, KeyboardCode, KeyboardSensor, PointerSensor, pointerWithin, TouchSensor, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { paperTilt, paperVariant } from "./paper";
import { CSSProperties, ReactNode, useOptimistic, useState, useTransition, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { STATUS_LABELS } from "@/domain/workflow/transitions";
import { Actor } from "@/domain/guilds/type";
import { moveQuestAction } from "./actions";
import { canMoveQuest, previewMove } from "@/domain/workflow/guard";
import { QuestArt } from "@/components/ui/QuestArt";
import { useRouter } from "next/navigation";
import { boardUrl } from "./url";

const isStatus = (value: unknown): value is QuestStatus =>
  typeof value == "string" &&
  (QUEST_STATUSES as readonly string[]).includes(value);

type Notice = { type: "ok" | "error"; text: string } | null;

function ChipBody({ quest, mine }: { quest: Quest; mine: boolean }) {
  return (
    <>
      <span className="chip-icon">
        <QuestArt quest={quest} />
      </span>
      <h3 className="chip-title">{quest.title}</h3>
      <span className="rank-stamp" data-rank={quest.requiredRank} aria-label={`Required rank ${quest.requiredRank}`}>
        {quest.requiredRank}
      </span>
      <div className="chip-foot">
        <span>{quest.rewardGold} gold</span>
        <span aria-label={`${quest.memberIds.length} of ${quest.maxPartySize} party members`}>
          {quest.memberIds.length}/{quest.maxPartySize}
        </span>
        {mine && <span className="chip-mine">Joined</span>}
      </div>
    </>
  );
}


function DraggableChip({ quest, mine }: { quest: Quest; mine: boolean }) {
  const router = useRouter()

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: quest.id,
  });
  const dragKeyDown = listeners?.onKeyDown as ((event: ReactKeyboardEvent<HTMLElement>) => void) | undefined;
  const open =()=>router.push(boardUrl("kanban",quest.id),{scroll:false})
  return (
    <div
      ref={setNodeRef}
      className="paper-chip"
      data-variant={paperVariant(quest.id)}
      data-dragging={isDragging ? "" : undefined}
      style={{ "--tilt": `${paperTilt(quest.id)}deg` } as CSSProperties}
      {...listeners}
      {...attributes}
      onClick={open}
      onKeyDown={(event)=>{
        if(event.key==="Enter"){
          event.preventDefault()
          open()
        }else{
          dragKeyDown?.(event)
        }
      }}
    >
      <ChipBody quest={quest} mine={mine} />
    </div>
  );
}

function Column({
  status,
  count,
  mode,
  children,
}: {
  status: QuestStatus;
  count: number;
  mode?: "ok" | "no";
  children: ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section
      ref={setNodeRef}
      className="kb-col"
      data-mode={mode}
      data-over={isOver ? "" : undefined}
      aria-label={STATUS_LABELS[status]}
    >
      <h4>
        {STATUS_LABELS[status]}
        <b>{count}</b>
      </h4>
      <div className="kb-drop">
        {count === 0 ? (
          <p className="zone-empty">Drop quests here</p>
        ) : (
          children
        )}
      </div>
    </section>
  );
}

export function KanbanBoard({ quests, actor }: { quests: Quest[]; actor: Actor }) {
  const [optimisticQuests, applyMove] = useOptimistic(
    quests,
    (current: Quest[], move: { questId: string; to: QuestStatus }) =>
      current.map((q) =>
        q.id === move.questId ? previewMove(q, move.to, actor.id) : q,
      ),
  );
  const [, startTransition] = useTransition();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

    const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor, { keyboardCodes: { start: [KeyboardCode.Space], cancel: [KeyboardCode.Esc], end: [KeyboardCode.Space] } }),
  );

  const activeQuest = optimisticQuests.find((q) => q.id === activeId) ?? null;

   function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
    setNotice(null);
  }

  function handleDragOver(event: DragOverEvent) {
    const to = event.over?.id;
    if (!activeQuest || !isStatus(to) || to === activeQuest.status) {
      setHint(null);
      return;
    }
    const verdict = canMoveQuest(actor, activeQuest, to);
    setHint(verdict.ok ? null : verdict.message);
  }

  function handleDragEnd(event: DragEndEvent) {
    const quest = activeQuest;
    const to = event.over?.id;
    setActiveId(null);
    setHint(null);
    if (!quest || !isStatus(to) || to === quest.status) return;

    // Instant check in the browser. The server runs the same rules again before changing anything.
    const verdict = canMoveQuest(actor, quest, to);
    if (!verdict.ok) {
      setNotice({ type: "error", text: verdict.message });
      return;
    }

    startTransition(async () => {
      applyMove({ questId: quest.id, to });
      const result = await moveQuestAction(quest.id, to);
      setNotice(
        result.ok
          ? { type: "ok", text: `“${quest.title}” moved to ${STATUS_LABELS[to]}.` }
          : { type: "error", text: result.message },
      );
    });
  }

  const message = hint ?? notice?.text ?? "Drag a notice to another column to move the quest.";
  const messageType = hint ? "error" : notice?.type;

  return (
    <DndContext
      id="kanban"
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={() => {
        setActiveId(null);
        setHint(null);
      }}
    >
      <p className="kb-notice" role="status" data-type={messageType}>
        {message}
      </p>
      <div className="kb">
        {QUEST_STATUSES.map((status) => {
          const inColumn = optimisticQuests.filter((q) => q.status === status);
          const mode =
            activeQuest && status !== activeQuest.status
              ? canMoveQuest(actor, activeQuest, status).ok
                ? "ok"
                : "no"
              : undefined;
          return (
            <Column key={status} status={status} count={inColumn.length} mode={mode}>
              {inColumn.map((quest) => (
                <DraggableChip key={quest.id} quest={quest} mine={quest.memberIds.includes(actor.id)} />
              ))}
            </Column>
          );
        })}
      </div>
      <DragOverlay>
        {activeQuest ? (
          <div className="paper-chip" data-overlay="" data-variant={paperVariant(activeQuest.id)}>
            <ChipBody quest={activeQuest} mine={activeQuest.memberIds.includes(actor.id)} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
