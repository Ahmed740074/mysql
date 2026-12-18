const mysql2 = require("mysql2/promise");
const express = require("express")
const dbConfig = require("../db-config");
const PORT = 3000;
const pool = mysql2.createPool(dbConfig);
 
const app = express();

app.use(express.json());
// add product
app.post('/products',async (req,res,next)=>{
const {  productName, price, stockQuantity, supplierID} =req.body
  const [result] =await  pool.execute('INSERT INTO products (productID, productName, price, stockQuantity, supplierID) VALUES (?,?,?,?,?); ',
        [null, productName, price, stockQuantity, supplierID]);
    if(result.affectedRows > 0){
        return res.status(201).json({message:"product Add successfully"})
    }else{
        return res.status(400).json({message:"product Add Erorr"});

    }
});
// All product
app.get('/products',async (req,res,next)=>{
  const [result] =await  pool.execute("SELECT * FROM products");
    
        return res.status(202).json({products:result});

    
});
// watch one product
app.get('/products/:id',async (req,res,next)=>{
    const id = Number(req.params.id)
  const [result] =await  pool.execute("SELECT * FROM products WHERE productID=?",[id]);
    
        return res.status(202).json({product:result});

    
});

// product one Update
app.patch('/products/:id',async (req,res,next)=>{
const id = Number(req.params.id)

const {  productName, price, stockQuantity} =req.body
  const [result] =await  pool.execute('UPDATE products SET productName =?, price =?, stockQuantity =? WHERE products.productID = ?;',
        [ productName, price, stockQuantity , id]);
    if(result.affectedRows > 0){
        return res.status(201).json({message:"product Updated successfully"})
    }else{
        return res.status(400).json({message:"product Update Erorr"});

    }
});

app.delete('/products/:id',async (req,res,next)=>{
const id = Number(req.params.id)
  const [result] =await  pool.execute('DELETE FROM products WHERE productID = ?;',[id]);

    if(result.affectedRows > 0){
        return res.status(201).json({message:"product Deleted successfully"})
    }else{
        return res.status(400).json({message:"product Deleted Erorr"});

    } 
});

// add supplier
app.post('/suppliers',async (req,res,next)=>{
const {  supplierName ,contactNumber} =req.body
  const [result] =await  pool.execute('INSERT INTO suppliers (supplierID, supplierName, contactNumber) VALUES (?,?,?); ',
        [null, supplierName ,contactNumber]);
    if(result.affectedRows > 0){
        return res.status(201).json({message:"supplier Add successfully"})
    }else{
        return res.status(400).json({message:"supplier Add Erorr"});

    }
});

// watch All supplier
app.get('/suppliers',async (req,res,next)=>{
  const [result] =await  pool.execute('SELECT * FROM suppliers');
        return res.status(201).json({suppliers:result})
    
});
// update one supplier
app.patch('/suppliers/:id',async (req,res,next)=>{
    const id = Number(req.params.id)
const {  supplierName ,contactNumber} =req.body
  const [result] =await  pool.execute('UPDATE suppliers SET supplierName=? ,contactNumber=? WHERE supplierID=? ',
        [ supplierName ,contactNumber, id]);
    if(result.affectedRows > 0){
        return res.status(201).json({message:"supplier Updated successfully"})
    }else{
        return res.status(400).json({message:"supplier Updated Erorr"});

    }
});

// delete one supplier
app.delete('/suppliers/:id',async (req,res,next)=>{
    const id = Number(req.params.id)

  const [result] =await  pool.execute('delete from suppliers WHERE supplierID=? ',[id]);
    if(result.affectedRows > 0){
        return res.status(201).json({message:"supplier Deleted successfully"})
    }else{
        return res.status(400).json({message:"supplier Deleted Erorr"});

    }
});

// sign up sale
app.post('/sales', async(req,res,next)=>{
    const { productID, quantitySold, saleDate} =req.body
  const [result] =await  pool.execute(
    `INSERT INTO sales (saleID, productID, productName, quantitySold, saleDate)
     SELECT NULL, ?, productName, ?, ?
     FROM products
     WHERE productID = ?;`,
        [productID, quantitySold, saleDate, productID]);
    if(result.affectedRows > 0){
        await pool.execute('Update products SET stockQuantity = stockQuantity - ? WHERE productID =?',
            [quantitySold,productID]
        )
        return res.status(201).json({message:"sales Add successfully"})
    }else{
        return res.status(400).json({message:"sales Add Erorr"});

    }
})

