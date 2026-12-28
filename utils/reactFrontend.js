const DEFAULT_FRONTEND_ORIGIN = "http://localhost:5173";

function getFrontendOrigin() {
    const configuredOrigin =
        process.env.FRONTEND_ORIGIN || DEFAULT_FRONTEND_ORIGIN;
    const parsedOrigin = new URL(configuredOrigin);

    if (!["http:", "https:"].includes(parsedOrigin.protocol)) {
        throw new Error("FRONTEND_ORIGIN must use HTTP or HTTPS.");
    }

    return parsedOrigin.origin;
}

function getReactUrl(path = "/") {
    const candidate =
        typeof path === "string" && path.startsWith("/") ? path : "/";
    const parsedPath = new URL(candidate, "http://react.invalid");
    const safePath =
        candidate.startsWith("//") ||
        parsedPath.origin !== "http://react.invalid"
            ? "/"
            : candidate;

    return new URL(safePath, getFrontendOrigin()).toString();
}

function redirectToReact(res, path = "/", status = 302) {
    return res.redirect(status, getReactUrl(path));
}

module.exports = {
    getReactUrl,
    redirectToReact,
};
