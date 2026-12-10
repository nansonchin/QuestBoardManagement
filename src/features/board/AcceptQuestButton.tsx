"use client";

import { useState, useTransition } from "react";
import { acceptQuestAction } from "./actions";

interface AcceptQuestButtonProps {
  questId: string;
  label: string;
  disabledReason?: string;
}

export function AcceptQuestButton({
  questId,
  label,
  disabledReason,
}: AcceptQuestButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleClick = () => {
    startTransition(async () => {
      const result = await acceptQuestAction(questId);
      setError(result.ok ? null : result.message);
    });
  };

  return(
    <>
         <button
        type="button"
        className="accept-stamp"
        disabled={Boolean(disabledReason) || isPending}
        title={disabledReason}
        onClick={handleClick}
      >
        {isPending ? "Stamping…" : label}
      </button>
      {error && (
        <p role="alert" className="accept-error">
          {error}
        </p>
      )}
    </>
  )
}
