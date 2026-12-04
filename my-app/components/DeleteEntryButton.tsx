"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

type Status = "idle" | "loading" | "removed" | "error";

export default function DeleteEntryButton({
  id,
  media_type,
}: {
  id: string;
  media_type: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function handleClick() {
    setLoading(true);
    setError(false);

    try {
      const res = await fetch(`/api/delete-entry/${media_type}/${id}`, {
        method: "DELETE",
      });

      // 404 = already gone from the list
      if (res.ok || res.status === 404) {
        router.refresh();
        return;
      }

      const data = await res.json().catch(() => null);
      console.log(data?.error ?? "Failed to delete entry");
      setError(true);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }
  return (
    <Button
      onClick={handleClick}
      disabled={loading}
      variant={error ? "destructive" : "default"}
      className={
        error
          ? undefined
          : "border-destructive/50 text-destructive hover:bg-destructive hover:text-white"
      }
    >
      {loading ? <Loader2 className="animate-spin" /> : <Trash2 />}
      {loading
        ? "Removing..."
        : error
          ? "Failed, try again"
          : "Remove from list"}
    </Button>
  );
}
