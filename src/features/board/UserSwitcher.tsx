"use client";

import { Actor } from "@/domain/guilds/type";
import { useTransition } from "react";
import { switchDemoUserAction } from "./actions";

export function UserSwitch({
  people,
  currentId,
}: {
  people: Actor[];
  currentId: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <label className="user-switcher">
      Playing as
      <select
        value={currentId}
        disabled={isPending}
        onChange={(event) => {
          const userId = event.target.value;
          startTransition(async () => {
            await switchDemoUserAction(userId);
          });
        }}
      >
        {people.map((person) => (
          <option key={person.id} value={person.id}>
            {person.name} ·{" "}
            {person.guildRole === "MASTER"
              ? "Guild Master"
              : `Rank ${person.rank}`}
          </option>
        ))}
      </select>
    </label>
  );
}
