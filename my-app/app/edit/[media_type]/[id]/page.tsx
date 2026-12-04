import { createClient } from "@/app/lib/supabase-server";
import { notFound, redirect } from "next/navigation";
import EditEntry from "@/components/EditEntry";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { getMedia } from "@/app/lib/tmdb";

export default function EditPage({
  params,
}: {
  params: Promise<{ id: string; media_type: string }>;
}) {
  return (
    <Suspense fallback={<p className="mt-6">Loading...</p>}>
      <EditDetails params={params} />
    </Suspense>
  );
}

async function EditDetails({
  params,
}: {
  params: Promise<{ id: string; media_type: string }>;
}) {
  const { id, media_type } = await params;
  await connection();
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: entry }, media] = await Promise.all([
    supabase
      .from("list_entries")
      .select(
        "id, tmdb_id, media_type, title, poster_path, status, rating, episodes_watched, notes, release_date",
      )
      .match({ user_id: user.id, tmdb_id: id, media_type: media_type })
      .maybeSingle(),
    media_type === "tv" ? getMedia("tv", id) : Promise.resolve(null),
  ]);

  if (!entry) notFound();

  return (
    <div>
      <Link href="/">Back</Link>
      <EditEntry
        entry={entry}
        totalEpisodes={media?.number_of_episodes ?? null}
      />
    </div>
  );
}
