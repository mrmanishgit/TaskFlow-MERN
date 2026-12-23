const Task = require('../models/Task');
const User = require('../models/User');
const fields = ['title', 'description', 'status', 'priority', 'dueDate'];
const pick = body => Object.fromEntries(fields.filter(k => Object.hasOwn(body || {}, k)).map(k => [k, body[k]]));
const visible = id => ({ $or: [{ owner: id }, { assignee: id }] });
const details = q => q.populate('assignee', 'name email');
const fail = (res, e) => {
  const bad = ['ValidationError', 'CastError'].includes(e.name);
  return res.status(bad ? 400 : 500).json({ message: bad ? 'Invalid task data or ID' : 'Task request failed' });
};
async function resolveAssignee(body) {
  if (!Object.hasOwn(body || {}, 'assigneeEmail')) return {};
  if (typeof body.assigneeEmail !== 'string') throw Object.assign(new Error(), { name: 'ValidationError' });
  const email = body.assigneeEmail.trim().toLowerCase();
  if (!email) return { assignee: null };
  const user = await User.findOne({ email }).select('_id');
  if (!user) throw Object.assign(new Error('Assignee not found'), { name: 'AssigneeNotFound' });
  return { assignee: user._id };
}
const handle = (res, e) => e.name === 'AssigneeNotFound' ? res.status(400).json({ message: 'No registered user with that email' }) : fail(res, e);
exports.createTask = async (req, res) => {
  try {
    const task = await Task.create({ ...pick(req.body), ...await resolveAssignee(req.body), owner: req.user.id });
    await task.populate('assignee', 'name email');
    return res.status(201).json({ success: true, data: task });
  } catch (e) { return handle(res, e); }
};
exports.getAllTasks = async (req, res) => {
  try { return res.json({ success: true, data: await details(Task.find(visible(req.user.id)).sort({ createdAt: -1 })) }); }
  catch (e) { return handle(res, e); }
};
exports.getTaskById = async (req, res) => {
  try {
    const data = await details(Task.findOne({ _id: req.params.id, ...visible(req.user.id) }));
    return data ? res.json({ success: true, data }) : res.status(404).json({ message: 'Task not found' });
  } catch (e) { return handle(res, e); }
};
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, ...visible(req.user.id) });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const isOwner = String(task.owner) === req.user.id;
    const changes = isOwner ? { ...pick(req.body), ...await resolveAssignee(req.body) } :
      (Object.hasOwn(req.body || {}, 'status') ? { status: req.body.status } : {});
    if (!isOwner && Object.keys(req.body || {}).some(k => k !== 'status')) return res.status(403).json({ message: 'Only the creator can edit task details' });
    // Scope the write too, in case the assignment changed concurrently.
    const data = await details(Task.findOneAndUpdate({ _id: task._id, ...(isOwner ? { owner: req.user.id } : { assignee: req.user.id }) }, changes, { new: true, runValidators: true }));
    return data ? res.json({ success: true, data }) : res.status(404).json({ message: 'Task not found' });
  } catch (e) { return handle(res, e); }
};
exports.deleteTask = async (req, res) => {
  try {
    const data = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    return data ? res.json({ success: true, message: 'Task deleted' }) : res.status(404).json({ message: 'Task not found' });
  } catch (e) { return handle(res, e); }
};
