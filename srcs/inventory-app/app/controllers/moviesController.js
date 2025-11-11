const Movie = require("../models/Movie");
const { Op } = require("sequelize");

exports.list = async (req, res) => {
  const { title } = req.query;
  const where = title ? { title: { [Op.iLike]: `%${title}%` } } : {};
  const rows = await Movie.findAll({ where });
  res.json(rows);
};

exports.getOne = async (req, res) => {
  const row = await Movie.findByPk(req.params.id);
  if (!row) return res.status(404).json({ error: "not found" });
  res.json(row);
};

exports.createOne = async (req, res) => {
  const { title, description } = req.body || {};
  if (!title) return res.status(400).json({ error: "title required" });
  const row = await Movie.create({ title, description });
  res.status(201).json(row);
};

exports.updateOne = async (req, res) => {
  const row = await Movie.findByPk(req.params.id);
  if (!row) return res.status(404).json({ error: "not found" });
  const { title, description } = req.body || {};
  await row.update({
    title: title ?? row.title,
    description: description ?? row.description,
  });
  res.json(row);
};

exports.deleteOne = async (req, res) => {
  const count = await Movie.destroy({ where: { id: req.params.id } });
  if (!count) return res.status(404).json({ error: "not found" });
  res.json({ deleted: 1 });
};

exports.deleteAll = async (_req, res) => {
  const count = await Movie.destroy({ where: {} });
  res.json({ deleted: count });
};
