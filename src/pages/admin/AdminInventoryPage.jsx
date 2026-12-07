import { useEffect, useState, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { adminApi } from '../../services/endpoints';
import { addToast } from '../../redux/uiSlice';
import './AdminPages.css';

export default function AdminInventoryPage() {
  const dispatch = useDispatch();
  const [products, setProducts] = useState([]);
  const [stockDrafts, setStockDrafts] = useState({});
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.getProducts({ sort: 'stock_asc', limit: 60 });
      const items = data.items || [];
      setProducts(items);
      const map = {};
      items.forEach((p) => {
        map[p.id] = p.stock;
      });
      setStockDrafts(map);
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpdateStock = async (product) => {
    const nextStock = Math.max(0, Number(stockDrafts[product.id]) || 0);
    try {
      await adminApi.updateProduct(product.id, {
        name: product.name,
        categoryId: product.categoryId,
        sku: product.sku,
        subtitle: product.subtitle,
        description: product.description,
        editorialNote: product.editorialNote,
        price: product.price,
        compareAtPrice: product.compareAtPrice,
        stock: nextStock,
        sizes: product.sizes,
        colors: product.colors,
        status: product.status,
        isFeatured: product.isFeatured,
        isTrending: product.isTrending,
        isNewArrival: product.isNewArrival,
        images: product.images.map((img) => ({
          imageUrl: img.imageUrl,
          altText: img.altText,
          isPrimary: img.isPrimary,
        })),
      });
      dispatch(addToast({ message: `Updated stock for ${product.name} to ${nextStock}.`, type: 'success' }));
      await load();
    } catch (err) {
      dispatch(addToast({ message: err.message, type: 'error' }));
    }
  };

  const visible = lowStockOnly ? products.filter((p) => p.stock <= 5) : products;

  return (
    <div>
      <div className="orve-admin-head">
        <div>
          <h1>Inventory Control</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            Monitor atelier stock quantities and replenish low-inventory pieces.
          </p>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
          <input
            type="checkbox"
            checked={lowStockOnly}
            onChange={(e) => setLowStockOnly(e.target.checked)}
          />
          Low Stock Only (&le; 5)
        </label>
      </div>

      <div className="orve-table-wrap">
        <table className="orve-table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Piece</th>
              <th>Status</th>
              <th>Current Stock</th>
              <th>Adjust Stock</th>
              <th>Save</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6}>Loading inventory...</td>
              </tr>
            ) : visible.length === 0 ? (
              <tr>
                <td colSpan={6}>No matching inventory items.</td>
              </tr>
            ) : (
              visible.map((p) => (
                <tr key={p.id}>
                  <td>{p.sku}</td>
                  <td><strong>{p.name}</strong></td>
                  <td style={{ textTransform: 'capitalize' }}>{p.status}</td>
                  <td>
                    <span
                      className={`orve-status-pill ${
                        p.stock === 0 ? 'is-muted' : p.stock <= 5 ? 'is-orange' : 'is-navy'
                      }`}
                    >
                      {p.stock} units
                    </span>
                  </td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      className="orve-input"
                      style={{ width: '100px', minHeight: '38px' }}
                      value={stockDrafts[p.id] ?? p.stock}
                      onChange={(e) =>
                        setStockDrafts((d) => ({ ...d, [p.id]: e.target.value }))
                      }
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="orve-btn orve-btn-primary"
                      style={{ minHeight: '38px', padding: '0.45rem 1rem' }}
                      onClick={() => handleUpdateStock(p)}
                    >
                      Save
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
