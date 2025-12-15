import CategoryModel from '../models/Category.js';

export const addCategory = async (req, res) => {
  try {
    const { categoryName, categoryDescription } = req.body;
    if (!categoryName) {
      return res.status(400).json({ message: 'Category name is required' });
    }
    const category = await CategoryModel.create({
      name: categoryName, // This is correct - keeping name in the model
      description: categoryDescription,
      ownerId: req.userId
    });
    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ message: 'Failed to add category' });
  }
};

export const getCategories = async (req, res) => {
  try {
    const categories = await CategoryModel.find({ ownerId: req.userId });
    // Map _id to id for frontend compatibility
    const mapped = categories.map(cat => ({
      id: cat._id.toString(),
      name: cat.name, // Already correct
      description: cat.description
    }));
    res.json(mapped);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch categories' });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { categoryName, categoryDescription } = req.body;
    const updated = await CategoryModel.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.userId },
      { name: categoryName, description: categoryDescription }, // This is correct
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update category' });
  }
};