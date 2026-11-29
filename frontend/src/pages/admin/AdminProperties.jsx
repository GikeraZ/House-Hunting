import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Search, Filter, Plus, Edit, Trash2, MoreVertical, Eye, Building2, CheckCircle, Clock, Home, ChevronLeft, ChevronRight } from 'lucide-react';
import Card, { CardContent } from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Badge from '../../components/Badge';
import { propertyAPI, categoryAPI } from '../../services/api';

const AdminProperties = () => {
  const [properties, setProperties] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    categoryId: '',
    sortBy: 'created_at',
    sortOrder: 'DESC',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await categoryAPI.getAll(true);
      setCategories(response.data.data.categories);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  }, []);

  const fetchProperties = useCallback(async (page = 1, append = false) => {
    try {
      if (append) setLoadingMore(true);
      else setLoading(true);

      const params = {
        page,
        limit: 15,
        includeAllStatuses: true,
        ...filters,
      };

      Object.keys(params).forEach(key => {
        if (!params[key]) delete params[key];
      });

      const response = await propertyAPI.getAll(params);
      const data = response.data.data;

      if (append) {
        setProperties(prev => [...prev, ...data.properties]);
      } else {
        setProperties(data.properties);
      }
      setPagination(data.pagination);
    } catch (error) {
      console.error('Failed to fetch properties:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchProperties(1, false);
  }, [filters, fetchProperties]);

  const handleSearch = (e) => {
    setFilters(prev => ({ ...prev, search: e.target.value }));
  };

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handlePageChange = (page) => {
    fetchProperties(page, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadMore = () => {
    if (pagination.hasNextPage && !loadingMore) {
      fetchProperties(pagination.currentPage + 1, true);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this property? This action cannot be undone.')) return;
    
    setDeletingId(id);
    try {
      await propertyAPI.delete(id);
      setProperties(prev => prev.filter(p => p.id !== id));
      setPagination(prev => ({ ...prev, totalItems: prev.totalItems - 1 }));
    } catch (error) {
      alert('Failed to delete property. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await propertyAPI.updateStatus(id, newStatus);
      setProperties(prev => prev.map(p => 
        p.id === id ? { ...p, status: newStatus } : p
      ));
    } catch (error) {
      alert('Failed to update status. Please try again.');
    }
  };

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'AVAILABLE', label: 'Available' },
    { value: 'BOOKED', label: 'Booked' },
    { value: 'OCCUPIED', label: 'Occupied' },
  ];

  const sortOptions = [
    { value: 'created_at', label: 'Newest First', sortOrder: 'DESC' },
    { value: 'created_at', label: 'Oldest First', sortOrder: 'ASC' },
    { value: 'monthly_rent', label: 'Price: Low to High', sortOrder: 'ASC' },
    { value: 'monthly_rent', label: 'Price: High to Low', sortOrder: 'DESC' },
    { value: 'views_count', label: 'Most Viewed', sortOrder: 'DESC' },
    { value: 'title', label: 'Title A-Z', sortOrder: 'ASC' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Houses</h1>
          <p className="text-gray-600">{pagination.totalItems} properties</p>
        </div>
        <div className="flex gap-3">
          <Link to="/admin/properties/new" className="btn-primary">
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add Property
          </Link>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="border-b border-gray-100">
            <div className="p-4 flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" aria-hidden="true" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={handleSearch}
                  placeholder="Search properties..."
                  className="input pl-10"
                />
              </div>
              
              <div className="flex flex-wrap gap-3">
                <Select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  options={statusOptions}
                  placeholder="All Statuses"
                  className="w-40"
                />
                <Select
                  value={filters.categoryId}
                  onChange={(e) => handleFilterChange('categoryId', e.target.value)}
                  options={categories.map(c => ({ value: c.id, label: c.name }))}
                  placeholder="All Categories"
                  className="w-48"
                />
                <Select
                  value={`${filters.sortBy},${filters.sortOrder}`}
                  onChange={(e) => {
                    const [sortBy, sortOrder] = e.target.value.split(',');
                    handleFilterChange('sortBy', sortBy);
                    handleFilterChange('sortOrder', sortOrder);
                  }}
                  options={sortOptions.map(opt => ({ value: `${opt.sortBy},${opt.sortOrder}`, label: opt.label }))}
                  placeholder="Sort By"
                  className="w-48"
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true">
                {[1, 2, 3].map(i => (
                  <Card key={i} className="p-4 animate-pulse">
                    <div className="aspect-[4/3] bg-gray-200 rounded-lg mb-3" />
                    <div className="h-5 bg-gray-200 rounded w-3/4 mb-2" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                  </Card>
                ))}
              </div>
            </div>
          ) : properties.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full" role="table">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Views</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {properties.map((property) => (
                      <tr key={property.id} className="hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-10 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                              {property.images?.[0] ? (
                                <img src={property.images[0].imageUrl} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <Building2 className="w-full h-full text-gray-400 flex items-center justify-center" />
                              )}
                            </div>
                            <div>
                              <Link to={`/admin/properties/edit/${property.id}`} className="font-medium text-gray-900 hover:text-primary-600">
                                {property.title}
                              </Link>
                              <p className="text-sm text-gray-500">Ref: {property.referenceNumber}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <Badge variant="default" size="sm">{property.category?.name || 'N/A'}</Badge>
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-sm text-gray-900">{property.location}</p>
                          <p className="text-sm text-gray-500">{property.town}</p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-medium text-gray-900">KSh {property.monthlyRent.toLocaleString()}</p>
                          <p className="text-sm text-gray-500">/month</p>
                        </td>
                        <td className="px-4 py-4">
                          <select
                            value={property.status}
                            onChange={(e) => handleStatusChange(property.id, e.target.value)}
                            className={`text-sm font-medium px-2 py-1 rounded-full border ${
                              property.status === 'AVAILABLE' ? 'bg-green-100 text-green-700 border-green-200' :
                              property.status === 'BOOKED' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                              'bg-red-100 text-red-700 border-red-200'
                            }`}
                          >
                            <option value="AVAILABLE">Available</option>
                            <option value="BOOKED">Booked</option>
                            <option value="OCCUPIED">Occupied</option>
                          </select>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">{property.viewsCount?.toLocaleString() || 0}</td>
                        <td className="px-4 py-4 text-sm text-gray-600">{new Date(property.created_at).toLocaleDateString()}</td>
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              to={`/property/${property.slug || property.id}`}
                              target="_blank"
                              className="p-2 text-gray-500 hover:text-primary-600 hover:bg-gray-100 rounded-lg transition-colors"
                              aria-label="View property"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <Link
                              to={`/admin/properties/edit/${property.id}`}
                              className="p-2 text-gray-500 hover:text-primary-600 hover:bg-gray-100 rounded-lg transition-colors"
                              aria-label="Edit property"
                            >
                              <Edit className="w-4 h-4" />
                            </Link>
                            <button
                              onClick={() => handleDelete(property.id)}
                              disabled={deletingId === property.id}
                              className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                              aria-label="Delete property"
                            >
                              {deletingId === property.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Trash2 className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {pagination.totalPages > 1 && (
                <div className="p-4 border-t border-gray-100 flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    Showing {((pagination.currentPage - 1) * 15) + 1} to {Math.min(pagination.currentPage * 15, pagination.totalItems)} of {pagination.totalItems} properties
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(pagination.currentPage - 1)}
                      disabled={!pagination.hasPrevPage}
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <span className="text-sm text-gray-600">
                      Page {pagination.currentPage} of {pagination.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(pagination.currentPage + 1)}
                      disabled={!pagination.hasNextPage}
                      aria-label="Next page"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              <div className="p-4 border-t border-gray-100 text-center">
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={handleLoadMore}
                  disabled={loadingMore || !pagination.hasNextPage}
                  loading={loadingMore}
                >
                  {loadingMore ? 'Loading...' : 'Load More Properties'}
                  <Loader2 className="w-4 h-4" />
                </Button>
              </div>
            </>
          ) : (
            <div className="p-12 text-center">
              <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" aria-hidden="true" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No properties found</h3>
              <p className="text-gray-600 mb-6">Get started by adding your first property</p>
              <Link to="/admin/properties/new" className="btn-primary inline-flex">
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Property
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminProperties;