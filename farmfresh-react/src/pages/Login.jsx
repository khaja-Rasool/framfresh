import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import { AuthContext } from '../context/AuthContext';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const { login, apiFetch } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const body = { username, password };
            const data = await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(body) });
            if (data) {
                const userData = { id: data.id, username: data.username, email: data.email, userType: data.userType };
                login(userData, data.token);
                Swal.fire({ icon: 'success', title: 'Login Successful!', text: `Welcome back, ${data.username}!`, timer: 1500, showConfirmButton: false });
                navigate('/dashboard');
            }
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Login Failed', text: error.message || 'Invalid credentials.' });
            setLoading(false);
        }
    };

    return (
        <div className="container py-5 fade-in d-flex justify-content-center">
            <div className="card p-4 shadow-hover border-0" style={{ maxWidth: '400px', width: '100%' }}>
                <h3 className="fw-bold text-center text-success mb-4">Welcome Back!</h3>
                <form onSubmit={handleLogin}>
                    <div className="mb-3">
                        <label className="form-label fw-bold text-muted">Username</label>
                        <div className="input-group">
                            <span className="input-group-text"><i className="bi bi-person"></i></span>
                            <input type="text" className="form-control" required value={username} onChange={e => setUsername(e.target.value)} />
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="form-label fw-bold text-muted">Password</label>
                        <div className="input-group">
                            <span className="input-group-text"><i className="bi bi-lock"></i></span>
                            <input type="password" className="form-control" required value={password} onChange={e => setPassword(e.target.value)} />
                        </div>
                    </div>
                    <button type="submit" className="btn btn-primary w-100 py-2 fs-5" disabled={loading}>
                        {loading ? <><span className="spinner-border spinner-border-sm"></span> Loading...</> : <><i className="bi bi-box-arrow-in-right"></i> Login</>}
                    </button>
                    <div className="text-center mt-3">
                        <small className="text-muted">Don't have an account? <Link to="/register" className="text-success text-decoration-none fw-bold">Register here</Link></small>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Login;
