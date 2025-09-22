// Required packages ni import cheyyadam
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

// Express server ni create cheyyadam
const app = express();
app.use(cors());
app.use(express.json());

// Database ki connect cheyyadam
const db = new sqlite3.Database('./database.db', (err) => {
    if (err) {
        console.error('Error connecting to database:', err.message);
    } else {
        console.log('Successfully connected to the SQLite database.');
    }
});

// Database tables ni create cheyyadam
db.serialize(() => {
    // Customers table
    const createCustomersTable = `
    CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        phone_number TEXT NOT NULL UNIQUE
    );`;

    // Addresses table
    const createAddressesTable = `
    CREATE TABLE IF NOT EXISTS addresses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER NOT NULL,
        address_details TEXT NOT NULL,
        city TEXT NOT NULL,
        state TEXT NOT NULL,
        pin_code TEXT NOT NULL,
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
    );`;

    db.run(createCustomersTable, (err) => {
        if (err) {
            console.error("Error creating customers table:", err.message);
        } else {
            console.log("Customers table created or already exists.");
        }
    });

    db.run(createAddressesTable, (err) => {
        if (err) {
            console.error("Error creating addresses table:", err.message);
        } else {
            console.log("Addresses table created or already exists.");
        }
    });
});

// All customers ni teeskunadaniki endpoint
app.get('/api/customers', (req, res) => {
    const sql = "SELECT * FROM customers";
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(500).json({ "error": err.message });
            return;
        }
        res.status(200).json({
            "message": "Success",
            "data": rows
        });
    });
});

// Kotha customer ni add cheyyadaniki endpoint
app.post('/api/customers', (req, res) => {
    const { first_name, last_name, phone_number } = req.body;

    // Validation
    if (!first_name || !last_name || !phone_number) {
        res.status(400).json({ "error": "All fields are required." });
        return;
    }

    const sql = `
        INSERT INTO customers (first_name, last_name, phone_number)
        VALUES (?, ?, ?)
    `;
    const params = [first_name, last_name, phone_number];

    db.run(sql, params, function (err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                res.status(409).json({ "error": "Phone number already exists." });
            } else {
                res.status(500).json({ "error": err.message });
            }
            return;
        }
        res.status(201).json({
            "message": "Customer created successfully.",
            "data": {
                id: this.lastID,
                first_name,
                last_name,
                phone_number
            }
        });
    });
});

// Oka customer ni teeskunadaniki endpoint
app.get('/api/customers/:id', (req, res) => {
    const { id } = req.params;

    const sql = `SELECT * FROM customers WHERE id = ?`;
    const params = [id];

    db.get(sql, params, (err, row) => {
        if (err) {
            res.status(500).json({ "error": err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ "message": "Customer not found." });
            return;
        }
        res.status(200).json({
            "message": "Success",
            "data": row
        });
    });
});

// PUT a customer to update details
app.put('/api/customers/:id', (req, res) => {
    const { id } = req.params;
    const { first_name, last_name, phone_number } = req.body;

    // Validation
    if (!first_name || !last_name || !phone_number) {
        res.status(400).json({ "error": "All fields are required." });
        return;
    }

    const sql = `
        UPDATE customers 
        SET first_name = ?, last_name = ?, phone_number = ?
        WHERE id = ?
    `;
    const params = [first_name, last_name, phone_number, id];

    db.run(sql, params, function (err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                res.status(409).json({ "error": "Phone number already exists." });
            } else {
                res.status(500).json({ "error": err.message });
            }
            return;
        }
        res.status(200).json({
            "message": "Customer updated successfully.",
            "data": {
                id: Number(id),
                first_name,
                last_name,
                phone_number
            }
        });
    });
});

// DELETE a customer by ID
app.delete('/api/customers/:id', (req, res) => {
    const { id } = req.params;
    
    const sql = `DELETE FROM customers WHERE id = ?`;
    const params = [id];

    db.run(sql, params, function(err) {
        if (err) {
            res.status(500).json({ "error": err.message });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ "message": "Customer not found." });
            return;
        }
        res.status(200).json({
            "message": "Customer deleted successfully.",
            "changes": this.changes
        });
    });
});

// POST a new address for a specific customer
app.post('/api/customers/:id/addresses', (req, res) => {
    const { id } = req.params;
    const { address_details, city, state, pin_code } = req.body;

    // Validation
    if (!address_details || !city || !state || !pin_code) {
        res.status(400).json({ "error": "All fields are required." });
        return;
    }

    const sql = `
        INSERT INTO addresses (customer_id, address_details, city, state, pin_code)
        VALUES (?, ?, ?, ?, ?)
    `;
    const params = [id, address_details, city, state, pin_code];

    db.run(sql, params, function (err) {
        if (err) {
            res.status(500).json({ "error": err.message });
            return;
        }
        res.status(201).json({
            "message": "Address added successfully.",
            "data": {
                id: this.lastID,
                customer_id: Number(id),
                address_details,
                city,
                state,
                pin_code
            }
        });
    });
});

// GET all addresses for a specific customer
app.get('/api/customers/:id/addresses', (req, res) => {
    const { id } = req.params;

    const sql = `SELECT * FROM addresses WHERE customer_id = ?`;
    const params = [id];

    db.all(sql, params, (err, rows) => {
        if (err) {
            res.status(500).json({ "error": err.message });
            return;
        }
        res.status(200).json({
            "message": "Success",
            "data": rows
        });
    });
});

// PUT an address to update its details
app.put('/api/addresses/:addressId', (req, res) => {
    const { addressId } = req.params;
    const { address_details, city, state, pin_code } = req.body;

    // Validation
    if (!address_details || !city || !state || !pin_code) {
        res.status(400).json({ "error": "All fields are required." });
        return;
    }

    const sql = `
        UPDATE addresses 
        SET address_details = ?, city = ?, state = ?, pin_code = ?
        WHERE id = ?
    `;
    const params = [address_details, city, state, pin_code, addressId];

    db.run(sql, params, function (err) {
        if (err) {
            res.status(500).json({ "error": err.message });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ "message": "Address not found." });
            return;
        }
        res.status(200).json({
            "message": "Address updated successfully.",
            "data": {
                id: Number(addressId),
                address_details,
                city,
                state,
                pin_code
            }
        });
    });
});

// DELETE an address by ID
app.delete('/api/addresses/:addressId', (req, res) => {
    const { addressId } = req.params;
    
    const sql = `DELETE FROM addresses WHERE id = ?`;
    const params = [addressId];

    db.run(sql, params, function(err) {
        if (err) {
            res.status(500).json({ "error": err.message });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ "message": "Address not found." });
            return;
        }
        res.status(200).json({
            "message": "Address deleted successfully.",
            "changes": this.changes
        });
    });
});

// Server  start 
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});