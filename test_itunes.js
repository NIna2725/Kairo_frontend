const axios = require('axios');

async function test() {
    try {
        const res = await axios.get("https://itunes.apple.com/search", {
            params: {
                term: "Despacito",
                media: "music",
                limit: 1,
                lang: "es_es",
                country: "ES"
            }
        });
        console.log(JSON.stringify(res.data.results[0], null, 2));
    } catch (e) {
        console.error(e);
    }
}

test();
