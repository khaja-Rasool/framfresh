import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Swal from 'sweetalert2';
import { useNavigate, Link } from 'react-router-dom';

function Products() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const { user, apiFetch, refreshCartCount } = useContext(AuthContext);
    const navigate = useNavigate();

    // Fetch initial cart data state inside Products locally to render Steppers accurately
    const [localCart, setLocalCart] = useState([]);

    const fetchCartLocal = async () => {
        if (!user || user.userType !== 'CUSTOMER') return;
        try {
            const data = await apiFetch('/cart');
            setLocalCart(data || []);
        } catch (e) { }
    }

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                // Fetch normally if unprotected api logic applies
                const response = await fetch('http://localhost:8080/api/products');
                let data = await response.json().catch(() => null);

                // Normalization check
                if (data && data.length > 0) {
                    const normalized = data.map(p => {
                        const mapped = { ...p };
                        mapped.imageUrl = p.imageUrl || p.image_url;
                        mapped.categoryName = p.categoryName || (p.category ? p.category.name : 'General');
                        mapped.farmerName = p.farmerName || (p.farmer ? p.farmer.name : 'Local Farm');

                        const nameLow = p.name.toLowerCase();
                        if (!mapped.imageUrl || mapped.imageUrl.includes('placeholder')) {
                            if (nameLow.includes('milk')) mapped.imageUrl = 'https://images.unsplash.com/photo-1563636619-e9143da7973b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
                            else if (nameLow.includes('apple')) mapped.imageUrl = 'https://images.unsplash.com/photo-1560806887-1e4cd0b6faa6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
                            else if (nameLow.includes('potato')) mapped.imageUrl = 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
                            else if (nameLow.includes('honey')) mapped.imageUrl = 'https://images.unsplash.com/photo-1587049352847-4d4b126a61fc?auto=format&fit=crop&w=800&q=80';
                            else if (nameLow.includes('egg')) mapped.imageUrl = 'https://images.unsplash.com/photo-1506976785307-8732e854ad02?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
                            else if (nameLow.includes('wheat') || nameLow.includes('grain')) mapped.imageUrl = 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
                            else mapped.imageUrl = 'https://images.unsplash.com/photo-1595856754041-356fc3848b59?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
                        }
                        return mapped;
                    });
                    setProducts(normalized);
                } else {
                    loadMockProducts();
                }
            } catch (error) {
                console.error('Error fetching products, loading mock products:', error);
                loadMockProducts();
            } finally {
                setLoading(false);
            }
        };

        const loadMockProducts = () => {
            const mockProducts = [
                { id: 1, name: "Organic Tomatoes", description: "Freshly picked red tomatoes from Sunny Ville Farm.", unitPrice: 38, unitType: "KG", imageUrl: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&q=80", categoryName: "Vegetables", farmerName: "Sunny Ville", availableQuantity: 50 },
                { id: 2, name: "Fresh Strawberries", description: "Sweet and juicy organic strawberries.", unitPrice: 245, unitType: "BOX", imageUrl: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500&q=80", categoryName: "Fruits", farmerName: "Berry Bliss Farms", availableQuantity: 15 },
                { id: 3, name: "Farm Eggs (Dozen)", description: "Free-range brown eggs.", unitPrice: 84, unitType: "DOZEN", imageUrl: "https://images.unsplash.com/photo-1587486913049-53fc88980cfc?w=500&q=80", categoryName: "Poultry", farmerName: "Happy Hens Farm", availableQuantity: 30 },
                { id: 4, name: "Green Spinach", description: "Crisp and healthy spinach bunches.", unitPrice: 28, unitType: "BUNCH", imageUrl: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&q=80", categoryName: "Vegetables", farmerName: "Green Earth", availableQuantity: 40 },
                { id: 5, name: "Raw Honey (500g)", description: "100% natural raw honey.", unitPrice: 499, unitType: "BOTTLE", imageUrl: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=500", categoryName: "Pantry", farmerName: "Bee Haven", availableQuantity: 10 },
                { id: 6, name: "Russet Potatoes", description: "Perfect for mashing or baking.", unitPrice: 35, unitType: "KG", imageUrl: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500&q=80", categoryName: "Vegetables", farmerName: "Root Growers", availableQuantity: 100 }
            ];
            setProducts(mockProducts);
        };

        fetchProducts();
        fetchCartLocal();
    }, [user]);

    const toINR = (amount) => {
        return '₹' + parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const handleAddToCart = async (productId) => {
        if (!user) {
            Swal.fire({ icon: 'warning', title: 'Login Required', text: 'Please login as a Customer to add items to cart.' });
            navigate('/login');
            return;
        }
        if (user.userType !== 'CUSTOMER') {
            Swal.fire({ icon: 'info', title: 'Customers Only', text: 'Only customers can add items to cart.' });
            return;
        }

        try {
            await apiFetch('/cart/add', { method: 'POST', body: JSON.stringify({ productId: productId, quantity: 1 }) });
            await refreshCartCount();
            await fetchCartLocal();
            Swal.fire({ icon: 'success', title: 'Added to Cart!', toast: true, position: 'top-end', showConfirmButton: false, timer: 1200 });
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Failed', text: error.message || 'Could not add to cart.' });
        }
    };

    const handleStepper = async (item, delta) => {
        try {
            const newQty = item.quantity + delta;
            if (newQty <= 0) {
                await apiFetch(`/cart/item/${item.id}`, { method: 'DELETE' });
            } else {
                await apiFetch(`/cart/item/${item.id}?quantity=${newQty}`, { method: 'PUT' });
            }
            await refreshCartCount();
            await fetchCartLocal();
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Update Failed', text: error.message, toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
        }
    };

    const getCartItem = (productId) => {
        return localCart.find(item => item.productId === productId);
    };

    const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.categoryName.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="container py-5 fade-in">
            <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
                <h2 className="fw-bold text-dark"><i className="bi bi-shop me-2 text-success"></i> Fresh Marketplace</h2>
                <div className="input-group" style={{ maxWidth: '300px' }}>
                    <span className="input-group-text bg-white border-end-0"><i className="bi bi-search"></i></span>
                    <input
                        type="text"
                        className="form-control border-start-0"
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="row gy-4" id="products-grid">
                {loading ? (
                    <div className="col-12 text-center py-5">
                        <div className="spinner-border text-success" role="status"></div>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="col-12 text-center py-5">
                        <i className="bi bi-search display-1 text-muted"></i>
                        <h4 className="mt-3 text-muted">No products found</h4>
                        <p className="text-muted">Try a different search term.</p>
                    </div>
                ) : (
                    filteredProducts.map(p => {
                        const cartItem = getCartItem(p.id);

                        return (
                            <div key={p.id} className="col-md-4 col-sm-6">
                                <div className="card h-100 shadow-soft border-0 product-card">
                                    <div className="position-relative">
                                        <Link to={`/product/${p.id}`}>
                                            <img
                                                src={p.imageUrl}
                                                className="card-img-top"
                                                alt={p.name}
                                                onError={(e) => e.target.src = 'https://placehold.co/400x300?text=Farm+Fresh'}
                                            />
                                        </Link>
                                        <span className="position-absolute top-0 start-0 m-2 badge badge-category">
                                            {p.categoryName}
                                        </span>
                                        {p.availableQuantity && p.availableQuantity < 10 ? (
                                            <span className="position-absolute top-0 end-0 m-2 badge bg-danger text-white">
                                                Only {p.availableQuantity} left
                                            </span>
                                        ) : null}
                                    </div>
                                    <div className="card-body d-flex flex-column p-4">
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <h5 className="card-title fw-bold text-dark mb-0 text-truncate" style={{ maxWidth: '75%' }} title={p.name}>
                                                <Link to={`/product/${p.id}`} className="text-decoration-none text-dark hover-success transition-02">
                                                    {p.name}
                                                </Link>
                                            </h5>
                                            <span className="fs-5 fw-bold text-success">{toINR(p.unitPrice)} <small className="text-muted fw-normal" style={{ fontSize: '0.7em' }}>/ {p.unitType || 'Unit'}</small></span>
                                        </div>
                                        <p className="small text-muted mb-3"><i className="bi bi-person-badge me-1"></i> Farmer: {p.farmerName}</p>
                                        <p className="card-text text-muted small flex-grow-1" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                            {p.description || "Fresh natural produce direct from the farm."}
                                        </p>
                                        <div className="d-flex justify-content-between align-items-end mt-3 border-top pt-3">
                                            <div className="text-secondary small fw-semibold">
                                                <i className="bi bi-box-seam me-1"></i> <span className="text-dark">{p.availableQuantity || 0}</span> {p.unitType || 'Units'}
                                            </div>
                                            <div>
                                                {cartItem ? (
                                                    <div className="d-flex align-items-center stepper-control gap-1">
                                                        <button className="btn btn-success btn-sm stepper-btn"
                                                            onClick={() => handleStepper(cartItem, -1)}>
                                                            <i className="bi bi-dash-lg"></i>
                                                        </button>
                                                        <span className="stepper-count fw-bold">{cartItem.quantity}</span>
                                                        <button className="btn btn-success btn-sm stepper-btn"
                                                            onClick={() => handleStepper(cartItem, 1)}>
                                                            <i className="bi bi-plus-lg"></i>
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button className="btn btn-success btn-sm rounded-pill px-3 add-cart-btn"
                                                        onClick={() => handleAddToCart(p.id)}>
                                                        <i className="bi bi-cart-plus"></i> Add to Cart
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}

export default Products;
