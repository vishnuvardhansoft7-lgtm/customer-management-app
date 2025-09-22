import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import CustomerListPage from './pages/CustomerListPage';
import CustomerViewPage from './pages/CustomerViewPage';
import CustomerEditPage from './pages/CustomerEditPage'; 
import AddressEditPage from './pages/AddressEditPage';
import AddressAddPage from './pages/AddressAddPage';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<CustomerListPage />} />
        <Route path="/customers/:id" element={<CustomerViewPage />} />
        <Route path="/customers/edit/:id" element={<CustomerEditPage />} />
         <Route path="/customers/:customerId/addresses/edit/:addressId" element={<AddressEditPage />} />
         <Route path="/customers/:id/addresses/add" element={<AddressAddPage />} /> 
      </Routes>
    </Router>
  );
}


export default App;