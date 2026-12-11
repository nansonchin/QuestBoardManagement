"use client";

import { canPostQuest } from "@/domain/guilds/permissions";
import { Actor } from "@/domain/guilds/type";
import { useRef, useState } from "react";
import { RECEPTIONIST_NAME } from "./config";
import { Receptionist } from "./Receptionist";
import { QuestForm } from "./QuestForm";

function greeting(actor: Actor): string {
  return canPostQuest(actor).ok
    ? `Welcome back, ${actor.name}! Shall I post a new quest for the guild?`
    : `Welcome, ${actor.name} ! Only the guild master and party leaders can post quests. but I'm happy to help with anything else`;
}

export function ReceptionCounter({ actor }: { actor: Actor }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [message, setMessage] = useState(() => greeting(actor));

  function openForm() {
    const permission = canPostQuest(actor);
    if (!permission.ok) {
      setMessage(permission.message);
      return;
    }
    setMessage("Fill in the details and I'll pin it to the board.");
    dialogRef.current?.showModal();
  }

  return (
    <aside className="reception" aria-label="Reception counter">
      <p
        className="reception-say"
        data-speaker={`${RECEPTIONIST_NAME} · Receptionist`}
        role="status"
      >
        {message}
      </p>
      <div className="reception-figure">
        <Receptionist />
        <button className="reception-sign" onClick={openForm} type="button">
          Reception · Post a quest
        </button>
      </div>
      <dialog
        ref={dialogRef}
        className="reception-dialog"
        aria-labelledby="post-quest-title"
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close(); // click on the backdrop
        }}
      >
        <QuestForm
          onMessage={setMessage}
          onCancel={() => {
            dialogRef.current?.close();
            setMessage("No problem. I'll be here if you need me.");
          }}
          onPosted={(title) => {
            dialogRef.current?.close();
            setMessage(
              `“${title}” is pinned to the board. Good luck out there!`,
            );
          }}
        />
      </dialog>
    </aside>
  );
}
