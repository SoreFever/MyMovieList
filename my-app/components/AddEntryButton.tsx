"use client";

import { Item } from "@/types";
import { useState } from "react";
import { Button } from "./ui/button";
import { Loader2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";

export default function AddEntryButton({ item }: { item: Item }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function handleClick() {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/add-entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });

      // 409 = already in list
      if (res.ok || res.status === 409) {
        router.refresh();
        return;
      }

      const data = await res.json().catch(() => null);
      console.error(data?.error ?? "Failed to add entry");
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
    >
      {loading ? <Loader2 className="animate-spin" /> : <Plus />}
      {loading ? "Adding..." : error ? "Failed, try again" : "Add to list"}
    </Button>
  );
}
