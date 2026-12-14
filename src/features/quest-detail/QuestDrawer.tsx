"use client"

import { Actor } from "@/domain/guilds/type";
import { QuestDetail } from "@/domain/quest/detail";
import { canAcceptQuest } from "@/domain/quest/rules";
import { QuestStatus } from "@/domain/quest/types";
import { STATUS_LABELS, TRANSITIONS } from "@/domain/workflow/transitions";
import { Quest } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { moveQuestAction } from "../board/actions";
import { describeActivity } from "@/domain/quest/activity";
import { canMoveQuest } from "@/domain/workflow/guard";
import { AcceptQuestButton } from "../board/AcceptQuestButton";
import { QuestArt } from "@/components/ui/QuestArt";

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

interface QuestDrawerProps {
  detail: QuestDetail;
  actor: Actor;
  closeHref: string;
}

export function QuestDrawer({ detail, actor, closeHref }: QuestDrawerProps) {
  const { quest, members, activity } = detail;
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const join = canAcceptQuest(actor, quest);
    const moves = quest.status === "POSTED" ? [] : TRANSITIONS[quest.status];

    function move(to:QuestStatus){
        startTransition(async()=>{
            const result = await moveQuestAction(quest.id,to);
            setMessage(result.ok? `Moved to ${STATUS_LABELS[to]}.`:result.message)
        })
    }
    
  return (
    <dialog
      ref={dialogRef}
      className="drawer"
      aria-labelledby="drawer-title"
      onClose={() => router.push(closeHref, { scroll: false })}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close(); // click on the backdrop
      }}
    >
      <div className="drawer-paper">
        <button type="button" className="drawer-close" onClick={() => dialogRef.current?.close()}>
          Close
        </button>
        <div className="drawer-scroll">
          <h2 id="drawer-title">{quest.title}</h2>
          <div className="drawer-badges">
            <span className="drawer-badge">Rank {quest.requiredRank}</span>
            <span className="drawer-badge">{STATUS_LABELS[quest.status]}</span>
            {quest.urgent && (
              <span className="drawer-badge" data-kind="urgent">
                Emergency
              </span>
            )}
          </div>

          <div className="drawer-art">
            <QuestArt quest={quest} />
          </div>
          <p className="drawer-text">{quest.description}</p>

          <section aria-labelledby="drawer-reqs">
            <h3 id="drawer-reqs">Requirements and rewards</h3>
            <dl className="drawer-stats">
              <div>
                <dt>Minimum rank</dt>
                <dd>{quest.requiredRank}</dd>
              </div>
              <div>
                <dt>Difficulty</dt>
                <dd aria-label={`${quest.difficulty} out of 5`}>{"★".repeat(quest.difficulty)}</dd>
              </div>
              <div>
                <dt>Party size</dt>
                <dd>
                  {quest.minPartySize}–{quest.maxPartySize}
                </dd>
              </div>
              <div>
                <dt>Deadline</dt>
                <dd>{quest.deadline ?? "None"}</dd>
              </div>
              <div>
                <dt>Gold</dt>
                <dd>{quest.rewardGold}</dd>
              </div>
              <div>
                <dt>Experience</dt>
                <dd>{quest.rewardExp}</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="drawer-party">
            <h3 id="drawer-party">
              Party ({members.length}/{quest.maxPartySize})
            </h3>
            <ul className="party-list">
              {members.map((member) => (
                <li key={member.id}>
                  <span>
                    {member.name} · Rank {member.rank}
                  </span>
                  {member.isLeader && <span className="tag">Leader</span>}
                </li>
              ))}
              {Array.from({ length: Math.max(0, quest.maxPartySize - members.length) }, (_, i) => (
                <li key={`empty-${i}`} className="empty-seat">
                  Open seat
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="drawer-actions">
            <h3 id="drawer-actions">Actions</h3>
            {join.ok ? (
              <AcceptQuestButton questId={quest.id} label="Join the party" />
            ) : (
              <p className="move-reason">{join.message}</p>
            )}

            {moves.length > 0 && (
              <ul className="move-list">
                {moves.map((to) => {
                  const verdict = canMoveQuest(actor, quest, to);
                  return (
                    <li key={to}>
                      <button
                        type="button"
                        className="btn-ghost"
                        disabled={!verdict.ok || isPending}
                        aria-describedby={verdict.ok ? undefined : `why-${to}`}
                        onClick={() => move(to)}
                      >
                        Move to {STATUS_LABELS[to]}
                      </button>
                      {!verdict.ok && (
                        <span id={`why-${to}`} className="move-reason">
                          {verdict.message}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            {message && (
              <p className="drawer-message" role="status">
                {message}
              </p>
            )}
          </section>

          <section aria-labelledby="drawer-log">
            <h3 id="drawer-log">Activity</h3>
            {activity.length === 0 ? (
              <p className="drawer-text">Nothing has happened yet.</p>
            ) : (
              <ul className="activity-list">
                {activity.map((entry) => (
                  <li key={entry.id}>
                    {describeActivity(entry)}
                    <time dateTime={entry.createdAt}>{timeFormat.format(new Date(entry.createdAt))} UTC</time>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </dialog>
  );
}
