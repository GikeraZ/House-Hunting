import { useState, useEffect, useCallback } from 'react';
import { Loader2, Search, Filter, Calendar, Eye, MoreVertical, CheckCircle, Clock, User, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import Card, { CardContent } from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Badge from '../../components/Badge';
import { viewingRequestAPI } from '../../services/api';

const AdminViewingRequests = () => {
  const [requests, setRequests] = useState([]);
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
    propertyId: '',
    sortBy: 'created_at',
    sortOrder: 'DESC',
  });
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchRequests = useCallback(async (page = 1, append = false) => {
    try {
      if (append) setLoadingMore(true);
      else setLoading(true);

      const params = {
        page,
        limit: 20,
        ...filters,
      };

      Object.keys(params).forEach(key => {
        if (!params[key]) delete params[key];
      });

      const response = await viewingRequestAPI.getAll(params);
      const data = response.data.data;

      if (append) {
        setRequests(prev => [...prev, ...data.viewingRequests]);
      } else {
        setRequests(data.viewingRequests);
      }
      setPagination(data.pagination);
    } catch (error) {
      console.error('Failed to fetch viewing requests:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchRequests(1, false);
  }, [filters, fetchRequests]);

  const handleSearch = (e) => {
    setFilters(prev => ({ ...prev, search: e.target.value }));
  };

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handlePageChange = (page) => {
    fetchRequests(page, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadMore = () => {
    if (pagination.hasNextPage && !loadingMore) {
      fetchRequests(pagination.currentPage + 1, true);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      await viewingRequestAPI.updateStatus(id, { status: newStatus });
      setRequests(prev => prev.map(r => 
        r.id === id ? { ...r, status: newStatus } : r
      ));
      if (selectedRequest?.id === id) {
        setSelectedRequest(prev => prev ? { ...prev, status: newStatus } : null);
      }
    } catch (error) {
      alert('Failed to update status. Please try again.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleViewRequest = async (request) => {
    try {
      const response = await viewingRequestAPI.getById(request.id);
      setSelectedRequest(response.data.data.viewingRequest);
    } catch (error) {
      console.error('Failed to fetch request details:', error);
    }
  };

  const handleCloseModal = () => {
    setSelectedRequest(null);
  };

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'pending', label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending': return <Badge variant="warning" size="sm">Pending</Badge>;
      case 'confirmed': return <Badge variant="info" size="sm">Confirmed</Badge>;
      case 'completed': return <Badge variant="success" size="sm">Completed</Badge>;
      case 'cancelled': return <Badge variant="default" size="sm">Cancelled</Badge>;
      default: return <Badge variant="default" size="sm">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true">
        {[1, 2, 3, 4, 5].map(i => (
          <Card key={i} className="p-4 animate-pulse">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-gray-200 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/3" />
                <div className="h-3 bg-gray-200 rounded w-1/4" />
              </div>
              <div className="w-24 h-6 bg-gray-200 rounded" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Viewing Requests</h1>
          <p className="text-gray-600">{pagination.totalItems} requests total</p>
        </div>
        <div className="flex gap-3">
          <span className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
            filters.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'
          }`}>
            <Calendar className="w-4 h-4" />
            {requests.filter(r => r.status === 'pending').length} Pending
          </span>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="border-b border-gray-100">
            <div className="p-4 flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={handleSearch}
                  placeholder="Search by name, phone, property..."
                  className="input pl-10"
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <Select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  options={statusOptions}
                  placeholder="All Statuses"
                  className="w-36"
                />
              </div>
            </div>
          </div>

          {requests.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full" role="table">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Request</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Preferred Date</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {requests.map((request) => (
                      <tr key={request.id} className={`hover:bg-gray-50 ${request.status === 'pending' ? 'bg-yellow-50' : ''}`}>
                        <td className="px-4 py-4">
                          <div>
                            <p className="font-medium text-gray-900">{request.fullName}</p>
                            {request.message && <p className="text-sm text-gray-500 truncate max-w-xs">{request.message}</p>}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-medium text-gray-900">{request.property?.title || 'N/A'}</p>
                          <p className="text-sm text-gray-500">Ref: {request.property?.referenceNumber || 'N/A'}</p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-sm text-gray-900">{request.phone}</p>
                          {request.email && <p className="text-sm text-gray-500">{request.email}</p>}
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-sm text-gray-900">{new Date(request.preferredDate).toLocaleDateString()}</p>
                          {request.preferredTime && <p className="text-sm text-gray-500">{request.preferredTime}</p>}
                        </td>
                        <td className="px-4 py-4">
                          <select
                            value={request.status}
                            onChange={(e) => handleStatusChange(request.id, e.target.value)}
                            className={`text-sm font-medium px-2 py-1 rounded-full border ${
                              request.status === 'pending' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                              request.status === 'confirmed' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                              request.status === 'completed' ? 'bg-green-100 text-green-700 border-green-200' :
                              'bg-gray-100 text-gray-700 border-gray-200'
                            }`}
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">{new Date(request.created_at).toLocaleDateString()}</td>
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleViewRequest(request)}
                              className="p-2 text-gray-500 hover:text-primary-600 hover:bg-gray-100 rounded-lg transition-colors"
                              aria-label="View request details"
                            >
                              <Eye className="w-4 h-4" />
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
                    Showing {((pagination.currentPage - 1) * 20) + 1} to {Math.min(pagination.currentPage * 20, pagination.totalItems)} of {pagination.totalItems}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(pagination.currentPage - 1)}
                      disabled={!pagination.hasPrevPage}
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
                  {loadingMore ? 'Loading...' : 'Load More Requests'}
                  <Loader2 className="w-4 h-4" />
                </Button>
              </div>
            </>
          ) : (
            <div className="p-12 text-center">
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No viewing requests found</h3>
              <p className="text-gray-600">No requests match your current filters</p>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={handleCloseModal}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10 rounded-t-2xl">
              <h2 className="text-xl font-bold text-gray-900">Viewing Request Details</h2>
              <button onClick={handleCloseModal} className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{selectedRequest.fullName}</h3>
                  <p className="text-sm text-gray-500">{selectedRequest.property?.title || 'Unknown Property'}</p>
                </div>
                <div className="flex-1 text-right">
                  {getStatusBadge(selectedRequest.status)}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="font-medium text-gray-900">{selectedRequest.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium text-gray-900">{selectedRequest.email || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Property</p>
                  <p className="font-medium text-gray-900">{selectedRequest.property?.title || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Reference</p>
                  <p className="font-medium text-gray-900">{selectedRequest.property?.referenceNumber || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Preferred Date</p>
                  <p className="font-medium text-gray-900">{new Date(selectedRequest.preferredDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Preferred Time</p>
                  <p className="font-medium text-gray-900">{selectedRequest.preferredTime || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Date Submitted</p>
                  <p className="font-medium text-gray-900">{new Date(selectedRequest.created_at).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <p className="font-medium text-gray-900">{selectedRequest.status}</p>
                </div>
              </div>

              {selectedRequest.message && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Additional Message</h4>
                  <p className="text-gray-600 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">{selectedRequest.message}</p>
                </div>
              )}

              {selectedRequest.adminNotes && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Admin Notes</h4>
                  <p className="text-gray-600 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">{selectedRequest.adminNotes}</p>
                </div>
              )}

              <div className="pt-4 border-t border-gray-100 flex gap-3">
                <select
                  value={selectedRequest.status}
                  onChange={(e) => handleStatusChange(selectedRequest.id, e.target.value)}
                  disabled={updatingId === selectedRequest.id}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirm</option>
                  <option value="completed">Complete</option>
                  <option value="cancelled">Cancel</option>
                </select>
                <Button variant="primary" onClick={() => handleStatusChange(selectedRequest.id, 'confirmed')} disabled={updatingId === selectedRequest.id}>
                  <CheckCircle className="w-4 h-4" />
                  Confirm Viewing
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminViewingRequests;