
import app from "./app";
const bootstrap = () => {
    try {
        app.listen(5000, () => {
            console.log(`Server is running on http://localhost:5000`);
        });
    } catch (error) {
        console.log("Error in bootstraping the server", error);
    }
}
bootstrap()
