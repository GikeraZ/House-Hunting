import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Building2, CheckCircle, Clock, Users, Mail, Calendar, TrendingUp, ArrowUpRight, ArrowDownRight, Minus, Home, DollarSign, Building, Users as UsersIcon } from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/Card';
import Button from '../../components/Button';
import { dashboardAPI } from '../../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentActivity, setRecentActivity] = useState({ properties: [], inquiries: [], viewingRequests: [] });
  const [charts, setCharts] = useState({ propertiesByCategory: [], propertiesByStatus: [], monthlyTrends: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, activityRes] = await Promise.all([
          dashboardAPI.getStats(),
          dashboardAPI.getQuickStats(),
        ]);
        
        setStats(statsRes.data.data);
        setRecentActivity({
          properties: statsRes.data.data.recentActivity?.properties || [],
          inquiries: statsRes.data.data.recentActivity?.inquiries || [],
          viewingRequests: statsRes.data.data.recentActivity?.viewingRequests || [],
        });
        setCharts({
          propertiesByCategory: statsRes.data.data.charts?.propertiesByCategory || [],
          propertiesByStatus: statsRes.data.data.charts?.propertiesByStatus || [],
          monthlyTrends: statsRes.data.data.charts?.monthlyTrends || [],
        });
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const statCards = [
    {
      title: 'Total Properties',
      value: stats?.properties?.total || 0,
      icon: Building2,
      color: 'bg-blue-100 text-blue-600',
      link: '/admin/properties',
      change: '+12%',
      trend: 'up',
    },
    {
      title: 'Available',
      value: stats?.properties?.available || 0,
      icon: CheckCircle,
      color: 'bg-green-100 text-green-600',
      link: '/admin/properties?status=AVAILABLE',
      change: '+5%',
      trend: 'up',
    },
    {
      title: 'Booked',
      value: stats?.properties?.booked || 0,
      icon: Clock,
      color: 'bg-yellow-100 text-yellow-600',
      link: '/admin/properties?status=BOOKED',
      change: '+2%',
      trend: 'up',
    },
    {
      title: 'Occupied',
      value: stats?.properties?.occupied || 0,
      icon: Home,
      color: 'bg-gray-100 text-gray-600',
      link: '/admin/properties?status=OCCUPIED',
      change: '-1%',
      trend: 'down',
    },
    {
      title: 'Total Inquiries',
      value: stats?.inquiries?.total || 0,
      icon: Mail,
      color: 'bg-purple-100 text-purple-600',
      link: '/admin/inquiries',
      change: '+18%',
      trend: 'up',
    },
    {
      title: 'New Inquiries',
      value: stats?.inquiries?.new || 0,
      icon: Mail,
      color: 'bg-red-100 text-red-600',
      link: '/admin/inquiries?status=new',
      change: '+8',
      trend: 'up',
    },
    {
      title: 'Viewing Requests',
      value: stats?.viewingRequests?.total || 0,
      icon: Calendar,
      color: 'bg-indigo-100 text-indigo-600',
      link: '/admin/viewing-requests',
      change: '+15%',
      trend: 'up',
    },
    {
      title: 'Pending Viewings',
      value: stats?.viewingRequests?.new || 0,
      icon: Calendar,
      color: 'bg-orange-100 text-orange-600',
      link: '/admin/viewing-requests?status=pending',
      change: '+3',
      trend: 'up',
    },
  ];

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const TrendIcon = ({ trend }) => {
    if (trend === 'up') return <ArrowUpRight className="w-4 h-4 text-green-600" />;
    if (trend === 'down') return <ArrowDownRight className="w-4 h-4 text-red-600" />;
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <Card key={i} className="p-6 animate-pulse">
              <div className="flex items-center justify-between">
                <div className="h-5 bg-gray-200 rounded w-3/4" />
                <div className="w-12 h-12 bg-gray-200 rounded-xl" />
              </div>
              <div className="mt-4 h-8 bg-gray-200 rounded w-1/4" />
              <div className="mt-2 h-4 bg-gray-200 rounded w-1/2" />
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 animate-pulse">
            <div className="h-5 bg-gray-200 rounded w-1/3 mb-6" />
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-12 bg-gray-200 rounded" />
              ))}
            </div>
          </Card>
          <Card className="p-6 animate-pulse">
            <div className="h-5 bg-gray-200 rounded w-1/3 mb-6" />
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-12 bg-gray-200 rounded" />
              ))}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Overview of your property management platform</p>
        </div>
        <div className="flex gap-3">
          <Link to="/admin/properties/new" className="btn-primary">
            <Building2 className="w-4 h-4" aria-hidden="true" />
            Add Property
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" role="list">
        {statCards.map((stat, index) => (
          <Link key={index} to={stat.link} className="card p-6 hover:shadow-lg transition-shadow" role="listitem">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{formatNumber(stat.value)}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                <stat.icon className="w-6 h-6" aria-hidden="true" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm">
              <TrendIcon trend={stat.trend} />
              <span className={stat.trend === 'up' ? 'text-green-600' : stat.trend === 'down' ? 'text-red-600' : 'text-gray-500'}>
                {stat.change} vs last month
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Properties</CardTitle>
          </CardHeader>
          <CardContent>
            {recentActivity.properties.length > 0 ? (
              <div className="space-y-4">
                {recentActivity.properties.slice(0, 5).map((property) => (
                  <Link key={property.id} to={`/admin/properties/edit/${property.id}`} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                    <div className="w-16 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      {property.images?.[0] ? (
                        <img src={property.images[0].imageUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <Building2 className="w-full h-full text-gray-400 flex items-center justify-center" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{property.title}</p>
                      <p className="text-sm text-gray-500">{property.location}, {property.town}</p>
                    </div>
                    <div className="text-right">
                      <span className={`text-sm font-medium px-2 py-1 rounded-full ${
                        property.status === 'AVAILABLE' ? 'bg-green-100 text-green-700' :
                        property.status === 'BOOKED' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {property.status}
                      </span>
                      <p className="text-sm text-gray-500 mt-1">KSh {property.monthlyRent.toLocaleString()}</p>
                    </div>
                  </Link>
                ))}
                <Link to="/admin/properties" className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1 mt-2">
                  View All Properties
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No properties yet</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Inquiries</CardTitle>
          </CardHeader>
          <CardContent>
            {recentActivity.inquiries.length > 0 ? (
              <div className="space-y-4">
                {recentActivity.inquiries.slice(0, 5).map((inquiry) => (
                  <Link key={inquiry.id} to="/admin/inquiries" className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <Mail className="w-5 h-5 text-primary-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{inquiry.name}</p>
                      <p className="text-sm text-gray-500">{inquiry.property?.title || 'Unknown Property'}</p>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                        inquiry.status === 'new' ? 'bg-red-100 text-red-700' :
                        inquiry.status === 'read' ? 'bg-blue-100 text-blue-700' :
                        inquiry.status === 'replied' ? 'bg-green-100 text-green-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {inquiry.status}
                      </span>
                      <p className="text-xs text-gray-500 mt-1">{new Date(inquiry.created_at).toLocaleDateString()}</p>
                    </div>
                  </Link>
                ))}
                <Link to="/admin/inquiries" className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1 mt-2">
                  View All Inquiries
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No inquiries yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Properties by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-end justify-center gap-4 px-4">
              {charts.propertiesByCategory.slice(0, 8).map((item, index) => {
                const maxCount = Math.max(...charts.propertiesByCategory.map(c => parseInt(c.count) || 0), 1);
                const height = (parseInt(item.count) || 0) / maxCount * 100;
                const colors = ['#102a43', '#1e3a5f', '#2d4a7b', '#3c5a97', '#4b6ab3', '#5a7acf', '#7b95d8', '#9cb0e1'];
                return (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2 max-w-20">
                    <div
                      className="w-full rounded-t transition-all duration-500"
                      style={{ height: `${height}%`, backgroundColor: colors[index % colors.length] }}
                    />
                    <span className="text-xs text-gray-600 text-center truncate w-full">{item['category.name'] || 'Unknown'}</span>
                    <span className="text-sm font-medium text-gray-900">{item.count}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Properties by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {charts.propertiesByStatus.map((item) => {
                const color = item.status === 'AVAILABLE' ? 'bg-green-500' : 
                              item.status === 'BOOKED' ? 'bg-yellow-500' : 'bg-red-500';
                return (
                  <div key={item.status} className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${color}`} />
                    <span className="text-sm font-medium text-gray-700 capitalize">{item.status.toLowerCase()}</span>
                    <span className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${color} rounded-full transition-all duration-500`}
                        style={{ width: `${(parseInt(item.count) / Math.max(...charts.propertiesByStatus.map(c => parseInt(c.count) || 0), 1)) * 100}%` }}
                      />
                    </span>
                    <span className="text-sm font-semibold text-gray-900 w-12 text-right">{item.count}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;