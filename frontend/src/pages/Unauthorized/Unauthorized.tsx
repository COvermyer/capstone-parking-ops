import React from 'react';
import { useNavigate } from 'react-router-dom';

import './Unauthorized.css';

const Unauthorized = () => {
    const navigate = useNavigate();

    return (
        <div className="unauthorized">
            <div className="unauthorized__card">
                <div className="unauthorized__icon">
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
                        <path d="M9 9l6 6" />
                        <path d="M15 9l-6 6" />
                    </svg>
                </div>

                <span className="unauthorized__code">ERROR 403</span>

                <h1>Access Denied</h1>

                <p>
                    You don't have permission to access this page. If you
                    believe this is an error, please contact your system
                    administrator.
                </p>

                <div className="unauthorized__actions">
                    <button
                        className="unauthorized__button"
                        onClick={() => navigate(-1)}
                    >
                        Go Back
                    </button>

                    <button
                        className="unauthorized__button unauthorized__button--secondary"
                        onClick={() => navigate('/')}
                    >
                        Return Home
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Unauthorized;