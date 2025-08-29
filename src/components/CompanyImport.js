import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaBuilding, FaEye, FaPlus, FaExclamationTriangle, FaClock, FaSearch, FaFilter, FaDownload, FaFileAlt, FaUser, FaDollarSign, FaShieldAlt, FaChartBar, FaCalendar } from 'react-icons/fa';
import { supabase } from './SupabaseClient';
import './CompanyImport.css';

const CompanyImport = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('statutory');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('Statutory');
  const [loading, setLoading] = useState(false);
  const [companyData, setCompanyData] = useState({});
  const [documents, setDocuments] = useState([]);
  const [insights, setInsights] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Memoized fetch functions to prevent unnecessary re-renders
  const fetchCompanyData = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch from user_profiles table
      const { data: userProfile, error: userError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      // Fetch from company_info table
      const { data: companyInfo, error: companyError } = await supabase
        .from('company_info')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (userError && userError.code !== 'PGRST116') console.warn('User profile error:', userError);
      if (companyError && companyError.code !== 'PGRST116') console.warn('Company info error:', companyError);

      setCompanyData({
        name: userProfile?.company_name || 'Company Name Not Set',
        legalForm: companyInfo?.legal_form || 'Not Specified',
        status: userProfile?.status || 'Not Specified',
        incorporationDate: companyInfo?.incorporation_date || 'Not Specified',
        registrationNumber: companyInfo?.reg_number || 'Not Specified',
        vatNumber: companyInfo?.vat_number || 'Not Specified',
        address: userProfile?.address || 'Not Specified',
        phone: userProfile?.phone || 'Not Specified',
        email: userProfile?.email || 'Not Specified',
        businessActivity: companyInfo?.business_activity || 'Not Specified'
      });
    } catch (error) {
      console.error('Error fetching company data:', error);
      setCompanyData({
        name: 'Error Loading Company Data',
        legalForm: 'Error',
        status: 'Error',
        incorporationDate: 'Error',
        registrationNumber: 'Error',
        vatNumber: 'Error',
        address: 'Error',
        phone: 'Error',
        email: 'Error',
        businessActivity: 'Error'
      });
    }
  }, []);

  const fetchDocuments = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch documents from various tables based on your database structure
      const { data: kycDocs, error: kycError } = await supabase
        .from('kyc_documents')
        .select('*')
        .eq('user_id', user.id);

      const { data: financialDocs, error: financialError } = await supabase
        .from('financial_documents')
        .select('*')
        .eq('user_id', user.id);

      // Combine and format documents
      const allDocs = [];
      
      if (kycDocs && !kycError) {
        kycDocs.forEach(doc => {
          allDocs.push({
            id: doc.id,
            name: doc.doc_type || 'KYC Document',
            date: new Date(doc.created_at).toLocaleDateString(),
            size: doc.file_size || 'Unknown',
            type: doc.file_type || 'PDF',
            status: doc.status || 'Pending',
            category: 'compliance',
            source: 'KYC Upload'
          });
        });
      }

      if (financialDocs && !financialError) {
        financialDocs.forEach(doc => {
          allDocs.push({
            id: doc.id,
            name: doc.document_name || 'Financial Document',
            date: new Date(doc.created_at).toLocaleDateString(),
            size: doc.file_size || 'Unknown',
            type: doc.file_type || 'PDF',
            status: doc.status || 'Valid',
            category: 'financial',
            source: 'Financial Upload'
          });
        });
      }

      setDocuments(allDocs);
    } catch (error) {
      console.error('Error fetching documents:', error);
      setDocuments([]);
    }
  }, []);

  const fetchInsights = useCallback(async () => {
    try {
      // Generate insights based on available company data
      const insightsList = [];
      
      if (companyData.vatNumber && companyData.vatNumber !== 'Not Specified') {
        insightsList.push({
          title: "Tax Profile",
          description: "VAT registered company with tax obligations",
          source: "From company registration data"
        });
      }

      if (companyData.legalForm && companyData.legalForm !== 'Not Specified') {
        insightsList.push({
          title: "Corporate Structure",
          description: `${companyData.legalForm} company structure`,
          source: "From company formation data"
        });
      }

      if (companyData.businessActivity && companyData.businessActivity !== 'Not Specified') {
        insightsList.push({
          title: "Business Activity",
          description: companyData.businessActivity,
          source: "From company profile"
        });
      }

      // Add default insight if none available
      if (insightsList.length === 0) {
        insightsList.push({
          title: "Company Profile",
          description: "Complete your company profile to unlock insights",
          source: "Profile completion required"
        });
      }

      setInsights(insightsList);
    } catch (error) {
      console.error('Error generating insights:', error);
      setInsights([{
        title: "Error",
        description: "Unable to generate insights",
        source: "System error"
      }]);
    }
  }, [companyData]);

  const fetchDeadlines = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch deadlines from your database
      const { data: deadlineData, error: deadlineError } = await supabase
        .from('company_deadlines')
        .select('*')
        .eq('user_id', user.id)
        .gte('due_date', new Date().toISOString())
        .order('due_date', { ascending: true });

      if (deadlineError && deadlineError.code !== 'PGRST116') {
        console.warn('Error fetching deadlines:', deadlineError);
      }

      if (deadlineData && deadlineData.length > 0) {
        const formattedDeadlines = deadlineData.map(deadline => {
          const dueDate = new Date(deadline.due_date);
          const today = new Date();
          const daysRemaining = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
          
          return {
            title: deadline.title || 'Upcoming Deadline',
            dueDate: dueDate.toLocaleDateString(),
            daysRemaining: daysRemaining,
            source: deadline.source || 'Company System',
            priority: daysRemaining <= 30 ? 'high' : daysRemaining <= 60 ? 'medium' : 'low'
          };
        });
        setDeadlines(formattedDeadlines);
      } else {
        // Set default deadlines based on company type
        const defaultDeadlines = [
          {
            title: "Annual Report Filing",
            dueDate: new Date(new Date().getFullYear() + 1, 0, 31).toLocaleDateString(),
            daysRemaining: 365,
            source: "Annual Compliance",
            priority: "low"
          },
          {
            title: "Tax Return Filing",
            dueDate: new Date(new Date().getFullYear(), 3, 30).toLocaleDateString(),
            daysRemaining: 120,
            source: "Tax Compliance",
            priority: "medium"
          }
        ];
        setDeadlines(defaultDeadlines);
      }
    } catch (error) {
      console.error('Error fetching deadlines:', error);
      setDeadlines([]);
    }
  }, []);

  // Initialize data only once on component mount
  useEffect(() => {
    if (!isInitialized) {
      setLoading(true);
      setIsInitialized(true);
      
      // Fetch data sequentially to avoid overwhelming the database
      const initializeData = async () => {
        try {
          await fetchCompanyData();
          await fetchDocuments();
          await fetchDeadlines();
          // Fetch insights after company data is loaded
          await fetchInsights();
        } catch (error) {
          console.error('Error initializing data:', error);
        } finally {
          setLoading(false);
        }
      };

      initializeData();
    }
  }, [isInitialized, fetchCompanyData, fetchDocuments, fetchDeadlines, fetchInsights]);

  // Update insights when company data changes
  useEffect(() => {
    if (isInitialized && Object.keys(companyData).length > 0) {
      fetchInsights();
    }
  }, [companyData, fetchInsights, isInitialized]);

  const documentCategories = [
    { id: 'statutory', name: 'Statutory Documents', icon: FaFileAlt, count: documents.filter(d => d.category === 'statutory').length },
    { id: 'ownership', name: 'Ownership Documents', icon: FaUser, count: documents.filter(d => d.category === 'ownership').length },
    { id: 'tax', name: 'Tax Documents', icon: FaDollarSign, count: documents.filter(d => d.category === 'tax').length },
    { id: 'management', name: 'Management Documents', icon: FaUser, count: documents.filter(d => d.category === 'management').length },
    { id: 'compliance', name: 'Compliance Documents', icon: FaShieldAlt, count: documents.filter(d => d.category === 'compliance').length },
    { id: 'financial', name: 'Financial Documents', icon: FaFileAlt, count: documents.filter(d => d.category === 'financial').length }
  ];

  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
  };

  const handleUploadDocument = () => {
    // Implement document upload functionality
    console.log('Uploading document');
  };

  const handleViewDocument = (document) => {
    // Implement document viewing functionality
    console.log('Viewing document:', document.name);
  };

  const handleDownloadDocument = (document) => {
    // Implement document download functionality
    console.log('Downloading document:', document.name);
  };

  const handleFullCompanyProfile = () => {
    // Navigate to generate-forms page
    navigate('/generate-forms');
  };

  const handleAddDocument = () => {
    // Open document upload modal or navigate to upload page
    console.log('Adding new document');
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return '#FF6B6B';
      case 'medium':
        return '#FFA726';
      default:
        return '#4ECDC4';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high':
        return <FaExclamationTriangle size={16} color="#FF6B6B" />;
      case 'medium':
        return <FaClock size={16} color="#FFA726" />;
      default:
        return <FaClock size={16} color="#4ECDC4" />;
    }
  };

  const filteredDocuments = documents.filter(doc => {
    if (selectedCategory === 'statutory') return doc.category === 'statutory';
    if (selectedCategory === 'ownership') return doc.category === 'ownership';
    if (selectedCategory === 'tax') return doc.category === 'tax';
    if (selectedCategory === 'management') return doc.category === 'management';
    if (selectedCategory === 'compliance') return doc.category === 'compliance';
    if (selectedCategory === 'financial') return doc.category === 'financial';
    return true;
  });

  // Show minimal loading state
  if (loading && !isInitialized) {
    return (
      <div className="company-import-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading company data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="company-import-container">
      {/* Header Section */}
      <div className="company-import-header">
        <div className="header-left">
          <div className="header-icon">
            <FaBuilding size={24} />
          </div>
          <div className="header-text">
            <h1 className="header-title">Company </h1>
            <p className="header-subtitle">Document-centric corporate management system</p>
          </div>
        </div>
        <div className="header-actions">
          <button className="btn-profile" onClick={handleFullCompanyProfile}>
            <FaEye size={16} />
            <span>Full Company Profile</span>
          </button>
          <button className="btn-add-document" onClick={handleAddDocument}>
            <FaPlus size={16} />
            <span>Add Document</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="company-import-content">
        {/* Company Overview Panel */}
        <div className="content-panel company-overview">
          <div className="panel-header">
            <div className="panel-title">
              <FaBuilding size={18} />
              <span>Company Overview</span>
            </div>
            <div className="panel-tag">
              Document-derived data
            </div>
          </div>
          <div className="panel-content">
            <div className="info-row">
              <span className="info-label">Company Name:</span>
              <span className="info-value">{companyData.name}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Legal Form:</span>
              <span className="info-value">{companyData.legalForm}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Status:</span>
              <span className="info-value status-active">{companyData.status}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Incorporation Date:</span>
              <span className="info-value">{companyData.incorporationDate}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Registration Number:</span>
              <span className="info-value">{companyData.registrationNumber}</span>
            </div>
            <div className="info-row">
              <span className="info-label">VAT Number:</span>
              <span className="info-value">{companyData.vatNumber}</span>
            </div>
          </div>
        </div>

        {/* Document-Based Deadlines Panel */}
        <div className="content-panel deadlines">
          <div className="panel-header">
            <div className="panel-title">
              <FaExclamationTriangle size={18} />
              <span>Document-Based Deadlines</span>
            </div>
          </div>
          <div className="panel-content">
            {deadlines.length > 0 ? (
              deadlines.map((deadline, index) => (
                <div key={index} className="deadline-item">
                  <div className="deadline-header">
                    <div className="deadline-icon">
                      {getPriorityIcon(deadline.priority)}
                    </div>
                    <div className="deadline-info">
                      <h4 className="deadline-title">{deadline.title}</h4>
                      <p className="deadline-source">Source: {deadline.source}</p>
                    </div>
                  </div>
                  <div className="deadline-details">
                    <span className="deadline-date">Due {deadline.dueDate}</span>
                    <span className="deadline-days" style={{ color: getPriorityColor(deadline.priority) }}>
                      {deadline.daysRemaining} days
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-deadlines">
                <p>No upcoming deadlines</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Document Management Section */}
      
      {/* Top Header with Search and Filter */}
      <div className="search-header">
        <div className="search-section">
          <div className="search-bar">
            <FaSearch size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search documents and data..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
        <div className="filter-section">
          <span className="filter-label">Filter by:</span>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="filter-dropdown"
          >
            <option value="All">All Documents</option>
            <option value="Statutory">Statutory</option>
            <option value="Tax">Tax Documents</option>
            <option value="Financial">Financial Documents</option>
          </select>
        </div>
      </div>

      {/* Document Categories Row */}
      <div className="document-categories">
        {documentCategories.map((category) => (
          <div
            key={category.id}
            className={`category-card ${selectedCategory === category.id ? 'selected' : ''}`}
            onClick={() => handleCategorySelect(category.id)}
          >
            <div className="category-icon">
              <category.icon size={20} />
            </div>
            <div className="category-info">
              <h3 className="category-name">{category.name}</h3>
              <p className="category-count">{category.count} documents</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Area for Documents */}
      <div className="main-content-area">
        {/* Left Side - Documents Section */}
        <div className="documents-section">
          <div className="section-header">
            <h2 className="section-title">{documentCategories.find(c => c.id === selectedCategory)?.name || 'Documents'}</h2>
            <button className="upload-btn" onClick={handleUploadDocument}>
              <FaPlus size={16} />
              <span>Upload Document</span>
            </button>
          </div>
          
          <div className="documents-list">
            {filteredDocuments.length > 0 ? (
              filteredDocuments.map((document, index) => (
                <div key={index} className="document-item">
                  <div className="document-info">
                    <div className="document-icon">
                      <FaFileAlt size={20} />
                    </div>
                    <div className="document-details">
                      <h4 className="document-name">{document.name}</h4>
                      <p className="document-meta">
                        {document.date} • {document.size} • {document.type}
                      </p>
                    </div>
                  </div>
                  <div className="document-actions">
                    <span className={`status-badge ${document.status.toLowerCase()}`}>{document.status}</span>
                    <button className="action-btn view" onClick={() => handleViewDocument(document)}>
                      <FaEye size={16} />
                    </button>
                    <button className="action-btn download" onClick={() => handleDownloadDocument(document)}>
                      <FaDownload size={16} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-documents">
                <p>No documents found in this category</p>
                <p>Upload your first document to get started</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar - Two Panels */}
        <div className="right-sidebar">
          {/* Document-Based Insights Panel */}
          <div className="insights-panel">
            <div className="panel-header">
              <FaChartBar size={18} />
              <h3>Document-Based Insights</h3>
            </div>
            <div className="insights-content">
              {insights.map((insight, index) => (
                <div key={index} className="insight-item">
                  <div className="insight-info">
                    <h4 className="insight-title">{insight.title}</h4>
                    <p className="insight-description">{insight.description}</p>
                  </div>
                  <span className="insight-source">{insight.source}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Document-Based Deadlines Panel */}
          <div className="deadlines-panel">
            <div className="panel-header">
              <FaCalendar size={18} />
              <h3>Document-Based Deadlines</h3>
            </div>
            <div className="deadlines-content">
              {deadlines.length > 0 ? (
                deadlines.map((deadline, index) => (
                  <div key={index} className="deadline-item">
                    <div className="deadline-header">
                      <div className="deadline-icon">
                        {getPriorityIcon(deadline.priority)}
                      </div>
                      <div className="deadline-info">
                        <h4 className="deadline-title">{deadline.title}</h4>
                        <p className="deadline-due">Due {deadline.dueDate} ({deadline.daysRemaining} days)</p>
                        <p className="deadline-source">Source: {deadline.source}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-deadlines">
                  <p>No upcoming deadlines</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyImport;
