import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const CustomerViewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch customer details
    axios.get(`http://localhost:5000/api/customers/${id}`)
      .then(response => {
        setCustomer(response.data.data);
      })
      .catch(error => {
        console.error('There was an error fetching the customer!', error);
        setError('Failed to fetch customer details.');
      });

    // Fetch addresses for the customer
    axios.get(`http://localhost:5000/api/customers/${id}/addresses`)
      .then(response => {
        setAddresses(response.data.data);
        setLoading(false);
      })
      .catch(error => {
        console.error('There was an error fetching the addresses!', error);
        setError('Failed to fetch addresses.');
        setLoading(false);
      });
  }, [id]);

  const handleDeleteCustomer = () => {
    const confirmation = window.confirm("Are you sure you want to delete this customer?");
    if (confirmation) {
      axios.delete(`http://localhost:5000/api/customers/${id}`)
        .then(response => {
          alert(response.data.message);
          navigate('/'); // Navigate back to the list page
        })
        .catch(error => {
          console.error('There was an error deleting the customer!', error);
          alert('Failed to delete customer.');
        });
    }
  };

  const handleDeleteAddress = (addressId) => {
    const confirmation = window.confirm("Are you sure you want to delete this address?");
    if (confirmation) {
      axios.delete(`http://localhost:5000/api/addresses/${addressId}`)
        .then(response => {
          alert(response.data.message);
          // Remove the deleted address from the state to update the UI
          setAddresses(prevAddresses => prevAddresses.filter(address => address.id !== addressId));
        })
        .catch(error => {
          console.error('There was an error deleting the address!', error);
          alert('Failed to delete address.');
        });
    }
  };

  if (loading) return <div>Loading details...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!customer) return <div>Customer not found.</div>;

  return (
    <div>
      <h1>Customer Details</h1>
      <p><strong>First Name:</strong> {customer.first_name}</p>
      <p><strong>Last Name:</strong> {customer.last_name}</p>
      <p><strong>Phone Number:</strong> {customer.phone_number}</p>
      
      <button onClick={handleDeleteCustomer} style={{ marginRight: '10px' }}>Delete Customer</button>
      <Link to={`/customers/edit/${customer.id}`}>Edit Customer</Link>

      <h3>Addresses</h3>
      <Link to={`/customers/${customer.id}/addresses/add`}>Add New Address</Link> {}
      {addresses.length === 0 ? (
        <p>No addresses found for this customer.</p>
      ) : (
        <ul>
          {addresses.map(address => (
            <li key={address.id}>
              {address.address_details}, {address.city}, {address.state} - {address.pin_code}
              <Link to={`/customers/${customer.id}/addresses/edit/${address.id}`} style={{ marginLeft: '10px' }}>
                Edit
              </Link>
              <button onClick={() => handleDeleteAddress(address.id)} style={{ marginLeft: '10px' }}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
      
      <Link to="/">Back to List</Link>
    </div>
  );
};

export default CustomerViewPage;