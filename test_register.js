const axios = require('axios');

async function testRegister() {
    const user = {
        nombre: "Duplicate User",
        email: "dup_" + Date.now() + "@example.com",
        password: "password123"
    };

    try {
        console.log("1. First attempt (should succeed)...");
        await axios.post("http://localhost:8082/auth/register", user);
        console.log("✅ First register success");

        console.log("2. Second attempt (should fail)...");
        await axios.post("http://localhost:8082/auth/register", user);
        console.log("❌ Second register UNEXPECTEDLY succeeded");
    } catch (error) {
        if (error.response) {
            console.log("✅ Second register failed as expected");
            console.log("Status:", error.response.status);
            console.log("Data:", JSON.stringify(error.response.data, null, 2));
        } else {
            console.error("Error:", error.message);
        }
    }
}

testRegister();
