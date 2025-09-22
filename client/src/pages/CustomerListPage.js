import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const CustomerListPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get('http://localhost:5000/api/customers')
      .then(response => {
        setCustomers(response.data.data);
        setLoading(false);
      })
      .catch(error => {
        console.error('There was an error fetching the customers!', error);
        setError('Failed to fetch customers. Please try again later.');
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading customers...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h1>Customers List</h1>
      {customers.length === 0 ? (
        <p>No customers found. Please add a new customer.</p>
      ) : (
        <ul>
          {customers.map(customer => (
            <li key={customer.id}>
              <Link to={`/customers/${customer.id}`}>
                {customer.first_name} {customer.last_name} ({customer.phone_number})
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CustomerListPage;