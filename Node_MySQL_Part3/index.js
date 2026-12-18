const db = require("./db");

async function main() {
  try {
    const [supplierResult] = await db.execute(
      "INSERT INTO suppliers (supplierName, contactNumber) VALUES (?, ?)",
      ["FreshFoods", "01001234567"]
    );
    const supplierId = supplierResult.insertId;

    const products = [
      ["Milk", 15.00, 50, supplierId],
      ["Bread", 10.00, 30, supplierId],
      ["Eggs", 20.00, 40, supplierId]
    ];

    for (const product of products) {
      await db.execute(
        "INSERT INTO products (productName, price, stockQuantity, supplierID, category) VALUES (?, ?, ?, ?, '')",
        product
      );
    }

    const [suppliers] = await db.execute("SELECT * FROM suppliers");
    console.log("\nSuppliers:");
    console.table(suppliers);

    const [productsRows] = await db.execute(`
      SELECT p.productID, p.productName, p.price, p.stockQuantity, s.supplierName
      FROM products p
      JOIN suppliers s ON p.supplierID = s.supplierID
    `);
    console.log("\nProducts:");
    console.table(productsRows);

    const [milk] = await db.execute(
      "SELECT productID FROM products WHERE productName = ? ORDER BY productID DESC LIMIT 1",
      ["Milk"]
    );
    if (milk.length) {
      await db.execute(
        "INSERT INTO sales (productID, quantitySold, saleDate, productName) VALUES (?, ?, ?, ?)",
        [milk[0].productID, 2, "2025-05-20", "Milk"]
      );
    }

    const [sales] = await db.execute(`
      SELECT sa.saleID, p.productName, sa.quantitySold, sa.saleDate
      FROM sales sa
      JOIN products p ON sa.productID = p.productID
    `);
    console.log("\nSales:");
    console.table(sales);
  } catch (error) {
    console.error("Database operation failed:", error);
    process.exitCode = 1;
  } finally {
    await db.end();
  }
}

main();
