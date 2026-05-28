
const axios = require('axios');
const API_URL = 'http://localhost:5000/api';

async function test() {
    try {
        const res = await axios.get(`${API_URL}/recipes?cuisine=South%20Indian`);
        console.log("South Indian Count:", res.data.length);
        if (res.data.length > 0) console.log("First:", res.data[0].title);

        const resAll = await axios.get(`${API_URL}/recipes?cuisine=All`);
        console.log("All Count:", resAll.data.length);

    } catch (e) {
        console.log(e.message);
    }
}
test();
