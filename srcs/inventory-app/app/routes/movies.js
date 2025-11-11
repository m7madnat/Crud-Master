const router = require("express").Router();
const ctrl = require("../controllers/moviesController");

router.get("/api/movies", ctrl.list);
router.get("/api/movies/:id", ctrl.getOne);
router.post("/api/movies", ctrl.createOne);
router.put("/api/movies/:id", ctrl.updateOne);
router.post("/api/movies/:id", ctrl.updateOne);
router.delete("/api/movies/:id", ctrl.deleteOne);
router.delete("/api/movies", ctrl.deleteAll);

module.exports = router;
