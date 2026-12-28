
const express = require("express");
const router = express.Router();
const { isloggedIn } = require("../middlewares.js");
const { redirectToReact } = require("../utils/reactFrontend.js");

router.get("/", isloggedIn, (req, res) => redirectToReact(res, "/explore"));

module.exports = router;