// watch All sales
app.get('/sales', async(req,res,next)=>{
  const [result] =await  pool.execute('SELECT * FROM sales');
        return res.status(201).json({sales:result}) 
});

// add productName to sales and copy it from products
app.post('/addProductNameToSales', async(req,res,next)=>{
    await pool.execute(
        'ALTER TABLE sales ADD COLUMN productName VARCHAR(50);'
    );

    await pool.execute(
        `UPDATE sales
         INNER JOIN products ON sales.productID = products.productID
         SET sales.productName = products.productName;`
    );

    return res.status(201).json({
        message:"productName added to sales successfully"
    });
});

// total quantity sold pre product
app.get('/sales/report', async(req,res,next)=>{
    const [rows] = await pool.execute(`
        SELECT
        productName,
        SUM(sales.quantitySold) AS totalQuantitySold
        FROM sales
        GROUP BY productName
        `)

        return res.status(200).json({
            message:"Sales report fetched successfully",
            data:rows
        })
        
})
// watch one sale 
app.get('/sales/:id', async(req,res,next)=>{
    const id = Number(req.params.id);
  const [result] =await  pool.execute('SELECT * FROM sales WHERE saleID =?',[id]);
  if(result.length > 0){
        return res.status(201).json({sales:result}) 
  }else{
        return res.status(404).json({message:'User Not Found'}) 
  }
});

// add columm Category
app.post('/addCategory', async (req,res,next)=>{

    const [result] = await pool.execute('ALTER TABLE products ADD COLUMN category varchar(100) NOT NULL;');
        if(result){
            return res.status(201).json({message:'column added successfully'});
        }else{
            return res.status(400).json({message:'column added error'});

        }
})

// delete columm Ctegory 
app.delete('/deleteCategory',async(req,res,next)=>{

    const [result] = await pool.execute('ALTER TABLE products DROP COLUMN category;');

        if(result){
            return res.status(201).json({message:'column Deleted successfully'});
        }else{
            return res.status(400).json({message:'column Deleted error'});

        }
});
// update Conatct Number;
app.patch('/modifyConatctNumber', async (req,res,next)=>{
    const [result] =await pool.execute(
        'ALTER TABLE suppliers MODIFY COLUMN contactNumber VARCHAR(15);');
        if(result){
            return res.status(200).json({message:"Column modify Successfully"});
        }else{
            return res.status(400).json({message:"Column modify Error"});
        }
})

// product name not Null
app.patch('/productNameNotNull',async (req,res,next)=>{
    const [result] = await pool.execute(
        'ALTER TABLE products MODIFY productName VARCHAR(50) NOT NULL'    
    );
    if(result){
            return res.status(200).json({message:"productName is modify Successfully"});
    }else{
            return res.status(400).json({message:"productName is modify Error"});
    }
})

// seed add suppliers and prudect and sales
app.post('/seed',async (req,res,next)=>{
    const [supplierResult] = await pool.execute(
        'INSERT INTO suppliers (supplierID,supplierName,contactNumber) VALUES(?,?,?)',[null,'freshFoods','01001324567']);
        const supplierID = supplierResult.insertId;

    const [milkResult] = await pool.execute(
        'INSERT INTO products (productID,productName,price,stockQuantity,supplierID) VALUES(?,?,?,?,?)'
        ,[null , 'Milk' , 15.0 , 50 ,supplierID]);

    await pool.execute(
        'INSERT INTO products (productID,productName,price,stockQuantity,supplierID) VALUES(?,?,?,?,?)'
        ,[null , 'Bread' , 10.0 , 30 ,supplierID]);

    await pool.execute(
        'INSERT INTO products (productID,productName,price,stockQuantity,supplierID) VALUES(?,?,?,?,?)'
        ,[null , 'Eggs' , 20.0 , 40 ,supplierID]);
    const milkID = milkResult.insertId;

    const [saleRsult] = await pool.execute(
        `INSERT INTO sales (saleID, productID, productName, quantitySold, saleDate)
         SELECT NULL, ?, productName, ?, ?
         FROM products
         WHERE productID = ?`
        ,[milkID , 2 , '2025-05-20', milkID]);
        
    if(saleRsult.affectedRows>0){
        await pool.execute(
        'UPDATE products SET stockQuantity = stockQuantity - ? WHERE productID = ?'
        ,[ 2 , milkID ]);
        return res.status(201).json({
            message:"Seed date added successfully",
            supplierID,
            milkID,
        })
    }else{
       return res.status(401).json({message:"Seed date Error"}) 
    }    
})

