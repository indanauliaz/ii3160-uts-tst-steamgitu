// Jalankan semua fungsi saat halaman dimuat
document.addEventListener('DOMContentLoaded', () => {
    const platformSelect = document.getElementById('platform-select');
    
    // Pertama kali load > tampilkan game PC
    fetchFreeToGame('pc');
    fetchJikanAnime();
    fetchPokemon();

    // Ganti platform > update data game
    platformSelect.addEventListener('change', (event) => {
        fetchFreeToGame(event.target.value);
    });
});

// Fungsi untuk API FreeToGame (pakai proxy agar lolos CORS)
async function fetchFreeToGame(platform = 'pc') {
    const container = document.getElementById('free-to-game-container');
    container.innerHTML = '<p>Sedang memuat data game...</p>';

    try {
        const url = `https://www.freetogame.com/api/games?platform=${platform}&sort-by=popularity`;
        const proxies = [
            'https://corsproxy.io/?',
            'https://api.allorigins.win/raw?url='
        ];

        let data = null;

        for (const proxy of proxies) {
            try {
                const response = await fetch(proxy + encodeURIComponent(url));
                if (!response.ok) continue;
                data = await response.json();
                if (Array.isArray(data)) break;
            } catch (err) {
                console.warn('Proxy gagal:', proxy);
            }
        }

        if (!data || !Array.isArray(data)) throw new Error('Gagal ambil data dari semua proxy');

        const games = data.slice(0, 5);
        container.innerHTML = '';

        games.forEach(game => {
            container.innerHTML += `
                <div class="card">
                    <img src="${game.thumbnail}" alt="${game.title}">
                    <h3>${game.title}</h3>
                    <p>Genre: ${game.genre}</p>
                </div>
            `;
        });
    } catch (error) {
        console.error('Error FreeToGame:', error);
        container.innerHTML = '<p>Gagal memuat data FreeToGame.</p>';
    }
}

// Fungsi untuk API Jikan (Anime)
async function fetchJikanAnime() {
    const container = document.getElementById('jikan-container');
    container.innerHTML = '<p>Sedang memuat data anime...</p>';

    try {
        const response = await fetch('https://api.jikan.moe/v4/top/anime?limit=5');
        const data = await response.json();
        const animeList = data.data;

        container.innerHTML = '';
        animeList.forEach(anime => {
            container.innerHTML += `
                <div class="card">
                    <img src="${anime.images.jpg.image_url}" alt="${anime.title}">
                    <h3>${anime.title}</h3>
                    <p>Skor: ${anime.score}</p>
                </div>
            `;
        });
    } catch (error) {
        console.error('Error Jikan:', error);
        container.innerHTML = '<p>Gagal memuat data Jikan API.</p>';
    }
}

// Fungsi untuk API PokéAPI (ambil 5 Pokémon)
async function fetchPokemon() {
    const container = document.getElementById('pokeapi-container');
    container.innerHTML = '<p>Sedang memuat data Pokémon...</p>';

    try {
        const listResponse = await fetch('https://pokeapi.co/api/v2/pokemon?limit=5');
        const listData = await listResponse.json();

        const detailPromises = listData.results.map(pokemon => {
            return fetch(pokemon.url).then(res => res.json());
        });

        const pokemonDetails = await Promise.all(detailPromises);

        container.innerHTML = '';
        pokemonDetails.forEach(data => {
            container.innerHTML += `
                <div class="card">
                    <img src="${data.sprites.front_default}" alt="${data.name}">
                    <h3>${data.name}</h3>
                    <p>Tipe: ${data.types.map(t => t.type.name).join(', ')}</p>
                </div>
            `;
        });
    } catch (error) {
        console.error('Error PokéAPI:', error);
        container.innerHTML = '<p>Gagal memuat data PokéAPI.</p>';
    }
}
