import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const AddressAddPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [address, setAddress] = useState({
        address_details: '',
        city: '',
        state: '',
        pin_code: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setAddress(prevAddress => ({
            ...prevAddress,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        axios.post(`http://localhost:5000/api/customers/${id}/addresses`, address)
            .then(response => {
                alert(response.data.message);
                navigate(`/customers/${id}`);
            })
            .catch(error => {
                console.error('There was an error adding the address!', error);
                alert('Failed to add address.');
            });
    };

    return (
        <div>
            <h1>Add New Address</h1>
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
                <button type="submit">Add Address</button>
            </form>
            <button onClick={() => navigate(-1)}>Back</button>
        </div>
    );
};

export default AddressAddPage;