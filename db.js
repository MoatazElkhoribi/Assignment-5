//=================Part 1=====================

/* ┌───────────────┐
│   Musician    │
├───────────────┤
│ PK MusicianID │
│ Name          │
│ Street        │
│ City          │
│ Phone         │
└───────┬───────┘
        │Produces (1:N)
        │
┌───────▼───────┐
│     Album     │
├───────────────┤
│ PK AlbumID    │
│ Title (UQ)    │
│ CopyrightDate│
│ FK MusicianID │
└───────┬───────┘
        │Contains (1:N)
        │
┌───────▼───────┐
│     Song      │
├───────────────┤
│ PK SongTitle  │
│ Author        │
│ FK AlbumID    │
└───────┬───────┘
        │Performs (M:N)
        │
┌───────▼───────┐
│   Musician    │
└───────────────┘


┌───────────────┐        Plays (M:N)        ┌───────────────┐
│   Musician    │──────────────────────────│  Instrument   │
├───────────────┤                          ├───────────────┤
│ PK MusicianID │                          │ PK Name       │
│ Name          │                          │ MusicalKey    │
└───────────────┘                          └───────────────┘
 */

//===========================Part 2======================

/* ┌─────────────────────────────────────┐
│               User                  │
├─────────────────────────────────────┤
│  id          (PK, AUTO_INCREMENT)   │
│  userName    (UNIQUE)               │
│  firstName                           │
│  lastName                            │
│  email       (UNIQUE)               │
│  phone       (UNIQUE)               │
│  password                            │
│  role                                │
└────────────────┬────────────────────┘
                 │ 1
                 │
                 │ owns (1:n)
                 ▼
┌─────────────────────────────────────┐
│              Product                │
├─────────────────────────────────────┤
│  id          (PK, AUTO_INCREMENT)   │
│  name                                │
│  price                               │
│  stock                               │
│  store                               │
│  isDeleted                           │
│  user_id     (FK → User.id)         │
└─────────────────────────────────────┘ */

//========================Part 3==============================


