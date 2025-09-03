
import React, { useState, useEffect } from "react";
import { Card, CardContent } from "./components/ui/card";
import { Button } from "./components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./components/ui/tabs";

export default function App() {
  const [activeTab, setActiveTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [form, setForm] = useState({ id: null, name: "", price: "", brand: "", image: null });
  const [brandForm, setBrandForm] = useState({ id: null, name: "" });
  const [currentPage, setCurrentPage] = useState(1);
  const [viewProduct, setViewProduct] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [confirmDeleteBrand, setConfirmDeleteBrand] = useState(null);
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [sortOption, setSortOption] = useState("none");
  const [filterBrand, setFilterBrand] = useState("all");
  const itemsPerPage = 6;

  // Load from localStorage
  useEffect(() => {
    const storedProducts = JSON.parse(localStorage.getItem("products")) || [];
    const storedBrands = JSON.parse(localStorage.getItem("brands")) || [];
    setProducts(storedProducts);
    setBrands(storedBrands);
  }, []);

  // Persist
  useEffect(() => {
    localStorage.setItem("products", JSON.stringify(products));
  }, [products]);
  useEffect(() => {
    localStorage.setItem("brands", JSON.stringify(brands));
  }, [brands]);

  // Handlers
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") setForm({ ...form, image: files[0] });
    else setForm({ ...form, [name]: value });
  };
  const handleBrandChange = (e) => setBrandForm({ ...brandForm, name: e.target.value });

  // Product submit
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.brand || (!form.image && !form.id)) return;
    if (form.id) {
      setProducts(products.map(p => p.id === form.id ? {
        ...p,
        name: form.name,
        price: parseFloat(form.price).toFixed(2),
        brand: form.brand,
        image: form.image instanceof File ? URL.createObjectURL(form.image) : p.image
      } : p));
      setToast("Product updated");
    } else {
      const newProduct = {
        id: Date.now(),
        name: form.name,
        price: parseFloat(form.price).toFixed(2),
        brand: form.brand,
        image: URL.createObjectURL(form.image),
      };
      setProducts([newProduct, ...products]);
      setToast("Product added");
    }
    setForm({ id: null, name: "", price: "", brand: "", image: null });
    e.target.reset();
    setTimeout(() => setToast(""), 2000);
  };

  // Brand submit
  const handleBrandSubmit = (e) => {
    var brandId = "";
    e.preventDefault();
    if (!brandForm.name) return;
    if (brandForm.id) {
      setBrands(brands.map(c => c.id === brandForm.id ? { ...c, name: brandForm.name } : c));
      setToast("Brand updated");
    } else {
      const brandBody = {
        brandName: brandForm.name
      }
      const url = "http://localhost:4000/brand";
      fetch(url,{
        method: 'POST',
        headers: {
          'Content-Type' : "application/json"
        },
        body: JSON.stringify(brandBody)
      }).then(response => response.json())
      .then(body => console.log(body))
      .catch(response =>{
        console.log("Error Occurred : ", response);
      });
      
      const newBrand = { id: Date.now(), name: brandForm.name };

      setBrands([newBrand, ...brands]);
      setToast("Brand added");
    }
    setBrandForm({ id: null, name: "" });
    setTimeout(() => setToast(""), 2000);
  };

  // Edit/Delete Brand
  const handleEditBrand = (cat) => setBrandForm({ id: cat.id, name: cat.name });
  const handleDeleteRequestBrand = (cat) => setConfirmDeleteBrand(cat);
  const handleDeleteConfirmBrand = () => {
    setBrands(brands.filter(c => c.id !== confirmDeleteBrand.id));
    // Optional: also clear that brand from products
    setProducts(products.map(p => p.brand === confirmDeleteBrand.name ? { ...p, brand: "" } : p));
    setConfirmDeleteBrand(null);
    setToast("Brand deleted");
    setTimeout(() => setToast(""), 2000);
  };

  // Product edit/view/delete
  const handleEdit = (p) => setForm({ id: p.id, name: p.name, price: p.price, brand: p.brand, image: p.image });
  const handleView = (p) => setViewProduct(p);
  const handleDeleteRequest = (p) => setConfirmDelete(p);
  const handleDeleteConfirm = () => {
    setProducts(products.filter(p => p.id !== confirmDelete.id));
    setConfirmDelete(null);
    setToast("Product deleted");
    setTimeout(() => setToast(""), 2000);
  };

  // Filter/sort/pagination
  const filtered = products
    .filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
    .filter(p => filterBrand === "all" || p.brand === filterBrand);

  const sorted = [...filtered].sort((a, b) => {
    if (sortOption === "name") return a.name.localeCompare(b.name);
    if (sortOption === "price") return parseFloat(a.price) - parseFloat(b.price);
    return 0;
  });

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentItems = sorted.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(sorted.length / itemsPerPage);
  const allBrands = ["all", ...brands.map(c => c.name)];

  return (
    <div className="min-h-screen bg-gray-100 p-6 relative">
      <h1 className="text-3xl font-bold mb-6 text-center">📦 Inventory Manager</h1>

      {toast && (
        <div className="fixed top-5 right-5 bg-green-600 text-white px-4 py-2 rounded-2xl shadow-lg">
          {toast}
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="products" onValueChange={setActiveTab}>Products</TabsTrigger>
          <TabsTrigger value="brands" onValueChange={setActiveTab}>
            Brands ({brands.length})
          </TabsTrigger>
        </TabsList>

        {/* Products Tab */}
        <TabsContent value="products" active={activeTab}>
          {/* Product Form */}
          <form onSubmit={handleSubmit} className="max-w-2xl mx-auto bg-white shadow rounded-2xl p-6 mb-6">
            <h2 className="text-lg font-bold mb-3">Add / Edit Product</h2>
            <div className="grid md:grid-cols-2 gap-3">
              <input type="text" name="name" value={form.name} placeholder="Product Name"
                     className="w-full p-2 border rounded" onChange={handleChange} />
              <input type="number" name="price" value={form.price} placeholder="Price"
                     className="w-full p-2 border rounded" onChange={handleChange} />
              <select name="brand" value={form.brand} className="w-full p-2 border rounded" onChange={handleChange}>
                <option value="">Select Brand</option>
                {brands.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              <input type="file" name="image" accept="image/*" className="w-full" onChange={handleChange} />
            </div>
            <Button type="submit" className="w-full mt-4">{form.id ? "Update Product" : "Add Product"}</Button>
          </form>

          {/* Search/Sort/Filter BELOW the form */}
          <div className="max-w-2xl mx-auto flex gap-3 mb-6">
            <input type="text" placeholder="Search products..." value={search}
                   onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                   className="flex-1 p-2 border rounded" />
            <select value={sortOption} onChange={(e) => setSortOption(e.target.value)} className="p-2 border rounded">
              <option value="none">Sort</option>
              <option value="name">Name</option>
              <option value="price">Price</option>
            </select>
            <select value={filterBrand} onChange={(e) => { setFilterBrand(e.target.value); setCurrentPage(1); }}
                    className="p-2 border rounded">
              {allBrands.map((c, i) => <option key={i} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Product List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {currentItems.map((product) => (
              <Card key={product.id} className="shadow-md">
                <CardContent>
                  <img src={product.image} alt={product.name} className="h-40 w-full object-cover rounded mb-2" />
                  <h2 className="font-semibold">{product.name}</h2>
                  <p className="text-gray-600">₹{product.price}</p>
                  <p className="text-sm text-gray-500">Brand: {product.brand || "—"}</p>
                  <div className="flex gap-2 mt-2">
                    <Button variant="outline" onClick={() => handleView(product)}>View</Button>
                    <Button onClick={() => handleEdit(product)}>Edit</Button>
                    <Button variant="destructive" onClick={() => handleDeleteRequest(product)}>Delete</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {sorted.length > itemsPerPage && (
            <div className="flex justify-center mt-6 space-x-2">
              {Array.from({ length: totalPages }, (_, i) => (
                <Button key={i} variant={currentPage === i + 1 ? "default" : "outline"} onClick={() => setCurrentPage(i + 1)}>
                  {i + 1}
                </Button>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Brands Tab */}
        <TabsContent value="brands" active={activeTab}>
          <div className="max-w-xl mx-auto bg-white shadow rounded-2xl p-6 mb-6">
            <h2 className="text-lg font-bold mb-3">Add / Edit Brand</h2>
            <form onSubmit={handleBrandSubmit} className="flex gap-2">
              <input type="text" placeholder="Brand Name" value={brandForm.name}
                     onChange={handleBrandChange} className="flex-1 p-2 border rounded" />
              <Button type="submit">{brandForm.id ? "Update" : "Add"}</Button>
            </form>
          </div>

          {brands.length > 0 && (
            <div className="max-w-xl mx-auto bg-white shadow rounded-2xl p-6">
              <h3 className="font-semibold mb-3">Brands</h3>
              <ul className="space-y-2">
                {brands.map((cat) => (
                  <li key={cat.id} className="flex items-center justify-between border-b pb-2">
                    <span>{cat.name}</span>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => handleEditBrand(cat)}>Edit</Button>
                      <Button variant="destructive" onClick={() => handleDeleteRequestBrand(cat)}>Delete</Button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* View Modal */}
      {viewProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-2xl shadow-lg w-96">
            <img src={viewProduct.image} alt={viewProduct.name} className="h-48 w-full object-cover rounded mb-3" />
            <h2 className="text-xl font-bold mb-2">{viewProduct.name}</h2>
            <p className="text-gray-600 mb-1">₹{viewProduct.price}</p>
            <p className="text-gray-600 mb-4">Brand: {viewProduct.brand || "—"}</p>
            <Button className="w-full" onClick={() => setViewProduct(null)}>Close</Button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modals */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-2xl shadow-lg w-96 text-center">
            <h2 className="text-xl font-bold mb-4">Are you sure?</h2>
            <p className="mb-4">Delete <strong>{confirmDelete.name}</strong>?</p>
            <div className="flex gap-3 justify-center">
              <Button variant="destructive" onClick={handleDeleteConfirm}>Yes, Delete</Button>
              <Button variant="outline" onClick={() => setConfirmDelete(null)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteBrand && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-2xl shadow-lg w-96 text-center">
            <h2 className="text-xl font-bold mb-4">Delete Brand?</h2>
            <p className="mb-4">This will not remove products, but will clear this brand from them.</p>
            <div className="flex gap-3 justify-center">
              <Button variant="destructive" onClick={handleDeleteConfirmBrand}>Yes, Delete</Button>
              <Button variant="outline" onClick={() => setConfirmDeleteBrand(null)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
