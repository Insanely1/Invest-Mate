"use client";
import React, { useState, useEffect } from "react";
import axios from "axios";

const Dashboard2 = () => {
  const [holdings, setHoldings] = useState([]);
  const [stock, setStock] = useState({ symbol: "", quantity: 0 });
  const [portfolioValue, setPortfolioValue] = useState(0);
  const [searchResults, setSearchResults] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [searchTxt, setSearchTxt] = useState("");

  useEffect(() => {
    calculatePortfolioValue();
  }, [holdings]);

  const fetchStockPrice = async (symbol) => {
    const mockStockPrices = {
      AAPL: 145.3,
      MSFT: 292.55,
      TSLA: 870.55,
      AMZN: 3343.0,
    };
    try {
      const price = mockStockPrices[symbol] || 0;
      return price;
    } catch (error) {
      console.error("Error fetching stock price:", error);
      return 0;
    }
  };

  // Mocked response for symbol search
  const searchStockSymbol = async (query) => {
    // Mock stock search results
    const mockSearchResults = [
      { symbol: "AAPL", name: "Apple Inc." },
      { symbol: "MSFT", name: "Microsoft Corp." },
      { symbol: "TSLA", name: "Tesla Inc." },
      { symbol: "AMZN", name: "Amazon.com Inc." },
    ];
    try {
      const results = mockSearchResults.filter((match) =>
        match.name.toLowerCase().includes(query.toLowerCase())
      );
      setSearchResults(results);
    } catch (error) {
      console.error("Error searching stock symbols:", error);
    }
  };

  const calculatePortfolioValue = async () => {
    let totalValue = 0;
    for (const holding of holdings) {
      const price = await fetchStockPrice(holding.symbol);
      totalValue += price * holding.quantity;
    }
    setPortfolioValue(totalValue);
  };

  const addOrUpdateStock = async () => {
    const price = await fetchStockPrice(stock.symbol);
    if (price > 0) {
      const updatedHoldings = [...holdings];
      if (editingIndex !== null) {
        updatedHoldings[editingIndex] = { ...stock, price };
        setEditingIndex(null);
      } else {
        updatedHoldings.push({ ...stock, price });
      }
      setHoldings(updatedHoldings);
      setStock({ symbol: "", quantity: 0 });
    } else {
      alert("Invalid stock symbol or unable to fetch stock price.");
    }
  };

  const editStock = (index) => {
    setStock(holdings[index]);
    setEditingIndex(index);
  };

  const deleteStock = (index) => {
    const updatedHoldings = holdings.filter((_, i) => i !== index);
    setHoldings(updatedHoldings);
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold text-center mb-6">
        Portfolio Dashboard
      </h1>

      {/* Portfolio Metrics */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <h2 className="text-xl font-semibold mb-2">Key Metrics</h2>
        <p>Total Portfolio Value: ${portfolioValue.toFixed(2)}</p>
        {holdings.length > 0 && (
          <p>
            Top Performing Stock:{" "}
            {
              holdings.reduce((prev, current) =>
                prev.price > current.price ? prev : current
              ).symbol
            }
          </p>
        )}
      </div>

      {/* Add Stock Form */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <h2 className="text-xl font-semibold mb-2">
          {editingIndex !== null ? "Edit Stock" : "Add Stock"}
        </h2>
        <div className="flex space-x-4 mb-4">
          <input
            type="text"
            placeholder="Search Stock Symbol"
            className="border p-2 rounded w-full"
            value={searchTxt}
            onChange={(e) => setSearchTxt(e.target.value)}
          />
          <button
            className="bg-blue-500 text-white px-4 py-2 rounded"
            onClick={() => searchStockSymbol(searchTxt)}
          >
            Search
          </button>
        </div>
        {searchResults?.length > 0 && (
          <ul className="bg-gray-100 border rounded p-2 max-h-40 overflow-y-auto">
            {searchResults.map((result, index) => (
              <li
                key={index}
                className={`p-2 hover:bg-blue-100 cursor-pointer ${
                  stock.symbol === result.symbol ? "bg-blue-200" : ""
                }`}
                onClick={() => {
                  setSearchTxt(result.symbol);
                  setStock({ ...stock, symbol: result.symbol });
                }}
              >
                {result.symbol} - {result.name}
              </li>
            ))}
          </ul>
        )}
        <div className="flex space-x-4 mt-4">
          <input
            type="number"
            placeholder="Quantity"
            className="border p-2 rounded w-1/3"
            value={stock.quantity}
            onChange={(e) => setStock({ ...stock, quantity: +e.target.value })}
          />
          <button
            onClick={addOrUpdateStock}
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            {editingIndex !== null ? "Update" : "Add"}
          </button>
        </div>
      </div>

      {/* Holdings Table */}
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-2">Your Holdings</h2>
        <table className="w-full text-left border">
          <thead>
            <tr className="bg-gray-200">
              <th className="p-2 border">Symbol</th>
              <th className="p-2 border">Quantity</th>
              <th className="p-2 border">Price</th>
              <th className="p-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {holdings.map((holding, index) => (
              <tr key={index} className="border-b">
                <td className="p-2 border">{holding.symbol}</td>
                <td className="p-2 border">{holding.quantity}</td>
                <td className="p-2 border">${holding.price.toFixed(2)}</td>
                <td className="p-2 border space-x-2">
                  <button
                    onClick={() => editStock(index)}
                    className="bg-yellow-500 text-white px-2 py-1 rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteStock(index)}
                    className="bg-red-500 text-white px-2 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard2;
