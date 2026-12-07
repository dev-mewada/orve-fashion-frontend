import { useEffect, useState, useCallback, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import SearchIcon from '@mui/icons-material/Search';
import TuneIcon from '@mui/icons-material/Tune';
import RefreshIcon from '@mui/icons-material/Refresh';
import { catalogApi } from '../services/endpoints';
import ProductCard from './ProductCard';
import ProductSkeleton from './ProductSkeleton';
import SplitText from './SplitText';
import './CatalogExplorer.css';

const DEFAULT_COLLECTION_TABS = [
  { slug: 'all', label: 'All' },
  { slug: 'women', label: "Women's Fashion" },
  { slug: 'men', label: "Men's Fashion" },
  { slug: 'kids', label: "Kids' Fashion" },
  { slug: 'accessories', label: 'General Accessories' },
  { slug: 'mens-accessories', label: "Men's Accessories" },
  { slug: 'womens-accessories', label: "Women's Accessories" },
];

export default function CatalogExplorer({
  title,
  eyebrow,
  description,
  fixedCategory = null,
  collectionTabs = null,
  heroImage = null,
  enableSearchFocus = false,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tabs, setTabs] = useState(collectionTabs || DEFAULT_COLLECTION_TABS);

  const initialCat = fixedCategory || searchParams.get('category') || (collectionTabs?.[0]?.slug || 'all');
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(initialCat);
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [debouncedMinPrice, setDebouncedMinPrice] = useState(minPrice);
  const [debouncedMaxPrice, setDebouncedMaxPrice] = useState(maxPrice);
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const abortControllerRef = useRef(null);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setDebouncedMinPrice(minPrice);
      setDebouncedMaxPrice(maxPrice);
    }, 280);
    return () => clearTimeout(timer);
  }, [search, minPrice, maxPrice]);

  useEffect(() => {
    if (fixedCategory) {
      setCategory(fixedCategory);
    } else if (collectionTabs) {
      setTabs(collectionTabs);
      setCategory(collectionTabs[0].slug);
    } else {
      setCategory(searchParams.get('category') || 'all');
    }
    setPage(1);
  }, [fixedCategory, collectionTabs]);

  useEffect(() => {
    if (fixedCategory || collectionTabs) return;
    let active = true;
    catalogApi
      .getCategories()
      .then((res) => {
        if (!active || !res?.categories?.length) return;
        setTabs([
          { slug: 'all', label: 'All' },
          ...res.categories.map((c) => ({ slug: c.slug, label: c.name })),
        ]);
      })
      .catch(() => {
        // Keep default tabs if offline
      });
    return () => {
      active = false;
    };
  }, [fixedCategory, collectionTabs]);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setSearch(q);
  }, [searchParams]);

  const fetchCatalog = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const reqId = ++requestSeqRef.current;

    setLoading(true);
    setError('');
    try {
      const data = await catalogApi.getProducts(
        {
          category: fixedCategory || (category !== 'all' ? category : undefined),
          search: debouncedSearch.trim() || undefined,
          minPrice: debouncedMinPrice || undefined,
          maxPrice: debouncedMaxPrice || undefined,
          sort,
          page,
          limit: 20,
        },
        { signal: controller.signal }
      );
      if (reqId !== requestSeqRef.current) return;
      setProducts(data.items || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      if (controller.signal.aborted || reqId !== requestSeqRef.current) return;
      setError(err.message || 'Could not load catalog from ORVÉ API.');
    } finally {
      if (reqId === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [fixedCategory, category, debouncedSearch, debouncedMinPrice, debouncedMaxPrice, sort, page]);

  useEffect(() => {
    fetchCatalog();
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchCatalog]);

  const handleApplySearch = (e) => {
    e.preventDefault();
    setDebouncedSearch(search);
    setDebouncedMinPrice(minPrice);
    setDebouncedMaxPrice(maxPrice);
    setPage(1);
    const next = {};
    if (search.trim()) next.q = search.trim();
    if (!fixedCategory && category !== 'all') next.category = category;
    if (minPrice) next.minPrice = minPrice;
    if (maxPrice) next.maxPrice = maxPrice;
    if (sort !== 'newest') next.sort = sort;
    setSearchParams(next);
  };

  const handleResetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    if (!fixedCategory) setCategory(collectionTabs?.[0]?.slug || 'all');
    setMinPrice('');
    setMaxPrice('');
    setDebouncedMinPrice('');
    setDebouncedMaxPrice('');
    setSort('newest');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="orve-catalog">
      <section className="orve-catalog__hero">
        <div className="orve-container orve-catalog__hero-inner">
          <div>
            <span className="orve-eyebrow">{eyebrow}</span>
            <SplitText text={title} as="h1" className="orve-catalog__title" />
            <p className="orve-catalog__desc">{description}</p>
          </div>
          {heroImage && (
            <div className="orve-catalog__hero-media">
              <img
                src={heroImage}
                alt={title}
                width="960"
                height="720"
                loading="eager"
                fetchpriority="high"
                decoding="async"
              />
            </div>
          )}
        </div>
      </section>

      <section className="orve-container orve-catalog__body">
        <form className="orve-catalog__toolbar" onSubmit={handleApplySearch}>
          <div className="orve-catalog__search-wrap">
            <SearchIcon fontSize="small" />
            <label htmlFor="catalog-search" className="sr-only">
              Search products
            </label>
            <input
              id="catalog-search"
              type="search"
              placeholder="Search silhouettes, materials, SKU..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              autoFocus={enableSearchFocus}
            />
          </div>

          {!fixedCategory && (
            <div className="orve-catalog__tabs" role="group" aria-label="Filter by collection">
              {tabs.map((tab) => (
                <button
                  key={tab.slug}
                  type="button"
                  onClick={() => {
                    setCategory(tab.slug);
                    setPage(1);
                  }}
                  className={`orve-catalog__tab ${category === tab.slug ? 'is-active' : ''}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          <div className="orve-catalog__filters">
            <div className="orve-catalog__price-group">
              <TuneIcon fontSize="small" />
              <input
                type="number"
                min="0"
                placeholder="Min ₹"
                aria-label="Minimum price"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
              />
              <span>—</span>
              <input
                type="number"
                min="0"
                placeholder="Max ₹"
                aria-label="Maximum price"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <label htmlFor="catalog-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="catalog-sort"
              className="orve-select orve-catalog__sort"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
            >
              <option value="newest">Newest Runway</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Alphabetical</option>
            </select>

            <button type="button" className="orve-btn orve-btn-outline" onClick={handleResetFilters}>
              Reset
            </button>
          </div>
        </form>

        <div className="orve-catalog__status">
          <span>
            {loading
              ? 'Loading runway pieces...'
              : `${pagination.total || products.length} piece${(pagination.total || products.length) === 1 ? '' : 's'} curated`}
          </span>
        </div>

        {error && (
          <div className="orve-catalog__error" role="alert">
            <div>
              <strong>Unable to connect to catalog API:</strong> {error}
            </div>
            <button type="button" className="orve-btn orve-btn-primary" onClick={fetchCatalog}>
              <RefreshIcon fontSize="small" /> Retry
            </button>
          </div>
        )}

        {loading ? (
          <ProductSkeleton count={8} />
        ) : products.length === 0 ? (
          <div className="orve-catalog__empty">
            <h2>No runway pieces match those criteria.</h2>
            <p>Adjust your price bracket, collection filter, or search term to explore the archive.</p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" className="orve-btn orve-btn-primary" onClick={handleResetFilters}>
                Clear Filters
              </button>
              <Link to="/shop" className="orve-btn orve-btn-outline">
                View Full Collection
              </Link>
            </div>
          </div>
        ) : (
          <div className="orve-catalog__grid">
            {products.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="orve-catalog__pagination">
            <button
              type="button"
              className="orve-btn orve-btn-outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              className="orve-btn orve-btn-outline"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
