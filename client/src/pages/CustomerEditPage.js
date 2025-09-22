import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const CustomerEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState({
    first_name: '',
    last_name: '',
    phone_number: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get(`http://localhost:5000/api/customers/${id}`)
      .then(response => {
        setCustomer(response.data.data);
        setLoading(false);
      })
      .catch(error => {
        console.error('There was an error fetching the customer!', error);
        setError('Failed to load customer data.');
        setLoading(false);
      });
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCustomer(prevCustomer => ({
      ...prevCustomer,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    axios.put(`http://localhost:5000/api/customers/${id}`, customer)
      .then(response => {
        alert(response.data.message);
        navigate(`/customers/${id}`);
      })
      .catch(error => {
        console.error('There was an error updating the customer!', error);
        alert('Failed to update customer.');
      });
  };

  if (loading) return <div>Loading customer data...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h1>Edit Customer</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>First Name:</label>
          <input
            type="text"
            name="first_name"
            value={customer.first_name}
            onChange={handleChange}
          />
        </div>
        <div>
          <label>Last Name:</label>
          <input
            type="text"
            name="last_name"
            value={customer.last_name}
            onChange={handleChange}
          />
        </div>
        <div>
          <label>Phone Number:</label>
          <input
            type="text"
            name="phone_number"
            value={customer.phone_number}
            onChange={handleChange}
          />
        </div>
        <button type="submit">Update Customer</button>
      </form>
      <button onClick={() => navigate(-1)}>Back</button>
    </div>
  );
};

export default CustomerEditPage;