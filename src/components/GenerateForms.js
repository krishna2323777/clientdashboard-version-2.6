import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import './GenerateForms.css';
import { 
  FaBuilding, 
  FaEnvelope, 
  FaPhone, 
  FaCalendarAlt, 
  FaUserTie, 
  FaUsers, 
  FaTimes,
  FaPlus,
  FaSearch,
  FaFilter,
  FaDownload,
  FaFileAlt,
  FaUser,
  FaDollarSign,
  FaShieldAlt,
  FaChartBar,
  FaCalendar,
  FaExclamationTriangle,
  FaClock,
  FaEye
} from 'react-icons/fa';
import { 
  MdBusinessCenter,
  MdEdit,
  MdSave,
  MdCancel,
  MdDashboard,  // for overview
  MdGavel,      // for legal
  MdAttachMoney, // for financial
  MdPeople,     // for management
  MdHistory    // for history
} from 'react-icons/md';

const GenerateForms = () => {
  // State declarations
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  
  // Document management state (from CompanyImport)
  const [selectedCategory, setSelectedCategory] = useState('statutory');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('Statutory');
  const [documents, setDocuments] = useState([]);
  const [insights, setInsights] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
  
  // Get navigation state
  const location = window.location;
  const searchParams = new URLSearchParams(location.search);
  const state = location.state || {};
  
  // Check if we should start in edit mode or specific tab
  const shouldStartEditing = state.editMode || state.addMode || state.addShareholder;
  const targetTab = state.activeTab || 'overview';
  const [formData, setFormData] = useState({
    name: '',
    type: 'Private Limited Company • Active',
    regNumber: '',
    vatNumber: '',
    incorporationDate: '',
    fiscalYearEnd: '',
    shareCapital: '',
    firstBookYear: '',
    email: '',
    phone: '',
    website: '',
    linkedin: '',
    address: '',
    vatFilingFreq: 'Quarterly',
    vatFilingMonths: '',
    corporateTaxNumber: '',
    employerRegistration: 'Yes',
    employerNumber: '',
    annualFilingDeadline: '',
    taxReturnDeadline: '',
    bankName: '',
    iban: '',
    bic: '',
    authorizedCapital: '',
    issuedCapital: '',
    paidUpCapital: '',
    numberOfShares: '',
    nominalValuePerShare: '',
    shareholders: [],
    directors: [],
    corporateHistory: []
  });
  const [corporateHistory, setCorporateHistory] = useState([]);
  const [showEventModal, setShowEventModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    date: '',
    description: ''
  });
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  // Fetch initial data
  useEffect(() => {
    getInitialData();
    
    // Set initial state based on navigation
    if (shouldStartEditing) {
      setIsEditing(true);
    }
    if (targetTab !== 'overview') {
      setActiveTab(targetTab);
    }
    
    // Handle adding director
    if (state.addMode) {
      handleAddDirectorFromKYC();
    }
    
    // Handle director editing
    if (state.directorToEdit) {
      // Pre-populate director data for editing
      console.log('Editing director:', state.directorToEdit);
      setActiveTab('management');
      setIsEditing(true);
      // Add a small delay to ensure the component is fully loaded
      setTimeout(() => {
        handleEditDirectorFromKYC();
      }, 100);
    }
    
    // Handle adding shareholder
    if (state.addShareholder) {
      setActiveTab('management');
      setIsEditing(true);
      // Add a small delay to ensure the component is fully loaded
      setTimeout(() => {
        handleAddShareholderFromKYC();
      }, 100);
    }
  }, []);

  const getInitialData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        await fetchCompanyData(user.id);
        await fetchDocuments();
        await fetchDeadlines();
        await fetchInsights();
      }
    } catch (error) {
      console.error('Error:', error);
    }
    setLoading(false);
  };

  // Document management functions (from CompanyImport)
  const fetchDocuments = async () => {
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
  };

  const fetchInsights = async () => {
    try {
      // Generate insights based on available company data
      const insightsList = [];
      
      if (formData.vatNumber && formData.vatNumber !== '') {
        insightsList.push({
          title: "Tax Profile",
          description: "VAT registered company with tax obligations",
          source: "From company registration data"
        });
      }

      if (formData.type && formData.type !== '') {
        insightsList.push({
          title: "Corporate Structure",
          description: `${formData.type.split(' • ')[0]} company structure`,
          source: "From company formation data"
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
  };

  const fetchDeadlines = async () => {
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
  };

  const fetchCompanyData = async (userId) => {
    try {
      // Try to fetch from company_info first
      let { data: companyData, error } = await supabase
        .from('company_info')
        .select('*')
        .eq('user_id', userId)
        .single();

      let directorsArr = [];
      let shareholdersArr = [];
      let corporateHistoryArr = [];

      if (error && error.code !== 'PGRST116') {
        console.log('Error fetching from company_info:', error);
      }

      if (companyData) {
        console.log('Company data received:', companyData);
        
        // Extract directors, shareholders, and corporate history
        if (companyData.directors) {
          directorsArr = typeof companyData.directors === 'string'
            ? JSON.parse(companyData.directors)
            : companyData.directors;
        }
        
        if (companyData.shareholders) {
          shareholdersArr = typeof companyData.shareholders === 'string'
            ? JSON.parse(companyData.shareholders)
            : companyData.shareholders;
        }
        
        if (companyData.corporate_history) {
          corporateHistoryArr = typeof companyData.corporate_history === 'string'
            ? JSON.parse(companyData.corporate_history)
            : companyData.corporate_history;
        }
      }

      // If no company_info found or no directors, try user_profiles
      if (!companyData || directorsArr.length === 0) {
        console.log('No company_info found or no directors, trying user_profiles...');
        const { data: userProfile, error: profileError } = await supabase
          .from('user_profiles')
          .select('directors, shareholders, corporate_history')
          .eq('user_id', userId)
          .single();
        
        if (profileError && profileError.code !== 'PGRST116') {
          console.log('Error fetching from user_profiles:', profileError);
        }
        
        if (userProfile) {
          console.log('User profile data received:', userProfile);
          
          if (userProfile.directors && directorsArr.length === 0) {
            directorsArr = typeof userProfile.directors === 'string'
              ? JSON.parse(userProfile.directors)
              : userProfile.directors;
          }
          
          if (userProfile.shareholders && shareholdersArr.length === 0) {
            shareholdersArr = typeof userProfile.shareholders === 'string'
              ? JSON.parse(userProfile.shareholders)
              : userProfile.shareholders;
          }
          
          if (userProfile.corporate_history && corporateHistoryArr.length === 0) {
            corporateHistoryArr = typeof userProfile.corporate_history === 'string'
              ? JSON.parse(userProfile.corporate_history)
              : userProfile.corporate_history;
          }
        }
      }

      // If still no directors, try target_companies
      if (directorsArr.length === 0) {
        console.log('No directors found, trying target_companies...');
        const { data: targetCompanies, error: targetError } = await supabase
          .from('target_companies')
          .select('directors, shareholders, corporate_history')
          .eq('user_id', userId);
        
        if (targetError) {
          console.log('Error fetching from target_companies:', targetError);
        }
        
        if (targetCompanies && targetCompanies.length > 0) {
          console.log('Target companies data received:', targetCompanies);
          
          // Use the first company's data
          const firstCompany = targetCompanies[0];
          
          if (firstCompany?.directors && directorsArr.length === 0) {
            directorsArr = typeof firstCompany.directors === 'string'
              ? JSON.parse(firstCompany.directors)
              : firstCompany.directors;
          }
          
          if (firstCompany?.shareholders && shareholdersArr.length === 0) {
            shareholdersArr = typeof firstCompany.shareholders === 'string'
              ? JSON.parse(firstCompany.shareholders)
              : firstCompany.shareholders;
          }
          
          if (firstCompany?.corporate_history && corporateHistoryArr.length === 0) {
            corporateHistoryArr = typeof firstCompany.corporate_history === 'string'
              ? JSON.parse(firstCompany.corporate_history)
              : firstCompany.corporate_history;
          }
        }
      }

      console.log('Final directors array:', directorsArr);
      console.log('Final shareholders array:', shareholdersArr);
      console.log('Final corporate history array:', corporateHistoryArr);

      // Set form data with comprehensive information
        setFormData(prev => ({
          ...prev,
        name: companyData?.company_name || '',
        type: `${companyData?.company_type || 'Private Limited Company'} • ${companyData?.status || 'Active'}`,
        regNumber: companyData?.reg_number || '',
        incorporationDate: companyData?.incorporation_date || '',
        fiscalYearEnd: companyData?.fiscal_year_end || '',
        shareCapital: companyData?.share_capital || '',
        firstBookYear: companyData?.first_book_year || '',
        vatNumber: companyData?.vat_number || '',
        vatFilingFreq: companyData?.vat_filing_freq || 'Quarterly',
        vatFilingMonths: companyData?.vat_filing_months || '',
        corporateTaxNumber: companyData?.corporate_tax_number || '',
        employerRegistration: companyData?.employer_registration || 'Yes',
        employerNumber: companyData?.employer_number || '',
        annualFilingDeadline: companyData?.annual_filing_deadline || '',
        taxReturnDeadline: companyData?.tax_return_deadline || '',
        bankName: companyData?.bank_name || '',
        iban: companyData?.iban || '',
        bic: companyData?.bic || '',
        email: companyData?.email || '',
        phone: companyData?.phone || '',
        website: companyData?.website || '',
        linkedin: companyData?.linkedin || '',
        address: companyData?.registered_address || '',
        authorizedCapital: companyData?.authorized_capital || '',
        issuedCapital: companyData?.issued_capital || '',
        paidUpCapital: companyData?.paid_up_capital || '',
        numberOfShares: companyData?.number_of_shares || '',
        nominalValuePerShare: companyData?.nominal_value_per_share || '',
        shareholders: shareholdersArr,
        directors: directorsArr,
        corporateHistory: corporateHistoryArr
      }));

    } catch (error) {
      console.error('Error fetching company data:', error);
    }
  };

  // Your existing handler functions
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    setShowConfirmDialog(true);
  };

  const handleConfirmSave = async () => {
    try {
      // Prepare data for company_info update
      const updateData = {
        company_name: formData.name,
        company_type: formData.type.split(' • ')[0],
        status: formData.type.split(' • ')[1],
        reg_number: formData.regNumber,
        incorporation_date: formData.incorporationDate,
        fiscal_year_end: formData.fiscalYearEnd,
        share_capital: formData.shareCapital,
        first_book_year: formData.firstBookYear,
        vat_number: formData.vatNumber,
        vat_filing_freq: formData.vatFilingFreq,
        vat_filing_months: formData.vatFilingMonths,
        corporate_tax_number: formData.corporateTaxNumber,
        employer_registration: formData.employerRegistration,
        employer_number: formData.employerNumber,
        annual_filing_deadline: formData.annualFilingDeadline,
        tax_return_deadline: formData.taxReturnDeadline,
        bank_name: formData.bankName,
        iban: formData.iban,
        bic: formData.bic,
        email: formData.email,
        phone: formData.phone,
        website: formData.website,
        linkedin: formData.linkedin,
        registered_address: formData.address,
        business_address: formData.address,
        authorized_capital: formData.authorizedCapital,
        issued_capital: formData.issuedCapital,
        paid_up_capital: formData.paidUpCapital,
        number_of_shares: formData.numberOfShares,
        nominal_value_per_share: formData.nominalValuePerShare,
        shareholders: formData.shareholders.map(shareholder => ({
          name: shareholder.name,
          type: shareholder.type,
          shares: shareholder.shares,
          percentage: shareholder.percentage,
          registration: shareholder.registration,
          country: shareholder.country
        })),
        directors: formData.directors.map(director => ({
          name: director.name,
          role: director.role,
          email: director.email,
          phone: director.phone,
          appointedDate: director.appointedDate
        })),
        corporate_history: formData.corporateHistory.map(event => ({
          title: event.title,
          date: event.date,
          description: event.description,
          created_at: event.created_at
        })),
        user_id: userId,
        updated_at: new Date().toISOString()
      };

      // Update company_info table
      const { data: existing } = await supabase
        .from('company_info')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (existing) {
        const { error: updateError } = await supabase
          .from('company_info')
          .update(updateData)
          .eq('user_id', userId);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from('company_info')
          .insert([{ ...updateData, user_id: userId }]);

        if (insertError) throw insertError;
      }

      // Update user_profiles table with new company name
      // Changed from .eq('id', userId) to .eq('user_id', userId)
      const { error: profileUpdateError } = await supabase
        .from('user_profiles')
        .update({ company_name: formData.name })
        .eq('user_id', userId);  // Use user_id instead of id

      if (profileUpdateError) throw profileUpdateError;

      setIsEditing(false);
      setShowConfirmDialog(false);
    } catch (error) {
      console.error('Error saving data:', error);
      alert('Error saving changes. Please try again.');
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData(prev => ({ ...prev })); // Reset to original data
  };

  const handleShareholderChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      shareholders: prev.shareholders.map((shareholder, i) => 
        i === index ? { ...shareholder, [field]: value } : shareholder
      )
    }));
  };

  const handleDirectorChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      directors: prev.directors.map((director, i) => 
        i === index ? { ...director, [field]: value } : director
      )
    }));
  };

  const handleAddDirector = () => {
    setFormData(prev => ({
      ...prev,
      directors: [...prev.directors, {
        name: '',
        role: '',
        email: '',
        phone: '',
        appointedDate: new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })
      }]
    }));
  };

  const handleRemoveDirector = (index) => {
    setFormData(prev => ({
      ...prev,
      directors: prev.directors.filter((_, i) => i !== index)
    }));
  };

  const handleAddShareholder = () => {
    setFormData(prev => ({
      ...prev,
      shareholders: [...prev.shareholders, {
        name: '',
        type: 'Corporate',
        shares: '0',
        percentage: '0',
        registration: '', // Added registration field
        country: '' // Added country field
      }]
    }));
  };

  // Handle adding shareholder from KYC navigation
  const handleAddShareholderFromKYC = () => {
    if (state.addShareholder) {
      handleAddShareholder();
    }
  };

  // Handle editing director from KYC navigation
  const handleEditDirectorFromKYC = () => {
    if (state.directorToEdit) {
      // Find the director in the current list and update it
      const directorIndex = formData.directors.findIndex(d => 
        d.name === state.directorToEdit.name || 
        d.fullName === state.directorToEdit.fullName
      );
      
      if (directorIndex !== -1) {
        // Update the director data
        setFormData(prev => ({
          ...prev,
          directors: prev.directors.map((director, index) => 
            index === directorIndex ? { ...director, ...state.directorToEdit } : director
          )
        }));
      } else {
        // Add the director if not found
        setFormData(prev => ({
          ...prev,
          directors: [...prev.directors, {
            name: state.directorToEdit.fullName || state.directorToEdit.name,
            role: state.directorToEdit.role || 'Director',
            email: state.directorToEdit.email || '',
            phone: state.directorToEdit.phone || '',
            appointedDate: state.directorToEdit.appointedDate || new Date().toLocaleDateString()
          }]
        }));
      }
    }
  };

  // Handle adding director from KYC navigation
  const handleAddDirectorFromKYC = () => {
    if (state.addMode) {
      setActiveTab('management');
      setIsEditing(true);
      // Add a small delay to ensure the component is fully loaded
      setTimeout(() => {
        handleAddDirector();
      }, 100);
    }
  };

  const handleRemoveShareholder = (index) => {
    setFormData(prev => ({
      ...prev,
      shareholders: prev.shareholders.filter((_, i) => i !== index)
    }));
  };

  const calculateTotalShares = () => {
    const shareholders = Array.isArray(formData.shareholders) ? formData.shareholders : [];
    return shareholders.reduce((sum, shareholder) => {
      // Ensure shares is a string and handle undefined/null values
      const sharesValue = shareholder?.shares || '0';
      const sharesString = String(sharesValue);
      const cleanShares = sharesString.replace(/,/g, '');
      return sum + parseInt(cleanShares || 0);
    }, 0);
  };

  const updateShareholderPercentages = () => {
    const totalShares = calculateTotalShares();
    setFormData(prev => ({
      ...prev,
      shareholders: prev.shareholders.map(shareholder => {
        // Ensure shares is a string and handle undefined/null values
        const sharesValue = shareholder?.shares || '0';
        const sharesString = String(sharesValue);
        const cleanShares = sharesString.replace(/,/g, '');
        const sharesNumber = parseInt(cleanShares || 0);
        
        return {
        ...shareholder,
        percentage: totalShares > 0 
            ? ((sharesNumber / totalShares) * 100).toFixed(0)
          : '0'
        };
      })
    }));
  };

  const handleCompanyTypeChange = (companyType) => {
    const currentStatus = formData.type.split(' • ')[1];
    setFormData(prev => ({
      ...prev,
      type: `${companyType} • ${currentStatus}`
    }));
  };

  const handleStatusChange = (status) => {
    const currentType = formData.type.split(' • ')[0];
    setFormData(prev => ({
      ...prev,
      type: `${currentType} • ${status}`
    }));
  };

  const handleAddHistoryEvent = () => {
    setShowEventModal(true);
    setNewEvent({
      title: '',
      date: '',
      description: ''
    });
  };

  const handleSaveEvent = () => {
    if (!newEvent.title || !newEvent.date) {
      alert('Please fill in required fields');
      return;
    }
  
    const eventToAdd = {
      ...newEvent,
      created_at: new Date().toISOString()
    };
  
    setFormData(prev => ({
      ...prev,
      corporateHistory: [...(prev.corporateHistory || []), eventToAdd]
    }));
  
    setShowEventModal(false);
    setNewEvent({
      title: '',
      date: '',
      description: ''
    });
  };
  
  const handleCancelEvent = () => {
    setShowEventModal(false);
    setNewEvent({
      title: '',
      date: '',
      description: ''
    });
  };

  const handleRemoveHistoryEvent = (index) => {
    if (window.confirm('Are you sure you want to remove this event?')) {
      setFormData(prev => ({
        ...prev,
        corporateHistory: prev.corporateHistory.filter((_, i) => i !== index)
      }));
    }
  };

  const renderLegalAndCompliance = () => {
    return (
      <div className="legal-compliance-section">
        <h2 className="section-title">Legal & Compliance Information</h2>
        
        <div className="legal-grid">
          {/* Tax Registration Card */}
          <div className="legal-card-dark">
            <h3>Tax Registration</h3>
            <div className="form-group1">
              <label>VAT Number</label>
              {isEditing ? (
                <input
                  type="text"
                  className="form-control"
                  value={formData.vatNumber}
                  onChange={(e) => handleInputChange('vatNumber', e.target.value)}
                />
              ) : (
                <p>{formData.vatNumber || 'NL123456789B01'}</p>
              )}
            </div>
            <div className="form-group1">
              <label>VAT Filing Frequency</label>
              {isEditing ? (
                <select
                  className="form-control"
                  value={formData.vatFilingFreq}
                  onChange={(e) => handleInputChange('vatFilingFreq', e.target.value)}
                >
                  <option value="Monthly">Monthly</option>
                  <option value="Quarterly">Quarterly</option>
                  <option value="Yearly">Yearly</option>
                </select>
              ) : (
                <p>{formData.vatFilingFreq || 'Quarterly'}</p>
              )}
            </div>
            <div className="form-group1">
              <label>VAT Filing Months</label>
              {isEditing ? (
                <input
                  type="text"
                  className="form-control"
                  value={formData.vatFilingMonths}
                  onChange={(e) => handleInputChange('vatFilingMonths', e.target.value)}
                />
              ) : (
                <p>{formData.vatFilingMonths}</p>
              )}
            </div>
            <div className="form-group1">
              <label>Corporate Tax Number</label>
              {isEditing ? (
                <input
                  type="text"
                  className="form-control"
                  value={formData.corporateTaxNumber}
                  onChange={(e) => handleInputChange('corporateTaxNumber', e.target.value)}
                />
              ) : (
                <p>{formData.corporateTaxNumber}</p>
              )}
            </div>
            <div className="form-group1">
              <label>Employer Registration</label>
              {isEditing ? (
                <select
                  className="form-control"
                  value={formData.employerRegistration}
                  onChange={(e) => handleInputChange('employerRegistration', e.target.value)}
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              ) : (
                <p>{formData.employerRegistration}</p>
              )}
            </div>
            <div className="form-group1">
              <label>Employer Number</label>
              {isEditing ? (
                <input
                  type="text"
                  className="form-control"
                  value={formData.employerNumber}
                  onChange={(e) => handleInputChange('employerNumber', e.target.value)}
                />
              ) : (
                <p>{formData.employerNumber}</p>
              )}
            </div>
          </div>
  
          <div className="legal-grid-right">
            {/* Fiscal Information Card */}
            <div className="legal-card-dark">
              <h3>Fiscal Information</h3>
              <div className="form-group1">
                <label>Fiscal Year End</label>
                {isEditing ? (
                  <input
                    type="text"
                    className="form-control"
                    value={formData.fiscalYearEnd}
                    onChange={(e) => handleInputChange('fiscalYearEnd', e.target.value)}
                  />
                ) : (
                  <p>{formData.fiscalYearEnd}</p>
                )}
              </div>
              <div className="form-group1">
                <label>First Book Year End</label>
                {isEditing ? (
                  <input
                    type="text"
                    className="form-control"
                    value={formData.firstBookYear}
                    onChange={(e) => handleInputChange('firstBookYear', e.target.value)}
                  />
                ) : (
                  <p>{formData.firstBookYear}</p>
                )}
              </div>
              <div className="form-group1">
                <label>Annual Accounts Filing Deadline</label>
                {isEditing ? (
                  <input
                    type="text"
                    className="form-control"
                    value={formData.annualFilingDeadline}
                    onChange={(e) => handleInputChange('annualFilingDeadline', e.target.value)}
                  />
                ) : (
                  <p>{formData.annualFilingDeadline}</p>
                )}
              </div>
              <div className="form-group1">
                <label>Corporate Tax Return Deadline</label>
                {isEditing ? (
                  <input
                    type="text"
                    className="form-control"
                    value={formData.taxReturnDeadline}
                    onChange={(e) => handleInputChange('taxReturnDeadline', e.target.value)}
                  />
                ) : (
                  <p>{formData.taxReturnDeadline}</p>
                )}
              </div>
            </div>
  
            {/* Bank Details Card */}
            <div className="legal-card-dark">
              <h3>Bank Details</h3>
              <div className="form-group1">
                <label>Bank Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    className="form-control"
                    value={formData.bankName}
                    onChange={(e) => handleInputChange('bankName', e.target.value)}
                  />
                ) : (
                  <p>{formData.bankName}</p>
                )}
              </div>
              <div className="form-group1">
                <label>Account Number (IBAN)</label>
                {isEditing ? (
                  <input
                    type="text"
                    className="form-control"
                    value={formData.iban}
                    onChange={(e) => handleInputChange('iban', e.target.value)}
                  />
                ) : (
                  <p>{formData.iban}</p>
                )}
              </div>
              <div className="form-group1">
                <label>BIC/SWIFT</label>
                {isEditing ? (
                  <input
                    type="text"
                    className="form-control"
                    value={formData.bic}
                    onChange={(e) => handleInputChange('bic', e.target.value)}
                  />
                ) : (
                  <p>{formData.bic}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderFinancialDetails = () => {
    return (
      <div className="financial-details-section">
        <h2 className="section-title">Financial Details</h2>
        
        {/* Capital Structure Section */}
        <div className="capital-section">
          <h3>Capital Structure</h3>
          <div className="capital-grid">
            <div className="capital-card">
              <label>Authorized Capital</label>
              {isEditing ? (
                <input
                  type="text"
                  className="form-control"
                  value={formData.authorizedCapital}
                  onChange={(e) => handleInputChange('authorizedCapital', e.target.value)}
                />
              ) : (
                <p className="amount">{formData.authorizedCapital}</p>
              )}
            </div>
            <div className="capital-card">
              <label>Issued Capital</label>
              {isEditing ? (
                <input
                  type="text"
                  className="form-control"
                  value={formData.issuedCapital}
                  onChange={(e) => handleInputChange('issuedCapital', e.target.value)}
                />
              ) : (
                <p className="amount">{formData.issuedCapital}</p>
              )}
            </div>
            <div className="capital-card">
              <label>Paid-Up Capital</label>
              {isEditing ? (
                <input
                  type="text"
                  className="form-control"
                  value={formData.paidUpCapital}
                  onChange={(e) => handleInputChange('paidUpCapital', e.target.value)}
                />
              ) : (
                <p className="amount">{formData.paidUpCapital}</p>
              )}
            </div>
            <div className="capital-card">
              <label>Number of Shares</label>
              {isEditing ? (
                <input
                  type="text"
                  className="form-control"
                  value={formData.numberOfShares}
                  onChange={(e) => handleInputChange('numberOfShares', e.target.value)}
                />
              ) : (
                <p className="amount">{formData.numberOfShares}</p>
              )}
            </div>
            <div className="capital-card">
              <label>Nominal Value per Share</label>
              {isEditing ? (
                <input
                  type="text"
                  className="form-control"
                  value={formData.nominalValuePerShare}
                  onChange={(e) => handleInputChange('nominalValuePerShare', e.target.value)}
                />
              ) : (
                <p className="amount">{formData.nominalValuePerShare}</p>
              )}
            </div>
          </div>
        </div>

        {/* Shareholding Structure Section */}
        {renderShareholdingStructure()}
      </div>
    );
  };

  const renderShareholdingStructure = () => {
    // Ensure shareholders is always an array
    const shareholders = Array.isArray(formData.shareholders) ? formData.shareholders : [];
    
    return (
      <div className="shareholding-section">
        <div className="section-header">
          <h3>Shareholding Structure</h3>
          {isEditing && (
            <button className="btn-add-shareholder" onClick={handleAddShareholder}>
              <FaPlus /> Add Shareholder
            </button>
          )}
        </div>
        <div className="shareholding-table">
          <div className="table-header">
            <span>Shareholder</span>
            <span>Type</span>
            <span>Shares</span>
            <span>Percentage</span>
            {isEditing && <span>Actions</span>}
          </div>
          {shareholders.map((shareholder, index) => (
            <div key={index} className="table-row">
              {isEditing ? (
                <>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Shareholder Name"
                    value={shareholder.name}
                    onChange={(e) => handleShareholderChange(index, 'name', e.target.value)}
                  />
                  <select
                    className="form-control"
                    value={shareholder.type}
                    onChange={(e) => handleShareholderChange(index, 'type', e.target.value)}
                  >
                    <option value="Individual">Individual</option>
                    <option value="Corporate">Corporate</option>
                  </select>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Number of Shares"
                    value={shareholder.shares || ''}
                    onChange={(e) => {
                      const newShares = e.target.value || '0';
                      handleShareholderChange(index, 'shares', newShares);
                      // Add a small delay to ensure state is updated before calculating percentages
                      setTimeout(() => {
                      updateShareholderPercentages();
                      }, 100);
                    }}
                  />
                  <span className="percentage">{shareholder.percentage}%</span>
                  <button 
                    className="btn-remove-shareholder"
                    onClick={() => handleRemoveShareholder(index)}
                  >
                    <FaTimes />
                  </button>
                </>
              ) : (
                <>
                  <span>{shareholder.name}</span>
                  <span>{shareholder.type}</span>
                  <span>{shareholder.shares}</span>
                  <span>{shareholder.percentage}%</span>
                </>
              )}
            </div>
          ))}
          <div className="table-footer">
            <span>Total</span>
            <span></span>
            <span>{calculateTotalShares().toLocaleString()}</span>
            <span>100%</span>
            {isEditing && <span></span>}
          </div>
        </div>
      </div>
    );
  };

  const renderManagementAndOwnership = () => {
    // Ensure arrays are always arrays
    const directors = Array.isArray(formData.directors) ? formData.directors : [];
    const shareholders = Array.isArray(formData.shareholders) ? formData.shareholders : [];
    
    return (
      <div className="management-section">
        <div className="management-header">
          <h2 className="section-title">Management & Ownership</h2>
          {isEditing && (
            <button className="btn-add-person" onClick={handleAddDirector}>
              <FaPlus /> Add Person
            </button>
          )}
        </div>

        {/* Directors Section */}
        <h3 className="subsection-title">Directors</h3>
        <div className="directors-grid">
          {directors.length === 0 && !isEditing ? (
            <div className="empty-state">
              <p>No directors added yet</p>
            </div>
          ) : (
            directors.map((director, index) => (
              <div key={index} className="person-card">
                {isEditing && (
                  <button className="btn-remove" onClick={() => handleRemoveDirector(index)}>
                    <FaTimes />
                  </button>
                )}
                <div className="person-icon">
                  <FaUserTie className="text-2xl text-gray-600" />
                </div>
                <div className="person-info">
                  {isEditing ? (
                    <>
                      <input
                        type="text"
                        className="form-control name-input"
                        placeholder="Name"
                        value={director.name}
                        onChange={(e) => handleDirectorChange(index, 'name', e.target.value)}
                      />
                      <input
                        type="text"
                        className="form-control role-input"
                        placeholder="Role"
                        value={director.role}
                        onChange={(e) => handleDirectorChange(index, 'role', e.target.value)}
                      />
                      <div className="contact-info">
                        <div className="info-item">
                          <FaEnvelope className="text-gray-500" />
                          <input
                            type="email"
                            className="form-control"
                            placeholder="Email"
                            value={director.email}
                            onChange={(e) => handleDirectorChange(index, 'email', e.target.value)}
                          />
                        </div>
                        <div className="info-item">
                          <FaPhone className="text-gray-500" />
                          <input
                            type="tel"
                            className="form-control"
                            placeholder="Phone"
                            value={director.phone}
                            onChange={(e) => handleDirectorChange(index, 'phone', e.target.value)}
                          />
                        </div>
                        <div className="info-item">
                          <FaCalendarAlt className="text-gray-500" />
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Appointed Date"
                            value={director.appointedDate}
                            onChange={(e) => handleDirectorChange(index, 'appointedDate', e.target.value)}
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <h4>{director.name}</h4>
                      <p className="role">{director.role}</p>
                      <div className="contact-info">
                        <div className="info-item">
                          <FaEnvelope className="text-gray-500" />
                          <p>{director.email}</p>
                        </div>
                        <div className="info-item">
                          <FaPhone className="text-gray-500" />
                          <p>{director.phone}</p>
                        </div>
                        <div className="info-item">
                          <FaCalendarAlt className="text-gray-500" />
                          <p>Appointed: {director.appointedDate}</p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Shareholders Section */}
        <h3 className="subsection-title">Shareholders</h3>
        <div className="shareholders-grid">
          {shareholders.length === 0 && !isEditing ? (
            <div className="empty-state">
              <p>No shareholders added yet</p>
            </div>
          ) : (
            shareholders.map((shareholder, index) => (
              <div key={index} className="shareholder-card">
                {isEditing && (
                  <button className="btn-remove" onClick={() => handleRemoveShareholder(index)}>
                    <FaTimes />
                  </button>
                )}
                <div className="shareholder-icon">
                  <FaUsers className="text-2xl text-gray-600" />
                </div>
                <div className="shareholder-info">
                  {isEditing ? (
                    <>
                      <input
                        type="text"
                        className="form-control name-input"
                        placeholder="Name"
                        value={shareholder.name}
                        onChange={(e) => handleShareholderChange(index, 'name', e.target.value)}
                      />
                      <select
                        className="form-control type-input"
                        value={shareholder.type}
                        onChange={(e) => handleShareholderChange(index, 'type', e.target.value)}
                      >
                        <option value="Individual">Individual</option>
                        <option value="Corporate">Corporate</option>
                      </select>
                      <div className="shares-info">
                        <div className="info-item">
                          <FaBuilding className="text-gray-500" />
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Number of Shares"
                            value={shareholder.shares || ''}
                            onChange={(e) => {
                              const newShares = e.target.value || '0';
                              handleShareholderChange(index, 'shares', newShares);
                              // Add a small delay to ensure state is updated before calculating percentages
                              setTimeout(() => {
                              updateShareholderPercentages();
                              }, 100);
                            }}
                          />
                        </div>
                        <div className="info-item">
                          <span className="percentage">{shareholder.percentage}%</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <h4>{shareholder.name}</h4>
                      <p className="type">{shareholder.type}</p>
                      <div className="shares-info">
                        <div className="info-item">
                          <FaBuilding className="text-gray-500" />
                          <p>{shareholder.shares} shares</p>
                        </div>
                        <div className="info-item">
                          <p>{shareholder.percentage}% ownership</p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  const renderCorporateHistory = () => {
    // Ensure corporateHistory is always an array
    const corporateHistory = Array.isArray(formData.corporateHistory) ? formData.corporateHistory : [];
    
    return (
      <div className="corporate-history-section">
        <div className="section-header">
          <h2 className="section-title">Corporate History</h2>
          {isEditing && (
            <button className="btn-add-event" onClick={handleAddHistoryEvent}>
              <FaPlus /> Add Event
            </button>
          )}
        </div>

        <div className="timeline">
          {corporateHistory.map((event, index) => (
            <div key={index} className="timeline-item">
              <div className="timeline-marker"></div>
              <div className="timeline-content1">
                <div className="event-header">
                  <h3>{event.title}</h3>
                  {isEditing && (
                    <button 
                      className="btn-remove"
                      onClick={() => handleRemoveHistoryEvent(index)}
                    >
                      <FaTimes />
                    </button>
                  )}
                </div>
                <p className="event-date">{event.date}</p>
                <p className="event-description">{event.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Add Event Modal */}
        {showEventModal && (
          <div className="add-event-modal">
            <div className="modal-content">
              <div className="modal-header">
                <h2>Add Corporate Event</h2>
                <button className="close-button" onClick={handleCancelEvent}>×</button>
              </div>
              <div className="form-row">
                <label>Event Title*</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g., Company Formation"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <label>Date*</label>
                <input
                  type="date"
                  className="form-control"
                  value={newEvent.date}
                  onChange={(e) => setNewEvent({...newEvent, date: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <label>Description</label>
                <textarea
                  className="form-control"
                  placeholder="Event description..."
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({...newEvent, description: e.target.value})}
                />
              </div>
              <div className="modal-footer">
                <button className="btn-cancel" onClick={handleCancelEvent}>Cancel</button>
                <button className="btn-save" onClick={handleSaveEvent}>Save Event</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderCompanyProfile = () => {
    return (
      <div className="company-profile">
            <h3>Address Information</h3>
            <div className="form-field1">
              <label>Registered Address</label>
              {isEditing ? (
                <input
                  type="text"
                  className="editable-field1"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                />
              ) : (
                <p>{formData.address}</p>
              )}
            </div>
            <div className="form-field1">
              <label>Business Address</label>
              {isEditing ? (
                <input
                  type="text"
                  className="editable-field1"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                />
              ) : (
                <p>{formData.address}</p>
              )}
            </div>
          </div>
        
     
    );
  };

  // Document management functions (from CompanyImport)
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

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className={`min-h-screen bg-white ${isEditing ? 'editing' : ''}`}>
      <div className="company-header">
        <div className="flex items-center gap-4">
      <div className="icon1" style={{ marginTop: '2px' }}>

  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-building h-8 w-8 text-[#EA3A70]" data-id="element-269"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"></rect><path d="M9 22v-4h6v4"></path><path d="M8 6h.01"></path><path d="M16 6h.01"></path><path d="M12 6h.01"></path><path d="M12 10h.01"></path><path d="M12 14h.01"></path><path d="M16 10h.01"></path><path d="M16 14h.01"></path><path d="M8 10h.01"></path><path d="M8 14h.01"></path></svg>
</div>
          <div>
            {isEditing ? (
              <div className="edit-company-info">
                <input
                  type="text"
                  className="editable-field text-xl font-semibold text-gray-900"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                />
                <div className="company-type-selector">
                  <select
                    className="editable-field text-sm text-gray-500"
                    value={formData.type.split(' • ')[0]}
                    onChange={(e) => handleCompanyTypeChange(e.target.value)}
                  >
                    <option value="Private Limited Company">Private Limited Company</option>
                    <option value="Public Limited Company">Public Limited Company</option>
                    <option value="Branch Office">Branch Office</option>
                    <option value="Representative Office">Representative Office</option>
                  </select>
                  <select
                    className="editable-field text-sm text-gray-500 ml-2"
                    value={formData.type.split(' • ')[1]}
                    onChange={(e) => handleStatusChange(e.target.value)}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="In Liquidation">In Liquidation</option>
                  </select>
                </div>
              </div>
            ) : (
              <>
                <h1 className="h1font">{formData.name}</h1>
                <p className="h1p">{formData.type}</p>
              </>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <button className="btn-primary btn-save" onClick={handleSave}>
                <MdSave /> Save Changes
              </button>
              <button className="btn-primary btn-cancel" onClick={handleCancel}>
                <MdCancel /> Cancel
              </button>
            </>
          ) : (
            <button className="btn-primary" style={{ backgroundColor: '#ec4884' }} onClick={() => setIsEditing(true)}>
              <MdEdit /> Edit Company Details
            </button>
          )}
        </div>
      </div>

      <nav className="horizontal-nav">
  <div className="nav-links">
    <button 
      className={`nav-tab ${activeTab === 'overview' ? 'active' : ''}`}
      onClick={() => setActiveTab('overview')}
    >
      <MdDashboard className="nav-icon" />
      Company Overview
    </button>
    <button 
      className={`nav-tab ${activeTab === 'legal' ? 'active' : ''}`}
      onClick={() => setActiveTab('legal')}
    >
      <MdGavel className="nav-icon" />
      Legal & Compliance
    </button>
    <button 
      className={`nav-tab ${activeTab === 'financial' ? 'active' : ''}`}
      onClick={() => setActiveTab('financial')}
    >
      <MdAttachMoney className="nav-icon" />
      Financial Details
    </button>
    <button 
      className={`nav-tab ${activeTab === 'management' ? 'active' : ''}`}
      onClick={() => setActiveTab('management')}
    >
      <MdPeople className="nav-icon" />
      Management & Ownership
    </button>
    <button 
      className={`nav-tab ${activeTab === 'history' ? 'active' : ''}`}
      onClick={() => setActiveTab('history')}
    >
      <MdHistory className="nav-icon" />
      Corporate History
    </button>
  </div>
</nav>

      <div className="grid">
        {activeTab === 'overview' && (
          <>
            <div className="registration-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
              {/* Company Details Card */}
              <div className="company-card">
                <h3 >Company Details</h3>
                <div className="form-field1">
                  <label>Registration Number</label>
                  {isEditing ? (
                    <input
                      type="text"
                      className="editable-field1"
                      value={formData.regNumber}
                      onChange={(e) => handleInputChange('regNumber', e.target.value)}
                    />
                  ) : (
                    <p>{formData.regNumber}</p>
                  )}
                </div>
                <div className="form-field1">
                  <label>Date of Incorporation</label>
                  {isEditing ? (
                    <input
                      type="text"
                      className="editable-field1"
                      value={formData.incorporationDate}
                      onChange={(e) => handleInputChange('incorporationDate', e.target.value)}
                    />
                  ) : (
                    <p>{formData.incorporationDate}</p>
                  )}
                </div>
                <div className="form-field1">
                  <label>Fiscal Year End</label>
                  {isEditing ? (
                    <input
                      type="text"
                      className="editable-field1"
                      value={formData.fiscalYearEnd}
                      onChange={(e) => handleInputChange('fiscalYearEnd', e.target.value)}
                    />
                  ) : (
                    <p>{formData.fiscalYearEnd}</p>
                  )}
                </div>
              </div>

              {/* Financial Status Card */}
              <div className="company-card">
                <h3 style={{ color: '#ffffff', marginBottom: '1rem' }}>Financial Status</h3>
                <div className="form-field1">
                  <label>VAT Number</label>
                  {isEditing ? (
                    <input
                      type="text"
                      className="editable-field1"
                      value={formData.vatNumber}
                      onChange={(e) => handleInputChange('vatNumber', e.target.value)}
                    />
                  ) : (
                    <p>{formData.vatNumber}</p>
                  )}
                </div>
                <div className="form-field1">
                  <label>Share Capital</label>
                  {isEditing ? (
                    <input
                      type="text"
                      className="editable-field1"
                      value={formData.shareCapital}
                      onChange={(e) => handleInputChange('shareCapital', e.target.value)}
                    />
                  ) : (
                    <p>{formData.shareCapital}</p>
                  )}
                </div>
                <div className="form-field1">
                  <label>First Book Year End</label>
                  {isEditing ? (
                    <input
                      type="text"
                      className="editable-field1"
                      value={formData.firstBookYear}
                      onChange={(e) => handleInputChange('firstBookYear', e.target.value)}
                    />
                  ) : (
                    <p>{formData.firstBookYear}</p>
                  )}
                </div>
              </div>

              {/* Upcoming Deadlines Card */}
              <div className="company-card">
                <h3 style={{ color: '#ffffff', marginBottom: '1rem' }}>Upcoming Deadlines</h3>
                <div className="deadline-list">
                  {isEditing ? (
                    <div className="empty-state">
                      <p>Click edit to add deadlines</p>
                    </div>
                  ) : (
                    <div className="empty-state">
                      <p>No upcoming deadlines</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Company Profile Section */}
            <div className="company-card" style={{ marginTop: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ color: '#ffffff', marginBottom: '1rem' }}>Contact Information</h3>
                  <div className="form-field1">
                    <label>Email Address</label>
                    {isEditing ? (
                      <input
                        type="email"
                        className="editable-field1"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                      />
                    ) : (
                      <p>{formData.email}</p>
                    )}
                  </div>
                  <div className="form-field1">
                    <label>Phone Number</label>
                    {isEditing ? (
                      <input
                        type="tel"
                        className="editable-field1"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                      />
                    ) : (
                      <p>{formData.phone}</p>
                    )}
                  </div>
                  <div className="form-field1">
                    <label>Website</label>
                    {isEditing ? (
                      <input
                        type="url"
                        className="editable-field1"
                        value={formData.website}
                        onChange={(e) => handleInputChange('website', e.target.value)}
                      />
                    ) : (
                      <p>{formData.website}</p>
                    )}
                  </div>
                  <div className="form-field1">
                    <label>LinkedIn</label>
                    {isEditing ? (
                      <input
                        type="url"
                        className="editable-field1"
                        value={formData.linkedin}
                        onChange={(e) => handleInputChange('linkedin', e.target.value)}
                      />
                    ) : (
                      <p>{formData.linkedin}</p>
                    )}
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ color: '#ffffff', marginBottom: '1rem' }}>Address Information</h3>
                  <div className="form-field1">
                    <label>Registered Address</label>
                    {isEditing ? (
                      <input
                        type="text"
                        className="editable-field1"
                        value={formData.address}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                      />
                    ) : (
                      <p>{formData.address}</p>
                    )}
                  </div>
                  <div className="form-field1">
                    <label>Business Address</label>
                    {isEditing ? (
                      <input
                        type="text"
                        className="editable-field1"
                        value={formData.address}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                      />
                    ) : (
                      <p>{formData.address}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Document Management Section */}
            <div style={{ marginTop: '2rem' }}>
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
          </>
        )}
        {activeTab === 'legal' && renderLegalAndCompliance()}
        {activeTab === 'financial' && renderFinancialDetails()}
        {activeTab === 'management' && renderManagementAndOwnership()}
        {activeTab === 'history' && renderCorporateHistory()}
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="confirmation-overlay">
          <div className="confirmation-dialog">
            <div className="confirmation-header">
              <h3>Confirm Changes</h3>
            </div>
            <div className="confirmation-content">
              <p>Are you sure you want to save these changes?</p>
            </div>
            <div className="confirmation-actions">
              <button 
                className="cancel-button" 
                onClick={() => setShowConfirmDialog(false)}
              >
                Cancel
              </button>
              <button 
                className="confirm-button" 
                onClick={handleConfirmSave}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GenerateForms;
