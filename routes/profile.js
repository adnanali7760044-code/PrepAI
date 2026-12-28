const express = require("express"); 
const { isloggedIn } = require("../middlewares.js");
const router = express.Router();
const ProfileController = require("../controllers/profile.js");

 
router
     .route("/profile")
     .get(isloggedIn, ProfileController.DisplayProfile )
     .post(
     isloggedIn,
    ProfileController.UpdateProfile
);

module.exports = router;
