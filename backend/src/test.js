import { client } from "./db.js";
// import = mengambil variable client untuk mengatur koneksi database

import {
    addproducts,
    getallproducts,
    getproductbyid,
    updateproduct,
    deleteproduct,
    searchproduct,
    reducestock
} from "../models/product.js";
// import beberapa function sekaligus dari product.js
// ../ = naik satu folder dari src ke backend
// models/ = masuk ke folder models

try {
    await client.connect();
    // connect() = membuka koneksi dengan MongoDB
    // await = menunggu koneksi berhasil sebelum melanjutkan

    console.log("MongoDB connected");


    // ================= CREATE =================

    const id = await addproducts(
        "Test Bear",
        300,
        10,
        "Plushie",
        "A testing bear",
        "/images/bear.jpg"
    );
    // addProduct() = memanggil function yang telah kita buat
    // parameter diberikan sesuai urutan pada deklarasi function
    // const id = menyimpan insertedId yang dikembalikan function
    // agar ID tersebut dapat digunakan untuk testing berikutnya

    console.log("Created ID:", id);


    // ================= READ ALL =================

    const allProducts = await getallproducts();
    // getAllProducts() = mengambil seluruh produk dari database
    // hasilnya disimpan dalam bentuk array

    console.log("All products:", allProducts);


    // ================= READ ONE =================

    const product = await getproductbyid(id);
    // menggunakan ID yang diperoleh ketika membuat Test Bear
    // agar hanya produk tersebut yang diambil

    console.log("Product:", product);


    // ================= UPDATE =================

    const updated = await updateproduct(
        id,
        "Test Bear",
        500,
        20,
        "Plushie",
        "Updated testing bear",
        "/images/bear.jpg"
    );
    // updateProduct() = mengubah informasi produk berdasarkan ID
    // harga berubah dari 300 menjadi 500
    // stok berubah dari 10 menjadi 20

    console.log("Updated:", updated);

    console.log(await getproductbyid(id));
    // memanggil getProductById() langsung di dalam console.log()
    // agar kita bisa memeriksa hasil perubahan tanpa variable baru


    // ================= SEARCH =================

    const search = await searchproduct("bear");
    // memberikan keyword "bear" sebagai parameter pencarian
    // untuk menguji apakah pencarian sebagian nama berhasil

    console.log("Search result:", search);


    // ================= REDUCE STOCK =================

    const reduced = await reducestock(id, 3);
    // memberikan ID dan quantity sebagai parameter
    // untuk mengurangi stok sebanyak 3

    console.log("Stock reduced:", reduced);

    console.log(await getproductbyid(id));
    // stok seharusnya berubah dari 20 menjadi 17


    // ================= INVALID PURCHASE =================

    const invalid = await reducestock(id, 100);
    // mencoba membeli 100 produk ketika stok hanya 17
    // untuk memastikan validasi stok berfungsi

    console.log("Invalid purchase:", invalid);
    // seharusnya menghasilkan false

    console.log(await getproductbyid(id));
    // memastikan stok tetap 17


    // ================= DELETE =================

    const deleted = await deleteproduct(id);
    // deleteProduct() = menghapus Test Bear berdasarkan ID
    // sehingga data latihan tidak tertinggal di database

    console.log("Deleted:", deleted);

    console.log(await getproductbyid(id));
    // mencari kembali produk yang sudah dihapus
    // seharusnya menghasilkan null

} catch (error) {
    console.error(error.message);
    // menangkap dan menampilkan pesan error

} finally {
    await client.close();
    // menutup koneksi setelah seluruh pengujian selesai
}