/**
 * Homepage "Watch Bishoftu" videos. Each one is embedded and plays on the
 * site itself (no redirect to YouTube).
 *
 * To add a video: copy one line below, paste the YouTube link (watch,
 * youtu.be, shorts, or the Share → Embed code all work) and give it a title.
 * The first video in the list is shown in the big player when the page opens.
 */
export interface SiteVideo {
  url: string
  title: string
}

export const VIDEOS: SiteVideo[] = [
  { url: 'https://www.youtube.com/watch?v=jI0jCCeEiAs', title: 'Bishoftu City, the center of culture and tourism' },
  { url: 'https://www.youtube.com/watch?v=Y5LHkCUq4Ss', title: 'Bishoftu, the city of seven crater lakes' },
  { url: 'https://www.youtube.com/watch?v=0NYBnM27fSI', title: "Bishoftu town: Ethiopia's tourist attraction" },
  { url: 'https://www.youtube.com/watch?v=gE9iSeqYz8c', title: 'Exploring Bishoftu: travel vlog' },
]
