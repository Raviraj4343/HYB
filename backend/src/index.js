import dotenv from "dotenv"
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
    path: path.resolve(__dirname, "../.env")
})
import app from "./app.js";
import http from "http";
import connectToDatabase from "./db/index.js";
import { DB_NAME } from "./constants.js";
import { initializeSocket } from "./socket/index.js";
import { getActiveMailProvider, getConfiguredSenderAddress, getMailConfigurationStatus } from "./utils/mailer.js";
import { startDirectChatCleanupJob } from "./utils/chatCleanup.js";
import { startRequestExpiryCleanupJob } from "./utils/requestCleanup.js";


connectToDatabase()
.then(() => {
    startDirectChatCleanupJob();
    startRequestExpiryCleanupJob();
    const server = http.createServer(app);
    initializeSocket(server);

    const mailStatus = getMailConfigurationStatus();
    const configuredSender = getConfiguredSenderAddress();
    if (mailStatus.configured) {
        console.log(
            `Email provider ready: ${getActiveMailProvider()}${configuredSender ? ` | sender: ${configuredSender}` : ""}`
        );
    } else {
        console.warn(
            `Email provider "${mailStatus.provider}" is not fully configured. Missing: ${mailStatus.missing.join(", ")}`
        );
    }

    if (mailStatus.warnings?.length) {
        mailStatus.warnings.forEach((warning) => {
            console.warn(`Email configuration warning: ${warning}`);
        });
    }

    const port = process.env.PORT || 8000;
    server.listen(port, () => {
        console.log(`${DB_NAME} server is running on port ${port}`);
    });
    server.on("error", (err) => {
        console.error("HTTP server error:", err);
    });
})
.catch((err) => {
    console.error("Failed to connect to MongoDB !!!", {
        name: err?.name,
        code: err?.code,
        message: err?.message
    });
    process.exitCode = 1;
});
