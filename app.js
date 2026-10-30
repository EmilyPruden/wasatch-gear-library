const express = require('express');
const app = express();
const PORT = 3000;

app.set("view engine", "ejs")
app.set("views", "./views")

app.use(express.static("public"));

// Basic GET request at the root path
app.get('/', (req, res) => {
    res.send('Wasatch Gear Library is open!');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
