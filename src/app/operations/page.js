'use client'
import React, { useState, useEffect } from "react";
import axios from "axios";

export default function StockManager() {
  const [stocks, setStocks] = useState([]);
  const [stockName, setStockName] = useState("");
  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(false); // Loader state
  const [message, setMessage] = useState("");

  const baseURL = "http://localhost:5000";

  // Fetch all stocks
  const fetchStocks = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${baseURL}/stocks`);
      setStocks(response.data.stocks);
    } catch (error) {
      setMessage("Failed to fetch stocks.");
    } finally {
      setLoading(false);
    }
  };

  // Add a new stock
  const addStock = async () => {
    if (!stockName || !price) {
      setMessage("Stock name and price are required.");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${baseURL}/stock`, {
        stock_name: stockName,
        price: parseFloat(price),
      });
      setMessage("Stock added successfully!");
      fetchStocks(); // Refresh stocks
    } catch (error) {
      setMessage("Failed to add stock.");
    } finally {
      setLoading(false);
    }
  };

  // Delete a stock
  const deleteStock = async (id) => {
    setLoading(true);
    try {
      await axios.delete(`${baseURL}/stock/${id}`);
      setMessage("Stock deleted successfully!");
      fetchStocks(); // Refresh stocks
    } catch (error) {
      setMessage("Failed to delete stock.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStocks();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center p-5">
      <h1 className="text-3xl font-bold mb-4">Stock Manager</h1>

      {/* Loader */}
      {loading && (
        <div className="flex items-center justify-center mb-4">
          <div className="loader border-t-4 border-blue-500 rounded-full w-10 h-10 animate-spin"></div>
        </div>
      )}

      {/* Display message */}
      {message && <div className="text-red-500 mb-4">{message}</div>}

      {/* Add Stock Form */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6 w-full max-w-md">
        <h2 className="text-xl font-semibold mb-2">Add Stock</h2>
        <input
          type="text"
          placeholder="Stock Name"
          value={stockName}
          onChange={(e) => setStockName(e.target.value)}
          className="w-full p-2 border rounded mb-2"
        />
        <input
          type="number"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-full p-2 border rounded mb-2"
        />
        <button
          onClick={addStock}
          className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
        >
          Add Stock
        </button>
      </div>

      {/* Stock List */}
      <div className="bg-white p-4 rounded-lg shadow-md w-full max-w-lg">
        <h2 className="text-xl font-semibold mb-2">Stock List</h2>
        {stocks.length === 0 ? (
          <p className="text-gray-500">No stocks available.</p>
        ) : (
          <ul>
            {stocks.map((stock) => (
              <li
                key={stock.id}
                className="flex justify-between items-center mb-2 p-2 border rounded"
              >
                <div>
                  <p className="font-medium">{stock.stock_name}</p>
                  <p className="text-gray-500">${stock.price}</p>
                </div>
                <button
                  onClick={() => deleteStock(stock.id)}
                  className="text-red-500 hover:underline"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
