const axios = require('axios');

async function test() {
    try {
        // Deezer API endpoint
        const url = "https://api.deezer.com/search";
        const res = await axios.get(url, {
            params: {
                q: "track:Despacito"
            }
        });

        console.log("Found:", res.data.total);
        if (res.data.data && res.data.data.length > 0) {
            console.log(JSON.stringify(res.data.data[0], null, 2));
        }
    } catch (e) {
        console.error("Error:", e.message);
    }
}

test();