/* const mysql = require('mysql2/promise');

class RetailStoreDB {
    constructor() {
        this.pool = mysql.createPool({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'retail_store',
            waitForConnections: true,
            connectionLimit: 10
        });
    }

    async executeQuery(sql, params = []) {
        try {
            const [rows] = await this.pool.query(sql, params);
            return rows;
        } catch (error) {
            console.error('Query Error:', error);
            throw error;
        }
    }

    async initializeDatabase() {
        const queries = [
            // 1. Create Tables
            `CREATE DATABASE IF NOT EXISTS retail_store`,
            `USE retail_store`,
            `CREATE TABLE IF NOT EXISTS Suppliers (
                SupplierID INT PRIMARY KEY AUTO_INCREMENT,
                SupplierName VARCHAR(100) NOT NULL,
                ContactNumber TEXT
            )`,
            `CREATE TABLE IF NOT EXISTS Products (
                ProductID INT PRIMARY KEY AUTO_INCREMENT,
                ProductName TEXT,
                Price DECIMAL(10,2),
                StockQuantity INT,
                SupplierID INT,
                FOREIGN KEY (SupplierID) REFERENCES Suppliers(SupplierID)
            )`,
            `CREATE TABLE IF NOT EXISTS Sales (
                SaleID INT PRIMARY KEY AUTO_INCREMENT,
                ProductID INT NOT NULL,
                QuantitySold INT NOT NULL,
                SaleDate DATE,
                FOREIGN KEY (ProductID) REFERENCES Products(ProductID)
            )`,
            
            // 2. Add Category Column
            `ALTER TABLE Products ADD COLUMN Category VARCHAR(50)`,
            
            // 3. Remove Category Column
            `ALTER TABLE Products DROP COLUMN Category`,
            
            // 4. Change ContactNumber
            `ALTER TABLE Suppliers MODIFY COLUMN ContactNumber VARCHAR(15)`,
            
            // 5. Add NOT NULL constraint
            `ALTER TABLE Products MODIFY COLUMN ProductName VARCHAR(100) NOT NULL`,
            
            // 6a. Insert Supplier
            `INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES ('FreshFoods', '01001234567')`,
            
            // 6b. Insert Products
            `INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) 
             SELECT 'Milk', 15.00, 50, SupplierID FROM Suppliers WHERE SupplierName = 'FreshFoods'`,
            `INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) 
             SELECT 'Bread', 10.00, 30, SupplierID FROM Suppliers WHERE SupplierName = 'FreshFoods'`,
            `INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) 
             SELECT 'Eggs', 20.00, 40, SupplierID FROM Suppliers WHERE SupplierName = 'FreshFoods'`,
            
            // 6c. Insert Sale
            `INSERT INTO Sales (ProductID, QuantitySold, SaleDate) 
             SELECT ProductID, 2, '2025-05-20' FROM Products WHERE ProductName = 'Milk'`,
            
            // 7. Update Bread Price
            `UPDATE Products SET Price = 25.00 WHERE ProductName = 'Bread'`,
            
            // 8. Delete Eggs
            `DELETE FROM Products WHERE ProductName = 'Eggs'`
        ];

        for (const query of queries) {
            await this.executeQuery(query);
        }
        
        console.log('Database initialized successfully!');
    }

    async getAllQueries() {
        const results = {};
        
        // 9. Total quantity sold per product
        results.totalQuantitySold = await this.executeQuery(`
            SELECT p.ProductName, COALESCE(SUM(s.QuantitySold), 0) AS TotalQuantitySold
            FROM Products p
            LEFT JOIN Sales s ON p.ProductID = s.ProductID
            GROUP BY p.ProductID
        `);

        // 10. Product with highest stock
        results.highestStock = await this.executeQuery(`
            SELECT ProductName, StockQuantity
            FROM Products
            ORDER BY StockQuantity DESC
            LIMIT 1
        `);

        // 11. Suppliers starting with F
        results.suppliersWithF = await this.executeQuery(`
            SELECT * FROM Suppliers 
            WHERE SupplierName LIKE 'F%'
        `);

        // 12. Products never sold
        results.neverSold = await this.executeQuery(`
            SELECT p.ProductName, p.Price, p.StockQuantity
            FROM Products p
            LEFT JOIN Sales s ON p.ProductID = s.ProductID
            WHERE s.SaleID IS NULL
        `);

        // 13. All sales with details
        results.allSales = await this.executeQuery(`
            SELECT s.SaleID, p.ProductName, s.QuantitySold, s.SaleDate
            FROM Sales s
            JOIN Products p ON s.ProductID = p.ProductID
            ORDER BY s.SaleDate DESC
        `);

        return results;
    }
}

// Usage
const db = new RetailStoreDB();

async function runAllQueries() {
    await db.initializeDatabase();
    const results = await db.getAllQueries();
    console.log(JSON.stringify(results, null, 2));
}

runAllQueries();n
const mysql = require('mysql2/promise');
require('dotenv').config();


const pool = mysql.createPool({
    host: 'localhost',
    port: 8889, 
    user: 'root',
    password: 'root', 
    database: 'retail_store',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool;
const pool = require('./database.js');
const fs = require('fs');

async function runAllQueries() {
    const results = {};
    
    try {
        // 9. Total quantity sold per product
        results.query9 = await pool.query(`
            SELECT p.ProductName, COALESCE(SUM(s.QuantitySold), 0) AS TotalQuantitySold
            FROM Products p
            LEFT JOIN Sales s ON p.ProductID = s.ProductID
            GROUP BY p.ProductID, p.ProductName
        `);
        
        // 10. Product with highest stock
        results.query10 = await pool.query(`
            SELECT ProductName, StockQuantity
            FROM Products
            ORDER BY StockQuantity DESC
            LIMIT 1
        `);
        
        // 11. Suppliers with names starting with 'F'
        results.query11 = await pool.query(`
            SELECT * FROM Suppliers 
            WHERE SupplierName LIKE 'F%'
        `);
        
        // 12. Products never sold
        results.query12 = await pool.query(`
            SELECT p.ProductName, p.Price, p.StockQuantity
            FROM Products p
            LEFT JOIN Sales s ON p.ProductID = s.ProductID
            WHERE s.SaleID IS NULL
        `);
        
        // 13. All sales with product name and date
        results.query13 = await pool.query(`
            SELECT s.SaleID, p.ProductName, s.QuantitySold, s.SaleDate
            FROM Sales s
            JOIN Products p ON s.ProductID = p.ProductID
            ORDER BY s.SaleDate DESC
        `);
        
        
        fs.writeFileSync('results.json', JSON.stringify(results, null, 2));
        console.log('✅ All queries executed successfully!');
        console.log('📁 Results saved to results.json');
        
        
        console.log('\n📊 RESULTS:');
        console.log('====================');
        console.log('Query 9 - Total quantity sold per product:');
        console.log(results.query9[0]);
        
        console.log('\nQuery 10 - Product with highest stock:');
        console.log(results.query10[0]);
        
        console.log('\nQuery 11 - Suppliers starting with F:');
        console.log(results.query11[0]);
        
        console.log('\nQuery 12 - Products never sold:');
        console.log(results.query12[0]);
        
        console.log('\nQuery 13 - All sales with details:');
        console.log(results.query13[0]);
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}


runAllQueries(); */