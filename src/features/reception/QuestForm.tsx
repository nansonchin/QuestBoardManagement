import { createQuestSchema } from "@/domain/quest/create-quest-schema";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
} from "@/domain/quest/image-rules";
import { QUEST_ICONS, RANKS } from "@/domain/quest/types";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, ReactNode, useEffect, useState } from "react";

type FieldErrors = Record<string, string[] | undefined>;

interface QuestFormProps {
  onPosted: (title: string) => void;
  onCancel: () => void;
  onMessage: (text: string) => void;
}

function Field({
  label,
  htmlFor,
  error,
  wide,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={wide ? "field wide" : "field"}>
      <label htmlFor={htmlFor}>{label}</label>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function QuestForm({ onPosted, onCancel, onMessage }: QuestFormProps) {
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [imageError, setImageError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setImageError(null);

    if (!file) {
      setPreview(null);
      return;
    }

    if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
      setImageError("Please choose a PNG, JPEG or WebP image.");
    } else if (file.size > MAX_IMAGE_BYTES) {
      setImageError("That image is larger than 3 MB.");
    } else {
      setPreview(URL.createObjectURL(file));
      return;
    }
    event.target.value = "";
    setPreview(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const fields = Object.fromEntries(
      [...data.entries()].filter(([key]) => key !== "image"),
    );
    const parsed = createQuestSchema.safeParse(fields);

    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors);
      onMessage(
        "A few details are missing. Please check the highlighted fields.",
      );
      return;
    }

    setSubmitting(true);
    setErrors({});
    setFormError(null);
    onMessage("One moment, I'm pinning it up ...");

    try {
      const response = await fetch("/api/quest", {
        method: "POST",
        body: data,
      });

      if (response.ok) {
        form.reset();
        setPreview(null);
        router.refresh();
        onPosted(parsed.data.title);
        return;
      }
      const body = (await response.json().catch(() => null)) as {
        error?: { message?: string; fieldErrors?: FieldErrors };
      } | null;
      setErrors(body?.error?.fieldErrors ?? {});
      const message =
        body?.error?.message ?? "The guild could not post that quest.";
      setFormError(message);
      onMessage(message);
    } catch {
      const message = "I could not reach the guild archive. Please try again.";
      setFormError(message);
      onMessage(message);
    } finally {
      setSubmitting(false);
    }
  }
  const error = (name: string) => errors[name]?.[0];
   return (
    <form className="reception-form" onSubmit={handleSubmit} noValidate>
      <h2 id="post-quest-title">Post a new quest</h2>
      <p className="form-hint">Fill in the notice. I will pin it to the board.</p>

      <div className="form-grid">
        <Field label="Quest title" htmlFor="q-title" error={error("title")} wide>
          <input id="q-title" name="title" maxLength={60} placeholder="e.g. Goblin Camp near the Old Mill" />
        </Field>

        <Field label="Illustration" htmlFor="q-image" error={imageError ?? undefined} wide>
          <input id="q-image" name="image" type="file" accept={ACCEPTED_IMAGE_TYPES.join(",")} onChange={handleImageChange} />
          <div className="image-preview">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {preview ? <img src={preview} alt="Selected illustration preview" /> : <span>PNG, JPEG or WebP, up to 3 MB (optional)</span>}
          </div>
        </Field>

        <Field label="Icon (used when there is no image)" htmlFor="q-icon" error={error("icon")}>
          <select id="q-icon" name="icon" defaultValue="sword">
            {QUEST_ICONS.map((icon) => (
              <option key={icon} value={icon}>
                {icon[0].toUpperCase() + icon.slice(1)}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Minimum rank" htmlFor="q-rank" error={error("requiredRank")}>
          <select id="q-rank" name="requiredRank" defaultValue="C">
            {RANKS.map((rank) => (
              <option key={rank} value={rank}>
                Rank {rank}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Difficulty (1-5 stars)" htmlFor="q-difficulty" error={error("difficulty")}>
          <input id="q-difficulty" name="difficulty" type="number" min={1} max={5} defaultValue={3} />
        </Field>

        <Field label="Deadline (optional)" htmlFor="q-deadline" error={error("deadline")}>
          <input id="q-deadline" name="deadline" type="date" />
        </Field>

        <Field label="Minimum party size" htmlFor="q-min" error={error("minPartySize")}>
          <input id="q-min" name="minPartySize" type="number" min={1} max={10} defaultValue={1} />
        </Field>

        <Field label="Party size limit" htmlFor="q-max" error={error("maxPartySize")}>
          <input id="q-max" name="maxPartySize" type="number" min={1} max={10} defaultValue={3} />
        </Field>

        <Field label="Gold reward" htmlFor="q-gold" error={error("rewardGold")}>
          <input id="q-gold" name="rewardGold" type="number" min={0} defaultValue={500} />
        </Field>

        <Field label="Experience reward" htmlFor="q-exp" error={error("rewardExp")}>
          <input id="q-exp" name="rewardExp" type="number" min={0} defaultValue={200} />
        </Field>

        <Field label="Quest details" htmlFor="q-description" error={error("description")} wide>
          <textarea id="q-description" name="description" maxLength={2000} placeholder="What happened? What must the party do? Any dangers?" />
        </Field>

        <div className="field wide">
          <label htmlFor="q-urgent">
            <input id="q-urgent" name="urgent" type="checkbox" />
            Mark as an emergency quest
          </label>
        </div>
      </div>

      {formError && (
        <p className="field-error" role="alert">
          {formError}
        </p>
      )}

      <div className="form-actions">
        <button type="button" className="btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-stamp" disabled={submitting}>
          {submitting ? "Posting..." : "Pin to the board"}
        </button>
      </div>
    </form>
  );
}
