/* Cybomeld: every song and where to hear it. The page (index.html) is built from this file.

   NEW SONG       copy a block to the top of `songs`. released: "YYYY-MM". seconds: the length.
                  cover: a square picture in covers/, 600 x 600 px WebP. ids: the song's id on each platform, the last part of its share link
                  (Apple Music: "album number?i=song number"). Leave a platform out if the song is not there.
   NEW PLATFORM   add a line to `platforms`: page = the artist page, song = the address of a song with {id} in it.
   SONG ON TOP    `now` is the one that plays on the page and on the main site. wave: 140 numbers from 4 to 99, how loud each part is
                  (personal-site-tools/song.py). marks: moments with a button, in seconds. */
window.CYBOMELD = {
  now: {
    title: "Lose Control", kind: "Drum and bass, 175 BPM", file: "lose-control.mp3", seconds: 210,
    marks: [[54.9, "Drop"], [98.7, "Breakdown"], [142.6, "Drop 2"]],
    wave: [7,8,12,13,14,17,20,52,67,58,75,63,69,63,74,58,65,60,65,59,62,69,72,74,70,79,73,68,78,49,46,40,53,69,70,36,64,93,88,97,91,95,95,94,91,98,90,93,96,99,87,82,87,87,96,87,89,93,92,91,87,89,88,89,91,71,46,44,40,31,50,31,28,39,43,35,37,49,47,44,60,58,63,64,64,68,59,50,43,41,46,61,76,49,34,86,97,88,97,90,94,92,90,92,89,88,82,97,81,86,85,87,93,93,89,89,85,88,89,87,91,88,88,93,82,89,87,99,92,91,88,89,94,93,96,86,89,80,92,6],
  },
  platforms: [
    { id: "spotify", name: "Spotify", page: "https://open.spotify.com/artist/5UkrHV3AQoxyNnFTDEfrlH", song: "https://open.spotify.com/track/{id}" },
    { id: "apple", name: "Apple Music", page: "https://geo.music.apple.com/artist/id1716251214", song: "https://geo.music.apple.com/album/id{id}" },
    { id: "soundcloud", name: "SoundCloud", page: "https://soundcloud.com/cybomeld", song: "https://soundcloud.com/cybomeld/{id}" },
    { id: "youtube", name: "YouTube Music", page: "https://music.youtube.com/channel/UCyyX1DcwQwR6FY-XMW0Oy8Q", song: "https://music.youtube.com/watch?v={id}" },
    { id: "deezer", name: "Deezer", page: "https://www.deezer.com/artist/243036571", song: "https://www.deezer.com/track/{id}" },
    { id: "audiomack", name: "Audiomack", page: "https://audiomack.com/cybomeld", song: "https://audiomack.com/cybomeld/song/{id}" },
  ],
  songs: [
    { title: "You Saved Me", released: "2024-11", seconds: 328, cover: "covers/you-saved-me.webp",
      ids: { spotify: "1zuxlqDnsKGBJJ2473Hrz5", apple: "1775649349?i=1775649350", soundcloud: "you-saved-me", youtube: "Z2FfbDuu5HQ", deezer: "3058806011", audiomack: "you-saved-me" } },
    { title: "Am I Forever Dreaming?", released: "2024-09", seconds: 219, cover: "covers/am-i-forever-dreaming.webp",
      ids: { spotify: "0NX29Jxxnm9clDEW5q3nYK", apple: "1767306069?i=1767306070", soundcloud: "am-i-forever-dreaming-1", youtube: "5npXIfH2dy0", deezer: "2985771141", audiomack: "am-i-forever-dreaming" } },
    { title: "Take Me Higher", released: "2024-02", seconds: 166, cover: "covers/take-me-higher.webp",
      ids: { spotify: "75fnIvPDiRpn0dOFv3kEuU", apple: "1726574924?i=1726574925", soundcloud: "take-me-higher", youtube: "a6KgNu0Rxek", deezer: "2627271962", audiomack: "take-me-higher" } },
    { title: "A Sentient Night", released: "2024-01", seconds: 347, cover: "covers/a-sentient-night.webp",
      ids: { spotify: "6Ii8wbubx3CllMwG3YUlRv", apple: "1726578630?i=1726578634", soundcloud: "a-sentient-night", youtube: "sGzr0AAG-hQ", deezer: "2627291992", audiomack: "a-sentient-night" } },
    { title: "Angels of Metal", released: "2024-01", seconds: 213, cover: "covers/angels-of-metal.webp",
      ids: { spotify: "2w9uj07rZL3El07AiPLWRH", apple: "1721449639?i=1721449648", soundcloud: "angels-of-metal", youtube: "1ttYRZ8qPGY", deezer: "2585595582", audiomack: "angels-of-metal" } },
    { title: "Cybernetically Augmented Biological Artificial Lifeform ONLINE", released: "2023-12", seconds: 178, cover: "covers/cybernetically-augmented.webp",
      ids: { spotify: "25HlegrP3pylcJD4Jg80Hq", apple: "1721995957?i=1721995966", soundcloud: "cybernetically-augmented", youtube: "xu5dNeNP3CU", deezer: "2591081462", audiomack: "cybernetically-augmented-biological-artificial-lifeform-online" } },
    { title: "All I Need, Is You By Me", released: "2023-12", seconds: 593, cover: "covers/all-i-need.webp",
      ids: { spotify: "75DoPzVjYXGAs6JAZ01mBU", apple: "1719507653?i=1719507659", soundcloud: "all-i-need-is-you-by-me", youtube: "kMgLq_35m40", deezer: "2568726482", audiomack: "all-i-need-is-you-by-me" } },
    { title: "Progressive Overload", released: "2023-11", seconds: 373, cover: "covers/progressive-overload.webp",
      ids: { spotify: "3CAyNg8RiFdSKyCdAqJi9F", apple: "1717048022?i=1717048024", soundcloud: "progressive-overload", youtube: "zIAFtV9zbfI", deezer: "2546884932", audiomack: "progressive-overload" } },
    { title: "Gib Nicht Auf (Extended Version)", released: "2023-11", seconds: 229, cover: "covers/gib-nicht-auf.webp",
      ids: { spotify: "6vpefcUuPIzjJ506V8N8fz", apple: "1716251212?i=1716251215", soundcloud: "gib-nicht-auf-extended-version", youtube: "QaiqrB5vlfk", deezer: "2539413171", audiomack: "gib-nicht-auf-extended-version" } },
  ],
  // tracks that are only on SoundCloud: [title, last part of the address]
  extra: [["Christmatón Carnival", "christmaton-carnival"], ["CABAL Online", "cabal-online"], ["Sherrisha", "sherrisha"], ["A Calm Bustling Night", "a-calm-bustling-night"], ["TITANOMACHY", "titanomachy"]],
};
