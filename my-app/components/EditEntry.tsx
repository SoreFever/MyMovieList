"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Entry, Status, Rating } from "@/types";
import { STATUS_LABEL, RATING, RATING_LABEL } from "@/constants";
import Link from "next/link";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

const fieldClass =
  "w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

export default function EditEntry({
  entry,
  totalEpisodes,
}: {
  entry: Entry;
  totalEpisodes?: number | null;
}) {
  const router = useRouter();
  const isTv = entry.media_type === "tv";

  const [status, setStatus] = useState<Status>(entry.status);
  const [rating, setRating] = useState<Rating | null>(entry.rating);
  const [episodes, setEpisodes] = useState(String(entry.episodes_watched ?? 0));
  const [notes, setNotes] = useState(entry.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleStatusChange(next: Status) {
    setStatus(next);
    if (next === "completed" && isTv && totalEpisodes) {
      setEpisodes(String(totalEpisodes));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    let eps = episodes === "" ? 0 : Math.max(0, Math.floor(Number(episodes)));
    if (totalEpisodes) eps = Math.min(eps, totalEpisodes);

    try {
      const res = await fetch(
        `/api/update-entry/${entry.media_type}/${entry.tmdb_id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status, rating, episodes: eps, notes }),
        },
      );

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "Something went wrong");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-4">
      <div className="space-y-1">
        <Label htmlFor="status" className="text-sm font-medium">
          Status
        </Label>
        <select
          id="status"
          className={fieldClass}
          value={status}
          onChange={(e) => handleStatusChange(e.target.value as Status)}
        >
          {Object.entries(STATUS_LABEL).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {isTv && (
        <div className="space-y-1">
          <Label htmlFor="episodes" className="text-xm font-medium">
            Episodes watched
          </Label>
          <div className="flex items-center gap-2">
            <Input
              id="episodes"
              type="number"
              inputMode="numeric"
              min={0}
              max={totalEpisodes ?? undefined}
              step={1}
              className={`${fieldClass} w-24`}
              value={episodes}
              onChange={(e) => setEpisodes(e.target.value)}
            />
            {totalEpisodes ? (
              <span className="text0sm opacity-70">/ {totalEpisodes}</span>
            ) : null}
          </div>
        </div>
      )}

      <div className="space-y-1">
        <Label htmlFor="rating" className="text-sm font-medium">
          Your score
        </Label>
        <select
          id="rating"
          className={fieldClass}
          value={rating ?? ""}
          onChange={(e) =>
            setRating(
              e.target.value === "" ? null : (Number(e.target.value) as Rating),
            )
          }
        >
          <option value="">Select score</option>
          {[...RATING]
            .sort((a, b) => b - a)
            .map((r) => (
              <option key={r} value={r}>
                {r} - {RATING_LABEL[r]}
              </option>
            ))}
        </select>
      </div>

      <div className="space-y-1">
        <Label htmlFor="notes" className="text-sm font-medium">
          Notes
        </Label>
        <Textarea
          id="notes"
          rows={4}
          maxLength={1000}
          className={fieldClass}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <p className="text-right text-xs opacity-60">{notes.length}/1000</p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <Button
          type="submit"
          disabled={saving}
          className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save"}
        </Button>
        <Link href="/" className="rounded-md border px-4 py-2 text-sm">
          Cancel
        </Link>
      </div>
    </form>
  );
}