// API update Bread;
app.patch('/updateBreade', async(req,res,next)=>{
  const [result] =await  pool.execute('UPDATE products SET price =?  WHERE productName = ?', [ 25.00, 'Bread']);
    if(result.affectedRows > 0){
        return res.status(201).json({message:"Breade Updated successfully"})
    }else{
        return res.status(400).json({message:"Breade Update Erorr"});

    } 
})
// delete Eggs 
app.delete('/deleteEggs',async(req,res,next)=>{
const [result] =await  pool.execute(' DELETE FROM Products WHERE ProductName = ?',
        ['Eggs']);
    if(result.affectedRows > 0){
        return res.status(201).json({message:"Eggs deleted successfully"})
    }else{
        return res.status(400).json({message:"Eggs deleted Erorr"});

    } 
});

// highest Stock product;
app.get('/productsStock', async(req,res,next)=>{
    const [rows] = await pool.execute(
        'SELECT * FROM products ORDER BY stockQuantity DESC LIMIT 1'
    );
    return res.status(200).json({
        message:"highest Stock product",
        data:rows[0]||null,
    }); 
    
});
// suppliers starting with f,
app.get('/suppliersStartWithF',async(req,res,next)=>{
    const [rows] = await pool.execute(
        'SELECT * FROM suppliers WHERE supplierName LIKE ?',['f%']
    );
    return res.status(200).json({
        message:"suppliers starting with f",
        data: rows
    })
});

// products never sold
app.get('/productsNeverSold', async (req, res, next) => {
  const [rows] = await pool.execute(
    'SELECT * FROM products WHERE productID NOT IN (SELECT productID FROM sales WHERE productID IS NOT NULL)'
  );

  return res.status(200).json({
    message: 'Products never sold',
    data: rows,
  });
})

// all sales product name;
app.get('/salesDetails',async(req,res)=>{
    const [rows] = await pool.execute(`
        SELECT 
        products.productName,
        sales.quantitySold,
        sales.saleDate
        FROM sales
        JOIN products ON sales.productID = products.productID
`)
return res.status(200).json({
    message:"Sales details",
    data: rows
})
})

// add admi or user
app.post('/adminCreateUser', async (req, res, next) => {
  await pool.execute(
    "CREATE USER IF NOT EXISTS 'store_manager'@'localhost' IDENTIFIED BY 'Manager@123'",

  );
  return res.status(201).json({ message: 'User created' });
});

// admin grand basic
app.post('/adminGrantBasic', async (req, res, next) => {
  await pool.execute(
    "GRANT SELECT, INSERT, UPDATE ON store_db.* TO 'store_manager'@'localhost'"
  );
  await pool.execute('FLUSH PRIVILEGES');
  return res.status(200).json({ message: 'Privileges granted' });
}); 

// admin Revoke Update
app.post('/adminRevokeUpdate', async (req, res, next) => {
  await pool.execute(
    "REVOKE UPDATE ON store_db.* FROM 'store_manager'@'localhost'"
  );
  await pool.execute('FLUSH PRIVILEGES');
  return res.status(200).json({ message: 'UPDATE revoked' });
});
// admin Grant Delete Sales
app.post('/adminGrantDeleteSales', async (req, res, next) => {
  await pool.execute(
    "GRANT DELETE ON store_db.sales TO 'store_manager'@'localhost'"
  );
  await pool.execute('FLUSH PRIVILEGES');
  return res.status(200).json({ message: 'DELETE granted on sales' });
});


app.listen(PORT,()=>{
    console.log(`srever is runing in ${PORT}`); 
    
})