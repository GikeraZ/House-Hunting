import { useState, useEffect, useCallback } from 'react';
import { Loader2, Search, Filter, Mail, Eye, MoreVertical, CheckCircle, Clock, Reply, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import Card, { CardContent } from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Badge from '../../components/Badge';
import { inquiryAPI } from '../../services/api';

const AdminInquiries = () => {
  const [inquiries, setInquiries] = useState([]);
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
    inquiryType: '',
    sortBy: 'created_at',
    sortOrder: 'DESC',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchInquiries = useCallback(async (page = 1, append = false) => {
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

      const response = await inquiryAPI.getAll(params);
      const data = response.data.data;

      if (append) {
        setInquiries(prev => [...prev, ...data.inquiries]);
      } else {
        setInquiries(data.inquiries);
      }
      setPagination(data.pagination);
    } catch (error) {
      console.error('Failed to fetch inquiries:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchInquiries(1, false);
  }, [filters, fetchInquiries]);

  const handleSearch = (e) => {
    setFilters(prev => ({ ...prev, search: e.target.value }));
  };

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handlePageChange = (page) => {
    fetchInquiries(page, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadMore = () => {
    if (pagination.hasNextPage && !loadingMore) {
      fetchInquiries(pagination.currentPage + 1, true);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      await inquiryAPI.updateStatus(id, { status: newStatus });
      setInquiries(prev => prev.map(i => 
        i.id === id ? { ...i, status: newStatus } : i
      ));
      if (selectedInquiry?.id === id) {
        setSelectedInquiry(prev => prev ? { ...prev, status: newStatus } : null);
      }
    } catch (error) {
      alert('Failed to update status. Please try again.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleViewInquiry = async (inquiry) => {
    try {
      const response = await inquiryAPI.getById(inquiry.id);
      setSelectedInquiry(response.data.data.inquiry);
    } catch (error) {
      console.error('Failed to fetch inquiry details:', error);
    }
  };

  const handleCloseModal = () => {
    setSelectedInquiry(null);
  };

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'new', label: 'New' },
    { value: 'read', label: 'Read' },
    { value: 'replied', label: 'Replied' },
    { value: 'closed', label: 'Closed' },
  ];

  const typeOptions = [
    { value: '', label: 'All Types' },
    { value: 'general', label: 'General' },
    { value: 'viewing', label: 'Viewing Request' },
    { value: 'whatsapp', label: 'WhatsApp' },
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'new': return <Badge variant="danger" size="sm">New</Badge>;
      case 'read': return <Badge variant="info" size="sm">Read</Badge>;
      case 'replied': return <Badge variant="success" size="sm">Replied</Badge>;
      case 'closed': return <Badge variant="default" size="sm">Closed</Badge>;
      default: return <Badge variant="default" size="sm">{status}</Badge>;
    }
  };

  const getTypeBadge = (type) => {
    switch (type) {
      case 'viewing': return <Badge variant="info" size="sm">Viewing</Badge>;
      case 'whatsapp': return <Badge variant="success" size="sm">WhatsApp</Badge>;
      default: return <Badge variant="default" size="sm">General</Badge>;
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
          <h1 className="text-2xl font-bold text-gray-900">Customer Inquiries</h1>
          <p className="text-gray-600">{pagination.totalItems} inquiries total</p>
        </div>
        <div className="flex gap-3">
          <span className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
            filters.status === 'new' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
          }`}>
            <Mail className="w-4 h-4" />
            {inquiries.filter(i => i.status === 'new').length} New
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
                <Select
                  value={filters.inquiryType}
                  onChange={(e) => handleFilterChange('inquiryType', e.target.value)}
                  options={typeOptions}
                  placeholder="All Types"
                  className="w-36"
                />
              </div>
            </div>
          </div>

          {inquiries.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full" role="table">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Inquiry</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {inquiries.map((inquiry) => (
                      <tr key={inquiry.id} className={`hover:bg-gray-50 ${inquiry.status === 'new' ? 'bg-red-50' : ''}`}>
                        <td className="px-4 py-4">
                          <div>
                            <p className="font-medium text-gray-900">{inquiry.name}</p>
                            <p className="text-sm text-gray-500 truncate max-w-xs">{inquiry.message || 'No message'}</p>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-medium text-gray-900">{inquiry.property?.title || 'N/A'}</p>
                          <p className="text-sm text-gray-500">Ref: {inquiry.property?.referenceNumber || 'N/A'}</p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-sm text-gray-900">{inquiry.phone}</p>
                          {inquiry.email && <p className="text-sm text-gray-500">{inquiry.email}</p>}
                        </td>
                        <td className="px-4 py-4">{getTypeBadge(inquiry.inquiryType)}</td>
                        <td className="px-4 py-4">
                          <select
                            value={inquiry.status}
                            onChange={(e) => handleStatusChange(inquiry.id, e.target.value)}
                            className={`text-sm font-medium px-2 py-1 rounded-full border ${
                              inquiry.status === 'new' ? 'bg-red-100 text-red-700 border-red-200' :
                              inquiry.status === 'read' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                              inquiry.status === 'replied' ? 'bg-green-100 text-green-700 border-green-200' :
                              'bg-gray-100 text-gray-700 border-gray-200'
                            }`}
                          >
                            <option value="new">New</option>
                            <option value="read">Read</option>
                            <option value="replied">Replied</option>
                            <option value="closed">Closed</option>
                          </select>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">{new Date(inquiry.created_at).toLocaleDateString()}</td>
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleViewInquiry(inquiry)}
                              className="p-2 text-gray-500 hover:text-primary-600 hover:bg-gray-100 rounded-lg transition-colors"
                              aria-label="View inquiry details"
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
                  {loadingMore ? 'Loading...' : 'Load More Inquiries'}
                  <Loader2 className="w-4 h-4" />
                </Button>
              </div>
            </>
          ) : (
            <div className="p-12 text-center">
              <Mail className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No inquiries found</h3>
              <p className="text-gray-600">No inquiries match your current filters</p>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={handleCloseModal}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10 rounded-t-2xl">
              <h2 className="text-xl font-bold text-gray-900">Inquiry Details</h2>
              <button onClick={handleCloseModal} className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <Mail className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{selectedInquiry.name}</h3>
                  <p className="text-sm text-gray-500">{selectedInquiry.property?.title || 'Unknown Property'}</p>
                </div>
                <div className="flex-1 text-right">
                  {getStatusBadge(selectedInquiry.status)}
                  {getTypeBadge(selectedInquiry.inquiryType)}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="font-medium text-gray-900">{selectedInquiry.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium text-gray-900">{selectedInquiry.email || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Property</p>
                  <p className="font-medium text-gray-900">{selectedInquiry.property?.title || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Reference</p>
                  <p className="font-medium text-gray-900">{selectedInquiry.property?.referenceNumber || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Date</p>
                  <p className="font-medium text-gray-900">{new Date(selectedInquiry.created_at).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <p className="font-medium text-gray-900">{selectedInquiry.status}</p>
                </div>
              </div>

              {selectedInquiry.message && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Message</h4>
                  <p className="text-gray-600 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">{selectedInquiry.message}</p>
                </div>
              )}

              {selectedInquiry.adminNotes && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Admin Notes</h4>
                  <p className="text-gray-600 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">{selectedInquiry.adminNotes}</p>
                </div>
              )}

              <div className="pt-4 border-t border-gray-100 flex gap-3">
                <select
                  value={selectedInquiry.status}
                  onChange={(e) => handleStatusChange(selectedInquiry.id, e.target.value)}
                  disabled={updatingId === selectedInquiry.id}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="new">Mark as New</option>
                  <option value="read">Mark as Read</option>
                  <option value="replied">Mark as Replied</option>
                  <option value="closed">Close</option>
                </select>
                <Button variant="primary" onClick={() => handleStatusChange(selectedInquiry.id, 'replied')} disabled={updatingId === selectedInquiry.id}>
                  <Reply className="w-4 h-4" />
                  Mark Replied
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInquiries;