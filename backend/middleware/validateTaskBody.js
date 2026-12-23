const allowedFields = new Set([
    "title",
    "description",
    "status",
    "priority",
    "dueDate",
    "assigneeEmail"
]);

const statuses = new Set(["To Do", "In Progress", "Completed"]);
const priorities = new Set(["Low", "Medium", "High"]);

const isValidDate = (value) => {
    if (typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})?)?$/.test(value)) {
        return false;
    }

    const [year, month, day] = value.slice(0, 10).split("-").map(Number);
    const calendarDate = new Date(Date.UTC(year, month - 1, day));

    return calendarDate.getUTCFullYear() === year &&
        calendarDate.getUTCMonth() === month - 1 &&
        calendarDate.getUTCDate() === day &&
        !Number.isNaN(Date.parse(value));
};

const validateTaskBody = ({ partial = false } = {}) => (req, res, next) => {
    const body = req.body;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return res.status(400).json({
            success: false,
            message: "Request body must be a JSON object"
        });
    }

    const fields = Object.keys(body);
    const unsupportedField = fields.find((field) => !allowedFields.has(field));

    if (unsupportedField) {
        return res.status(400).json({
            success: false,
            message: `Unsupported task field: ${unsupportedField}`
        });
    }

    if (fields.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Request body must include at least one task field"
        });
    }

    if (!partial && !Object.prototype.hasOwnProperty.call(body, "title")) {
        return res.status(400).json({
            success: false,
            message: "Title is required"
        });
    }

    if (Object.prototype.hasOwnProperty.call(body, "title") &&
        (typeof body.title !== "string" ||
            body.title.trim().length === 0 ||
            body.title.trim().length > 150)) {
        return res.status(400).json({
            success: false,
            message: "Title must be a non-empty string of at most 150 characters"
        });
    }

    if (Object.prototype.hasOwnProperty.call(body, "description")) {
        if (typeof body.description !== "string") {
            return res.status(400).json({
                success: false,
                message: "Description must be a string"
            });
        }

        if (body.description.length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Description must be at most 2000 characters"
            });
        }
    }

    if (Object.prototype.hasOwnProperty.call(body, "assigneeEmail") &&
        typeof body.assigneeEmail !== "string") {
        return res.status(400).json({
            success: false,
            message: "Assignee email must be a string"
        });
    }

    if (Object.prototype.hasOwnProperty.call(body, "status") &&
        !statuses.has(body.status)) {
        return res.status(400).json({
            success: false,
            message: "Status must be To Do, In Progress, or Completed"
        });
    }

    if (Object.prototype.hasOwnProperty.call(body, "priority") &&
        !priorities.has(body.priority)) {
        return res.status(400).json({
            success: false,
            message: "Priority must be Low, Medium, or High"
        });
    }

    if (Object.prototype.hasOwnProperty.call(body, "dueDate") &&
        body.dueDate !== null &&
        !isValidDate(body.dueDate)) {
        return res.status(400).json({
            success: false,
            message: "Due date must be a valid ISO date string or null"
        });
    }

    return next();
};

module.exports = validateTaskBody;
