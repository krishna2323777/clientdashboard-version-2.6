import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import './Business.css';
import { 
  FaBuilding, 
  FaChartLine, 
  FaUsers, 
  FaFileInvoiceDollar,
  FaCalendarAlt,
  FaGlobe,
  FaIndustry,
  FaHandshake,
  FaLightbulb,
  FaRocket
} from 'react-icons/fa';
import { 
  MdBusinessCenter,
  MdTrendingUp,
  MdAssessment,
  MdAnalytics
} from 'react-icons/md';

const Business = () => {
  const [businessData, setBusinessData] = useState({
    companyName: '',
    industry: '',
    employees: 0,
    revenue: '',
    founded: '',
    status: 'Active'
  });
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    fetchBusinessData();
  }, []);

  const fetchBusinessData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        
        // Fetch business data from company_info table
        const { data: companyData, error } = await supabase
          .from('company_info')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (companyData && !error) {
          setBusinessData({
            companyName: companyData.company_name || '',
            industry: companyData.industry || 'Technology',
            employees: companyData.employees || 0,
            revenue: companyData.revenue || '',
            founded: companyData.founded || '',
            status: companyData.status || 'Active'
          });
        }
      }
    } catch (error) {
      console.error('Error fetching business data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="business-loading">
        <div className="loading-spinner"></div>
        <p>Loading business information...</p>
      </div>
    );
  }

  return (
    <div className="business-container">
      {/* Header Section */}
      <div className="business-header">
        <div className="header-content">
          <div className="header-icon">
            <FaBuilding size={32} />
          </div>
          <div className="header-text">
            <h1>Business Dashboard</h1>
            <p>Manage your business operations and insights</p>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="business-grid">
        {/* Business Overview Card */}
        <div className="business-card overview-card">
          <div className="card-header">
            <h3><MdBusinessCenter /> Business Overview</h3>
          </div>
          <div className="overview-content">
            <div className="overview-item">
              <span className="label">Company Name</span>
              <span className="value">{businessData.companyName || 'Not Set'}</span>
            </div>
            <div className="overview-item">
              <span className="label">Industry</span>
              <span className="value">{businessData.industry}</span>
            </div>
            <div className="overview-item">
              <span className="label">Status</span>
              <span className="value status-active">{businessData.status}</span>
            </div>
            <div className="overview-item">
              <span className="label">Founded</span>
              <span className="value">{businessData.founded || 'Not Set'}</span>
            </div>
          </div>
        </div>

        {/* Key Metrics Card */}
        <div className="business-card metrics-card">
          <div className="card-header">
            <h3><MdAnalytics /> Key Metrics</h3>
          </div>
          <div className="metrics-grid">
            <div className="metric-item">
              <div className="metric-icon">
                <FaUsers />
              </div>
              <div className="metric-content">
                <span className="metric-value">{businessData.employees}</span>
                <span className="metric-label">Employees</span>
              </div>
            </div>
            <div className="metric-item">
              <div className="metric-icon">
                <FaFileInvoiceDollar />
              </div>
              <div className="metric-content">
                <span className="metric-value">{businessData.revenue || 'N/A'}</span>
                <span className="metric-label">Revenue</span>
              </div>
            </div>
          </div>
        </div>

        {/* Business Operations Card */}
        <div className="business-card operations-card">
          <div className="card-header">
            <h3><FaIndustry /> Business Operations</h3>
          </div>
          <div className="operations-list">
            <div className="operation-item">
              <div className="operation-icon">
                <FaHandshake />
              </div>
              <div className="operation-content">
                <h4>Partnerships</h4>
                <p>Manage business partnerships and collaborations</p>
              </div>
            </div>
            <div className="operation-item">
              <div className="operation-icon">
                <FaGlobe />
              </div>
              <div className="operation-content">
                <h4>Market Expansion</h4>
                <p>Track market expansion strategies and progress</p>
              </div>
            </div>
            <div className="operation-item">
              <div className="operation-icon">
                <FaLightbulb />
              </div>
              <div className="operation-content">
                <h4>Innovation</h4>
                <p>Monitor innovation projects and R&D activities</p>
              </div>
            </div>
          </div>
        </div>

        {/* Growth & Trends Card */}
        <div className="business-card growth-card">
          <div className="card-header">
            <h3><MdTrendingUp /> Growth & Trends</h3>
          </div>
          <div className="growth-content">
            <div className="trend-item">
              <div className="trend-header">
                <span className="trend-title">Market Position</span>
                <span className="trend-status positive">Growing</span>
              </div>
              <div className="trend-bar">
                <div className="trend-progress" style={{ width: '75%' }}></div>
              </div>
            </div>
            <div className="trend-item">
              <div className="trend-header">
                <span className="trend-title">Customer Satisfaction</span>
                <span className="trend-status positive">High</span>
              </div>
              <div className="trend-bar">
                <div className="trend-progress" style={{ width: '90%' }}></div>
              </div>
            </div>
            <div className="trend-item">
              <div className="trend-header">
                <span className="trend-title">Revenue Growth</span>
                <span className="trend-status neutral">Stable</span>
              </div>
              <div className="trend-bar">
                <div className="trend-progress" style={{ width: '60%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="business-card actions-card">
          <div className="card-header">
            <h3><FaRocket /> Quick Actions</h3>
          </div>
          <div className="actions-grid">
            <button className="action-button">
              <FaChartLine />
              <span>Generate Report</span>
            </button>
            <button className="action-button">
              <FaCalendarAlt />
              <span>Schedule Meeting</span>
            </button>
            <button className="action-button">
              <FaUsers />
              <span>Add Employee</span>
            </button>
            <button className="action-button">
              <FaFileInvoiceDollar />
              <span>Create Invoice</span>
            </button>
          </div>
        </div>

        {/* Recent Activities Card */}
        <div className="business-card activities-card">
          <div className="card-header">
            <h3><MdAssessment /> Recent Activities</h3>
          </div>
          <div className="activities-list">
            <div className="activity-item">
              <div className="activity-icon">
                <FaFileInvoiceDollar />
              </div>
              <div className="activity-content">
                <h4>Invoice Generated</h4>
                <p>Invoice #INV-001 created for Client A</p>
                <span className="activity-time">2 hours ago</span>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-icon">
                <FaUsers />
              </div>
              <div className="activity-content">
                <h4>New Employee Added</h4>
                <p>John Doe joined as Senior Developer</p>
                <span className="activity-time">1 day ago</span>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-icon">
                <FaHandshake />
              </div>
              <div className="activity-content">
                <h4>Partnership Meeting</h4>
                <p>Meeting scheduled with TechCorp</p>
                <span className="activity-time">2 days ago</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Business;


