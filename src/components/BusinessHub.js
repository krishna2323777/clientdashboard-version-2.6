import React, { useEffect, useState } from 'react'
import {
  BuildingIcon,
  FileTextIcon,
  BriefcaseIcon,
  ReceiptIcon,
  BarChart2Icon,
  ClipboardListIcon,
  UsersIcon,
  ScrollIcon,
  SearchIcon,
  ArrowRightIcon,
  RocketIcon,
  CheckCircleIcon,
  EyeIcon,
  ChevronRightIcon,
  FilterIcon,
  LayoutGridIcon,
  ListIcon,
  GlobeIcon,
  PlayIcon,
} from 'lucide-react'
import { FaEuroSign } from 'react-icons/fa'
import { Link, useNavigate } from 'react-router-dom'
import './BusinessHub.css'

// Countries data
const COUNTRIES = [
  { id: 'netherlands', name: 'Netherlands' },
  { id: 'germany', name: 'Germany' },
  { id: 'france', name: 'France' },
  { id: 'spain', name: 'Spain' },
  { id: 'italy', name: 'Italy' },
  { id: 'belgium', name: 'Belgium' },
  { id: 'luxembourg', name: 'Luxembourg' },
  { id: 'austria', name: 'Austria' },
  { id: 'ireland', name: 'Ireland' },
]

// Service Card Component
const ServiceCard = ({ service, isSubscribed, onStartService }) => {
  return (
    <div className="branch-registration-card group">
      {isSubscribed ? (
        <div className="service-card-status included">
          Included in Plan
        </div>
      ) : (
        <div className="service-card-status premium">
          Premium Service
        </div>
      )}
      <div className="service-card-icon">{service.icon}</div>
      <span className="service-card-category">
        {service.category}
      </span>
      <h3 className="service-card-title">
        {service.title}
      </h3>
      <p className="service-card-description">{service.description}</p>
      <div className="service-card-features">
        {service.features.map((feature, index) => (
          <div key={index} className="service-card-feature">
            <CheckCircleIcon className="service-card-feature-icon" />
            <span>{feature}</span>
          </div>
        ))}
      </div>
      <div className="service-card-actions">
        <div className="service-card-learn-more">
          <EyeIcon className="h-4 w-4 mr-1" />
          <Link to={`/services/${service.id}`} className="hover:text-[#EA3A70] transition-colors">
            Learn more
          </Link>
        </div>
        <button
          onClick={() => onStartService(service.id)}
          className={`service-card-button ${isSubscribed ? 'included' : 'premium'}`}
        >
          {isSubscribed ? 'Start Process' : 'Upgrade Plan'}
          <ArrowRightIcon className="h-4 w-4 ml-2" />
        </button>
      </div>
    </div>
  )
}

// Branch Registration Card Component
const BranchRegistrationCard = ({ isSubscribed, onStartRegistration }) => {
  const navigate = useNavigate()
  return (
    <div className="branch-registration-card group">
      {isSubscribed ? (
        <div className="service-card-status included">
          Included in Plan
        </div>
      ) : (
        <div className="service-card-status premium">
          Premium Service
        </div>
      )}
      <div className="service-card-icon">
        <BuildingIcon className="h-6 w-6" />
      </div>
      <span className="service-card-category">
        Business Formation
      </span>
      <h3 className="service-card-title">
        Branch Registration Wizard
      </h3>
      <p className="service-card-description">
        Register your branch office in Europe with our AI-powered wizard.
        Complete all required forms and submit your application in minutes.
      </p>
      <div className="service-card-features">
        <div className="service-card-feature">
          <CheckCircleIcon className="service-card-feature-icon" />
          <span>AI document scanning & data extraction</span>
        </div>
        <div className="service-card-feature">
          <CheckCircleIcon className="service-card-feature-icon" />
          <span>Complete registration in 6-10 business days</span>
        </div>
        <div className="service-card-feature">
          <CheckCircleIcon className="service-card-feature-icon" />
          <span>Business registry and tax registration included</span>
        </div>
      </div>
      <div className="service-card-actions">
        <div className="service-card-learn-more">
          <EyeIcon className="h-4 w-4 mr-1" />
          <Link to="/services/branch-registration" className="hover:text-[#EA3A70] transition-colors">
            Learn more
          </Link>
        </div>
        <button
          onClick={() => navigate('/branch-registration')}
          className={`service-card-button ${isSubscribed ? 'included' : 'premium'}`}
        >
          {isSubscribed ? 'Start Registration' : 'Upgrade Plan'}
          <ArrowRightIcon className="h-4 w-4 ml-2" />
        </button>
      </div>
    </div>
  )
}

