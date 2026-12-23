const router = require("express").Router();
const auth = require("../middleware/auth");
const validateTaskBody = require("../middleware/validateTaskBody");
const c = require("../controllers/taskController");
router.use(auth);
router.route("/").post(validateTaskBody(), c.createTask).get(c.getAllTasks);
router.route("/:id").get(c.getTaskById).put(validateTaskBody({ partial: true }), c.updateTask).delete(c.deleteTask);
module.exports = router;
