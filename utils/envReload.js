const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");

// `node --watch` restarts for code changes but ignores .env, so a corrected
// SMTP password was not used until someone restarted the backend by hand.
// This applies changes in .env to the running server.

const ENV_FILE = path.join(__dirname, "..", ".env");
// These are only read while the server starts.
const NEEDS_RESTART = ["SESSION_SECRET", "PORT", "MONGO_URL", "FRONTEND_ORIGIN"];

function readEnvFile(file) {
    try {
        return dotenv.parse(fs.readFileSync(file));
    } catch {
        return null;
    }
}

// Updates process.env and returns the names of the settings that changed.
// Values that came from outside the file (a hosting provider) are left alone.
function applyChanges(before, after) {
    const applied = [];
    const restart = [];
    for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
        if (before[key] === after[key]) continue;
        if (NEEDS_RESTART.includes(key)) {
            restart.push(key);
            continue;
        }
        if (process.env[key] !== undefined && process.env[key] !== before[key]) continue;
        if (after[key] === undefined) delete process.env[key];
        else process.env[key] = after[key];
        applied.push(key);
    }
    return { applied, restart };
}

function watchEnvFile(onChange, { file = ENV_FILE, interval = 1000 } = {}) {
    let current = readEnvFile(file) || {};
    const listener = () => {
        const next = readEnvFile(file);
        if (!next) return; // Deleted, or an editor is replacing it.
        const result = applyChanges(current, next);
        current = next;
        if (result.applied.length || result.restart.length) onChange(result);
    };
    fs.watchFile(file, { interval, persistent: false }, listener);
    return () => fs.unwatchFile(file, listener);
}

module.exports = { applyChanges, watchEnvFile };
