import app from "./app.js";
import connectDatabase from "./config/db.config.js";

const PORT = 3000;

connectDatabase();

app.listen(PORT, () => {
    console.log("server started");
})