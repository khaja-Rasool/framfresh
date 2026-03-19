import React from 'react';
import { Link } from 'react-router-dom';

function Home() {
    return (
        <>
            <div className="hero-section text-center fade-in">
                <div className="container py-5 p-4 rounded-5 glass-morphism shimmer-effect">
                    <h1 className="display-3 fw-bold text-success mb-4 custom-title">Fresh From Farm To Your Table</h1>
                    <p className="lead text-muted mb-5 ms-auto me-auto" style={{ maxWidth: '600px', fontWeight: 500 }}>
                        Experience the finest, freshest organic produce sourced directly from local farmers. Quality you can taste, health you can trust.
                    </p>
                    <div className="d-flex justify-content-center gap-3">
                        <Link to="/products" className="btn btn-primary btn-lg px-5 shadow-lg scale-hover"><i className="bi bi-basket me-2"></i> Shop Now</Link>
                        <Link to="/register" className="btn btn-outline-success btn-lg px-5 shadow-sm scale-hover">I'm a Farmer</Link>
                    </div>
                </div>
            </div>

            <div className="container py-5 mt-4">
                <div className="row text-center gy-4 mb-5 pb-3 fade-in">
                    <div className="col-md-4">
                        <div className="p-4 border rounded-4 bg-white shadow-soft h-100">
                            <i className="bi bi-truck text-success display-4 mb-3"></i>
                            <h4 className="fw-bold">Fast Delivery</h4>
                            <p className="text-muted">Fresh harvest delivered straight to your doorstep.</p>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="p-4 border rounded-4 bg-white shadow-soft h-100">
                            <i className="bi bi-shield-check text-success display-4 mb-3"></i>
                            <h4 className="fw-bold">100% Organic</h4>
                            <p className="text-muted">Certified products grown without harmful chemicals.</p>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="p-4 border rounded-4 bg-white shadow-soft h-100">
                            <i className="bi bi-piggy-bank text-success display-4 mb-3"></i>
                            <h4 className="fw-bold">Fair Prices</h4>
                            <p className="text-muted">Direct from farmers ensuring fair profit and cheap prices.</p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default Home;
