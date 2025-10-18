

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const UserRoute = ({ children }) => {
    const location = useLocation();
    const token = localStorage.getItem('token');

    if (!token) {
        // Not logged in, redirect to login page
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    try {
        const decoded = jwtDecode(token);
        // If the user is a doctor, redirect them to their dashboard
        if (decoded.role === 'doctor') {
            return <Navigate to="/doctor/dashboard" replace />;
        }
    } catch (error) {
        console.error("Invalid Token:", error);
        // Token is invalid, redirect to login
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // If token is valid and role is 'user', render the component
    return children;
};

export default UserRoute;