// Welcome Section Component
const WelcomeSection = () => {
  return (
    <div className="welcome-section">
      <div className="welcome-content">
        <div className="welcome-text">
          <h2 className="welcome-title">
            Welcome to the Business Hub
          </h2>
          <p className="welcome-description">
            Your central place for managing all your business operations across
            Europe. Start by selecting a country and exploring available
            services.
          </p>
          <div className="pt-2">
            <button className="welcome-button">
              Watch Tutorial
              <ArrowRightIcon className="h-4 w-4 ml-2" />
            </button>
          </div>
        </div>
        <div className="welcome-video">
          <div className="video-placeholder">
            <PlayIcon className="h-12 w-12 text-indigo-300 opacity-70" />
          </div>
        </div>
      </div>
    </div>
  )
}

// Services Filter Component
const ServicesFilter = ({ activeFilter, setActiveFilter }) => {
  const filters = [
    { id: 'all', label: 'All Services' },
    { id: 'business-formation', label: 'Business Formation' },
    { id: 'tax-compliance', label: 'Tax Compliance' },
    { id: 'legal', label: 'Legal' },
    { id: 'employment', label: 'Employment' },
  ]
  return (
    <div className="services-filter">
      <FilterIcon className="h-4 w-4 text-indigo-300 mr-2" />
      <span className="filter-label">Filter:</span>
      <div className="filter-buttons">
        {filters.map((filter) => (
          <button
            key={filter.id}
            onClick={() => setActiveFilter(filter.id)}
            className={`filter-button ${activeFilter === filter.id ? 'active' : ''}`}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>
  )
}

// Main BusinessHub Component
export default function BusinessHub() {
  const navigate = useNavigate()
  const [selectedCountry, setSelectedCountry] = useState('netherlands')
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [countryLocked, setCountryLocked] = useState(false)
  const [activeTab, setActiveTab] = useState('services')
  const [activeFilter, setActiveFilter] = useState('all')
  const [viewMode, setViewMode] = useState('grid')

  useEffect(() => {
    const checkSubscriptionStatus = () => {
      setTimeout(() => {
        setIsSubscribed(true)
      }, 500)
    }
    checkSubscriptionStatus()
  }, [])

  const handleStartService = (serviceId) => {
    console.log(`Starting service: ${serviceId} in ${selectedCountry}`)
    
    // Redirect to specific service pages
    switch (serviceId) {
      case 'vat-id-application':
        navigate('/vat-requirement')
        break
      case 'company-registration':
        navigate('/business')
        break
      case 'tax-id':
        navigate('/business')
        break
      case 'employer-registration':
        navigate('/employer-registration')
        break
      case 'vat-filing':
        navigate('/business')
        break
      case 'corporate-tax':
        navigate('/business')
        break
      case 'annual-report':
        navigate('/business')
        break
      case 'corporate-structure':
        navigate('/business')
        break
      case 'legal-document':
        navigate('/business')
        break
      case 'document-analysis':
        navigate('/business')
        break
      default:
        setCountryLocked(true)
        break
    }
  }

  const handleBranchRegistrationStart = () => {
    if (isSubscribed) {
      console.log('Starting branch registration - redirecting to Branch Registration')
      navigate('/branch-registration')
    } else {
      console.log('Upgrade plan to access branch registration')
    }
  }

  const handleCountryChange = (countryId) => {
    setSelectedCountry(countryId)
  }

  const handleTabChange = (tab) => {
    setActiveTab(tab)
  }

  const services = [
    {
      id: 'vat-id-application',
      title: 'VAT ID Application',
      description: 'Register for VAT number in your target market with our streamlined process',
      icon: <FaEuroSign className="h-6 w-6" />,
      category: 'Tax Compliance',
      features: [
        'AI-powered document preparation',
        'Multi-jurisdiction support',
        'Real-time status tracking',
      ],
    },
    {
      id: 'company-registration',
      title: 'Company Registration',
      description: 'Register a new legal entity in your target market with our streamlined process',
      icon: <BuildingIcon className="h-6 w-6" />,
      category: 'Business Formation',
      features: [
        'AI-powered document preparation',
        'Digital signature and submission',
        'Real-time status tracking',
      ],
    },
    {
      id: 'tax-id',
      title: 'Tax ID Registration',
      description: 'Obtain necessary tax identification numbers for your business operations',
      icon: <FileTextIcon className="h-6 w-6" />,
      category: 'Tax Compliance',
      features: [
        'Multi-jurisdiction support',
        'Automated form completion',
        'Direct filing with authorities',
      ],
    },
    {
      id: 'employer-registration',
      title: 'Become an Employer',
      description: 'Register as an employer and set up your payroll system in compliance with local laws',
      icon: <BriefcaseIcon className="h-6 w-6" />,
      category: 'Employment',
      features: [
        'Employer liability insurance options',
        'Payroll setup assistance',
        'Employment contract templates',
      ],
    },
    {
      id: 'vat-filing',
      title: 'VAT Filing',
      description: 'Prepare and submit your VAT returns accurately and on time',
      icon: <ReceiptIcon className="h-6 w-6" />,
      category: 'Tax Compliance',
      features: [
        'Automated calculation',
        'Historical filing records',
        'Deadline reminders',
      ],
    },
    {
      id: 'corporate-tax',
      title: 'Corporate Tax Filing',
      description: 'Prepare and file your corporate tax returns with AI-assisted optimization',
      icon: <BarChart2Icon className="h-6 w-6" />,
      category: 'Tax Compliance',
      features: [
        'Tax optimization suggestions',
        'Document organization',
        'Multi-year tax planning',
      ],
    },
    {
      id: 'annual-report',
      title: 'Prepare Annual Report',
      description: 'Generate comprehensive annual reports that meet all regulatory requirements',
      icon: <ClipboardListIcon className="h-6 w-6" />,
      category: 'Compliance',
      features: [
        'Financial statement generation',
        'Regulatory compliance check',
        'Board presentation templates',
      ],
    },
    {
      id: 'corporate-structure',
      title: 'Update Corporate Structure',
      description: "Make changes to your company's legal structure, directors, or shareholders",
      icon: <UsersIcon className="h-6 w-6" />,
      category: 'Corporate Governance',
      features: [
        'Director appointment/removal',
        'Share transfer processing',
        'Regulatory notifications',
      ],
    },
    {
      id: 'legal-document',
      title: 'Draft Legal Document',
      description: 'Create legally compliant documents tailored to your business needs',
      icon: <ScrollIcon className="h-6 w-6" />,
      category: 'Legal',
      features: [
        'Template library',
        'AI-assisted customization',
        'Multi-jurisdiction compliance',
      ],
    },
    {
      id: 'document-analysis',
      title: 'Analyse Document',
      description: 'Extract key information and insights from legal and financial documents',
      icon: <SearchIcon className="h-6 w-6" />,
      category: 'Legal Intelligence',
      features: [
        'Contract risk assessment',
        'Obligation extraction',
        'Compliance verification',
      ],
    },
  ]

  const filteredServices = activeFilter === 'all' 
    ? services 
    : services.filter(service => service.category.toLowerCase().includes(activeFilter.toLowerCase()))

  return (
    <div className="business-hub-container">
      <div className="business-hub-content">
        {/* Header */}
        <div className="business-hub-header">
          <div>
            <h1 className="business-hub-title">Business Hub</h1>
            <p className="business-hub-subtitle">
              Start and manage your business applications across Europe
            </p>
          </div>
          <div className="country-selector">
            <div className="country-selector-content">
              <GlobeIcon className="h-5 w-5 text-indigo-300 mr-2" />
              <span className="country-selector-label">Select country:</span>
              <div className="country-selector-dropdown">
                <select
                  value={selectedCountry}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className="country-selector-select"
                >
                  {COUNTRIES.map((country) => (
                    <option key={country.id} value={country.id}>
                      {country.name}
                    </option>
                  ))}
                </select>
                <div className="country-selector-arrow">
                  <ChevronRightIcon className="h-4 w-4 transform rotate-90" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Welcome section for first-time users */}
        {!countryLocked && <WelcomeSection />}

        {/* Tab Navigation */}
        <div className="tab-navigation">
          <div className="tab-list">
            <button
              onClick={() => handleTabChange('services')}
              className={`tab-button ${activeTab === 'services' ? 'active' : ''}`}
            >
              Start a Service
            </button>
            <button
              onClick={() => handleTabChange('active')}
              className={`tab-button ${activeTab === 'active' ? 'active' : ''}`}
            >
              My Applications
            </button>
            <button
              onClick={() => handleTabChange('roadmap')}
              className={`tab-button ${activeTab === 'roadmap' ? 'active' : ''}`}
            >
              Coming Soon
            </button>
          </div>
        </div>

        {/* Services Tab */}
        {activeTab === 'services' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center w-full">
              <ServicesFilter
                activeFilter={activeFilter}
                setActiveFilter={setActiveFilter}
              />
              <div className="view-toggle">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`view-button ${viewMode === 'grid' ? 'active' : ''}`}
                >
                  <LayoutGridIcon className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`view-button ${viewMode === 'list' ? 'active' : ''}`}
                >
                  <ListIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
            
            <div className={viewMode === 'grid' ? 'services-grid' : 'services-list'}>
              {/* Branch Registration Card */}
              <BranchRegistrationCard
                isSubscribed={isSubscribed}
                onStartRegistration={handleBranchRegistrationStart}
              />
              
              {/* Service Cards */}
              {filteredServices.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  isSubscribed={isSubscribed}
                  onStartService={handleStartService}
                />
              ))}
            </div>
          </div>
        )}

        {/* Active Applications Tab */}
        {activeTab === 'active' && (
          <div className="space-y-6">
            <div className="empty-applications">
              <div className="empty-applications-icon">
                <ClipboardListIcon className="h-6 w-6 text-indigo-300" />
              </div>
              <h3 className="empty-applications-title">
                No Active Applications
              </h3>
              <p className="empty-applications-description">
                You don't have any active applications at the moment. Start a new
                application from the Available Services tab.
              </p>
              <button
                onClick={() => handleTabChange('services')}
                className="empty-applications-button"
              >
                Browse Services
              </button>
            </div>
          </div>
        )}

        {/* Roadmap Tab */}
        {activeTab === 'roadmap' && (
          <div className="space-y-6">
            <div className="roadmap-header">
              <RocketIcon className="h-6 w-6 text-indigo-400 mr-3" />
              <h2 className="roadmap-title">
                Product Roadmap
              </h2>
            </div>
            <p className="roadmap-description">
              Stay informed about our upcoming features and improvements to
              help you manage your business more efficiently.
            </p>
            <div className="roadmap-grid">
              {[
                {
                  title: 'Enhanced VAT Filing',
                  description: 'Automated data extraction from invoices and receipts',
                  status: 'released',
                  date: 'March 2024',
                },
                {
                  title: 'Multi-Country Payroll',
                  description: 'Unified payroll management across multiple EU countries',
                  status: 'in-progress',
                  date: 'May 2024',
                },
                {
                  title: 'AI Legal Assistant',
                  description: 'Context-aware legal advice for common business situations',
                  status: 'planned',
                  date: 'Q3 2024',
                },
                {
                  title: 'Automated Annual Reports',
                  description: 'One-click generation of compliant annual reports',
                  status: 'planned',
                  date: 'Q4 2024',
                },
              ].map((item, index) => (
                <div key={index} className="roadmap-card">
                  <div className="roadmap-card-header">
                    <span className={`roadmap-status ${item.status}`}>
                      {item.status === 'released' ? 'Released' : item.status === 'in-progress' ? 'In Progress' : 'Planned'}
                    </span>
                    <span className="roadmap-date">
                      {item.date}
                    </span>
                  </div>
                  <h3 className="roadmap-card-title">{item.title}</h3>
                  <p className="roadmap-card-description">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
