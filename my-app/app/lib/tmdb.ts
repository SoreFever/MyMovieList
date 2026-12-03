import { MediaDetail } from "@/types";

export async function getMedia(
  media_type: string,
  id: string,
): Promise<MediaDetail | null> {
  const res = await fetch(
    `https://api.themoviedb.org/3/${media_type}/${id}?append_to_response=credits`,
    {
      headers: {
        Authorization: `Bearer ${process.env.TMDB_READ_TOKEN}`,
        accept: "application/json",
      },
      next: { revalidate: 3600 },
    },
  );
  if (!res.ok) {
    console.log(
      `TMDB ${media_type} fetch failed:`,
      res.status,
      await res.text(),
    );
    return null;
  }
  return res.json();
}