import User from '../models/User.js';

export const getUsers = async (req, res) => {
  try {
    let query = {};
    if (req.userRole !== 'admin') {
      query = { _id: req.userId };
    }
    const users = await User.find(query, '-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users' });
  }
};

export const deleteUser = async (req, res) => {
  try {
    let query = { _id: req.params.id };
    if (req.userRole !== 'admin') {
      query = { _id: req.params.id, _id: req.userId };
    }
    const deleted = await User.findOneAndDelete(query);
    if (!deleted) {
      return res.status(404).json({ message: 'User not found or not authorized' });
    }
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete user' });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const update = req.body;
    const user = await User.findByIdAndUpdate(userId, update, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Failed to update profile", error: err.message });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};