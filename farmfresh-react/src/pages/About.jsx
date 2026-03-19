import React from 'react';

function About() {
    return (
        <div className="container py-5 fade-in">
            <div className="text-center mb-5 bg-white bg-opacity-75 p-5 rounded-4 shadow-sm">
                <h2 className="fw-bold display-5 text-dark mb-3">About <span className="text-success">FarmFresh Direct</span></h2>
                <p className="lead text-dark fw-medium ms-auto me-auto" style={{ maxWidth: '600px' }}>We bridge the gap between hardworking farmers and health-conscious consumers.</p>
            </div>
            <div className="row gy-4">
                <div className="col-md-6">
                    <div className="card border-0 shadow-soft p-4 rounded-4 h-100">
                        <h4 className="fw-bold text-success"><i className="bi bi-bullseye me-2"></i> Our Mission</h4>
                        <p className="text-muted">To eliminate middlemen and provide farmers fair prices while offering consumers the freshest, chemical-free produce at affordable rates.</p>
                    </div>
                </div>
                <div className="col-md-6">
                    <div className="card border-0 shadow-soft p-4 rounded-4 h-100">
                        <h4 className="fw-bold text-success"><i className="bi bi-eye me-2"></i> Our Vision</h4>
                        <p className="text-muted">A world where every meal is made with farm-fresh ingredients, farmers thrive economically, and sustainable agriculture is the norm.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default About;
