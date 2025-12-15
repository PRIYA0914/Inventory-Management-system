import SupplierModel from '../models/Supplier.js';

const addSupplier = async (req, res) => {
    try {
        const { name, email, phone, address, gstin, shippingAddress, type } = req.body; // <-- Add type
        if (!type || !["supplier", "buyer"].includes(type)) {
            return res.status(400).json({ message: 'Type must be "supplier" or "buyer"' });
        }
        // Check if supplier already exists for this user
        const existingSupplier = await SupplierModel.findOne({ name, ownerId: req.userId, type });
        if (existingSupplier) {
            return res.status(400).json({ message: 'Supplier/Buyer already exists' });
        }
        // Create a new supplier
        const newSupplier = new SupplierModel({ 
            name, 
            email, 
            phone, 
            address, 
            gstin, // <-- Added
            shippingAddress, // <-- Added
            type, // <-- Save type
            ownerId: req.userId 
        });
        await newSupplier.save();
        return res.status(201).json({ message: 'Merchant created successfully', supplier: newSupplier });
    } catch (error) {
        console.error('Error creating supplier:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};const getSupplier = async (req, res) => {
    try {
        const suppliers = await SupplierModel.find({ ownerId: req.userId });
        res.json(suppliers);
    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
};

const updateSupplier = async (req, res) => {
    try {
        const { type } = req.body;
        if (type && !["supplier", "buyer"].includes(type)) {
            return res.status(400).json({ message: 'Type must be "supplier" or "buyer"' });
        }
        const updatedSupplier = await SupplierModel.findOneAndUpdate(
            { _id: req.params.id, ownerId: req.userId },
            req.body,
            { new: true }
        );
        if (!updatedSupplier) {
            return res.status(404).json({ message: 'Supplier not found' });
        }
        res.json({ updatedSupplier });
    } catch (error) {
        res.status(500).json({ message: 'Failed to update supplier.' });
    }
};

const deleteSupplier = async (req, res) => {
    try {
        const deleted = await SupplierModel.findOneAndDelete({ _id: req.params.id, ownerId: req.userId });
        if (!deleted) {
            return res.status(404).json({ message: 'Supplier not found' });
        }
        res.json({ message: 'Supplier deleted successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete supplier.' });
    }
};

export { addSupplier, getSupplier, updateSupplier, deleteSupplier };