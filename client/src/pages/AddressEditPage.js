import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const AddressEditPage = () => {
  const { customerId, addressId } = useParams();
  const navigate = useNavigate();
  const [address, setAddress] = useState({
    address_details: '',
    city: '',
    state: '',
    pin_code: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get(`http://localhost:5000/api/addresses/${addressId}`)
      .then(response => {
        setAddress(response.data.data);
        setLoading(false);
      })
      .catch(error => {
        console.error('There was an error fetching the address!', error);
        setError('Failed to load address data.');
        setLoading(false);
      });
  }, [addressId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAddress(prevAddress => ({
      ...prevAddress,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    axios.put(`http://localhost:5000/api/addresses/${addressId}`, address)
      .then(response => {
        alert(response.data.message);
        navigate(`/customers/${customerId}`);
      })
      .catch(error => {
        console.error('There was an error updating the address!', error);
        alert('Failed to update address.');
      });
  };

  if (loading) return <div>Loading address data...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h1>Edit Address</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Address Details:</label>
          <input
            type="text"
            name="address_details"
            value={address.address_details}
            onChange={handleChange}
          />
        </div>
        <div>
          <label>City:</label>
          <input
            type="text"
            name="city"
            value={address.city}
            onChange={handleChange}
          />
        </div>
        <div>
          <label>State:</label>
          <input
            type="text"
            name="state"
            value={address.state}
            onChange={handleChange}
          />
        </div>
        <div>
          <label>Pin Code:</label>
          <input
            type="text"
            name="pin_code"
            value={address.pin_code}
            onChange={handleChange}
          />
        </div>
        <button type="submit">Update Address</button>
      </form>
      <button onClick={() => navigate(-1)}>Back</button>
    </div>
  );
};

export default AddressEditPage;