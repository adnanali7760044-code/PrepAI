const express = require("express");
const router = express.Router(); 
const { isloggedIn } = require("../middlewares.js");
const DashBoardController = require("../controllers/dashboard.js");


router.get(
    "/api/dashboard",
    isloggedIn,
    DashBoardController.DashboardStats
);

router.get(
    "/api/study-recommendations",
    isloggedIn,
    DashBoardController.GetStudyPlan
);

router.get(
    "/dashboard",
    isloggedIn,
   DashBoardController.DashBoard ,
);


router.post(
    "/study-recommendations/generate",
    isloggedIn,
   DashBoardController.StudyPlanGen, 
);

router.post(
    "/api/study-recommendations/generate",
    isloggedIn,
    DashBoardController.StudyPlanGen,
);


module.exports = router;
