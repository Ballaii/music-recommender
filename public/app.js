const input = document.getElementById("artist-input");
const button = document.getElementById("search-btn");
const results = document.getElementById("results");

const artistInfoBox = document.createElement("div");
artistInfoBox.classList.add("artist-info-box");
document.body.appendChild(artistInfoBox);

button.addEventListener("click", async () => {
  const artist = input.value.trim();
  if (!artist) return alert("Please enter an artist!");

  results.innerHTML = "<p>🔄 Searching...</p>";
  artistInfoBox.innerHTML = "";
  artistInfoBox.classList.remove("visible");

  try {
    const [similarRes, infoRes] = await Promise.all([
      fetch(`/api/recommend?artist=${encodeURIComponent(artist)}`),
      fetch(`/api/artistinfo?artist=${encodeURIComponent(artist)}`),
    ]);

    const similarData = await similarRes.json();
    const infoData = await infoRes.json();

    if (infoData?.artist) {
      const a = infoData.artist;
      artistInfoBox.innerHTML = `
        <div class="artist-card">
          <img src="${a.image?.[3]?.['#text'] || ''}" alt="${a.name}">
          <h2>${a.name}</h2>
          <p><strong>Listeners:</strong> ${parseInt(a.stats?.listeners).toLocaleString('en-US')}</p>
          <p><strong>Playcount:</strong> ${parseInt(a.stats?.playcount).toLocaleString('en-US')}</p>
          <p class="bio">${a.bio?.summary?.split('<a')[0] || 'No description.'}</p>
          <a href="${a.url}" target="_blank">Open on Last.fm</a>
        </div>
      `;
      artistInfoBox.classList.add("visible");
    }

    // --- Ajánlások ---
    if (similarData.error || !similarData.similarartists?.artist?.length) {
      results.innerHTML = "<p>No result.</p>";
      return;
    }

    const artists = similarData.similarartists.artist;
    results.innerHTML = artists
      .map(
        (a) => `
        <div class="card">
          <div class="info">
            <h3>${a.name}</h3>
            <p>Similarity: ${(parseFloat(a.match) * 100).toFixed(0)}%</p>
            <a href="${a.url}" target="_blank">Last.fm page</a>
          </div>
          ${
            a.image?.[2]?.["#text"]
              ? `<img src="${a.image[2]["#text"]}" alt="${a.name}">`
              : ""
          }
        </div>
      `
      )
      .join("");
  } catch (err) {
    console.error(err);
    results.innerHTML = "<p>❌ An error occurred while fetching data.</p>";
  }
});
