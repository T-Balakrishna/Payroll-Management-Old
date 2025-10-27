// import React, { useState, useEffect } from 'react';
// import { Plus, Edit2, Trash2, Search, Filter, X, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
// import '../styles/SalaryComponentManagement.css'; // Import the custom CSS

// const SalaryComponentManagement = () => {
//   const [components, setComponents] = useState([]);
//   const [filteredComponents, setFilteredComponents] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [showModal, setShowModal] = useState(false);
//   const [editMode, setEditMode] = useState(false);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [filterType, setFilterType] = useState('All');
//   const [filterStatus, setFilterStatus] = useState('All');
//   const [companyId, setCompanyId] = useState(null);
//   const [companies, setCompanies] = useState([]);
//   const [loadingCompany, setLoadingCompany] = useState(true);

//   const [formData, setFormData] = useState({
//     name: '',
//     code: '',
//     type: 'Earning',
//     calculationType: 'Fixed',
//     percentage: '',
//     affectsGrossSalary: true,
//     affectsNetSalary: true,
//     isTaxable: true,
//     isStatutory: false,
//     displayOrder: 0,
//     status: 'Active',
//     companyId: null
//   });

//   const [editId, setEditId] = useState(null);

//   // Fetch user's company or companies list
//   const fetchUserCompany = async () => {
//     setLoadingCompany(true);
//     try {
//       // OPTION 1: If you're using React Context or Props for auth
//       // Uncomment and use this if you have user context:
//       // const userCompanyId = user?.companyId || authContext?.companyId;
//       // if (userCompanyId) {
//       //   setCompanyId(userCompanyId);
//       //   setFormData(prev => ({ ...prev, companyId: userCompanyId }));
//       //   setLoadingCompany(false);
//       //   return;
//       // }

//       // OPTION 2: Try localStorage first (fastest)
//       const storedCompanyId = localStorage.getItem('companyId');
//       if (storedCompanyId) {
//         const parsedId = parseInt(storedCompanyId);
//         setCompanyId(parsedId);
//         setFormData(prev => ({ ...prev, companyId: parsedId }));
//         setLoadingCompany(false);
//         return;
//       }

//       // OPTION 3: Fetch from companies API
//       try {
//         const companiesResponse = await fetch('/api/companies');
        
//         // Check if response is JSON
//         const contentType = companiesResponse.headers.get('content-type');
//         if (contentType && contentType.includes('application/json')) {
//           const companiesData = await companiesResponse.json();
          
//           if (Array.isArray(companiesData) && companiesData.length > 0) {
//             setCompanies(companiesData);
//             setCompanyId(companiesData[0].id);
//             setFormData(prev => ({ ...prev, companyId: companiesData[0].id }));
            
//             // Save to localStorage for future use
//             localStorage.setItem('companyId', companiesData[0].id.toString());
//             setLoadingCompany(false);
//             return;
//           }
//         }
//       } catch (apiError) {
//         console.warn('Companies API not available:', apiError);
//       }

//       // OPTION 4: Fallback to hardcoded value for development
//       // Remove this in production
//       console.warn('No company found, using default company ID: 1');
//       setCompanyId(1);
//       setFormData(prev => ({ ...prev, companyId: 1 }));
//       localStorage.setItem('companyId', '1');
      
//     } catch (error) {
//       console.error('Error in fetchUserCompany:', error);
      
//       // Final fallback
//       const defaultId = 1;
//       setCompanyId(defaultId);
//       setFormData(prev => ({ ...prev, companyId: defaultId }));
//       localStorage.setItem('companyId', defaultId.toString());
//     } finally {
//       setLoadingCompany(false);
//     }
//   };

//   const fetchComponents = async () => {
//     if (!companyId) return;
    
//     setLoading(true);
//     try {
//       const response = await fetch(`/api/salary-components?companyId=${companyId}`);
//       const data = await response.json();
//       setComponents(data);
//       setFilteredComponents(data);
//     } catch (error) {
//       console.error('Error fetching components:', error);
//       alert('Failed to fetch salary components');
//     } finally {
//       setLoading(false);
//     }
//   };

//   //Fetch company first, then components
//   useEffect(() => {
//     fetchUserCompany();
//   }, []);
  
//   useEffect(() => {
//     if (companyId) {
//       fetchComponents();
//     }
//   }, [companyId]);

//   useEffect(() => {
//     let filtered = [...components];

//     if (searchTerm) {
//       filtered = filtered.filter(comp => 
//         comp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         comp.code.toLowerCase().includes(searchTerm.toLowerCase())
//       );
//     }

//     if (filterType !== 'All') {
//       filtered = filtered.filter(comp => comp.type === filterType);
//     }

//     if (filterStatus !== 'All') {
//       filtered = filtered.filter(comp => comp.status === filterStatus);
//     }

//     setFilteredComponents(filtered);
//   }, [searchTerm, filterType, filterStatus, components]);

//   const handleInputChange = (e) => {
//     const { name, value, type, checked } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: type === 'checkbox' ? checked : value
//     }));
//   };

//   const handleCompanyChange = (e) => {
//     const newCompanyId = parseInt(e.target.value);
//     setCompanyId(newCompanyId);
//     setFormData(prev => ({ ...prev, companyId: newCompanyId }));
//   };

//   const resetForm = () => {
//     setFormData({
//       name: '',
//       code: '',
//       type: 'Earning',
//       calculationType: 'Fixed',
//       percentage: '',
//       affectsGrossSalary: true,
//       affectsNetSalary: true,
//       isTaxable: true,
//       isStatutory: false,
//       displayOrder: 0,
//       status: 'Active',
//       companyId: companyId
//     });
//     setEditMode(false);
//     setEditId(null);
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
    
//     if (!formData.companyId) {
//       alert('Company ID is required');
//       return;
//     }
    
//     try {
//       const url = editMode 
//         ? `/api/salary-components/${editId}`
//         : '/api/salary-components';
      
//       const method = editMode ? 'PUT' : 'POST';

//       const response = await fetch(url, {
//         method,
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(formData)
//       });

//       if (response.ok) {
//         alert(editMode ? 'Component updated successfully!' : 'Component created successfully!');
//         setShowModal(false);
//         resetForm();
//         fetchComponents();
//       } else {
//         const error = await response.json();
//         alert(error.message || 'Operation failed');
//       }
//     } catch (error) {
//       console.error('Error:', error);
//       alert('An error occurred');
//     }
//   };

//   const handleEdit = (component) => {
//     setFormData({
//       name: component.name,
//       code: component.code,
//       type: component.type,
//       calculationType: component.calculationType,
//       percentage: component.percentage || '',
//       affectsGrossSalary: component.affectsGrossSalary,
//       affectsNetSalary: component.affectsNetSalary,
//       isTaxable: component.isTaxable,
//       isStatutory: component.isStatutory,
//       displayOrder: component.displayOrder,
//       status: component.status,
//       companyId: component.companyId
//     });
//     setEditId(component.id);
//     setEditMode(true);
//     setShowModal(true);
//   };

//   const handleDelete = async (id) => {
//     if (!window.confirm('Are you sure you want to delete this salary component?')) {
//       return;
//     }

//     try {
//       const response = await fetch(`/api/salary-components/${id}`, {
//         method: 'DELETE'
//       });

//       if (response.ok) {
//         alert('Component deleted successfully!');
//         fetchComponents();
//       } else {
//         const error = await response.json();
//         alert(error.message || 'Delete failed');
//       }
//     } catch (error) {
//       console.error('Error:', error);
//       alert('An error occurred while deleting');
//     }
//   };

//   const openCreateModal = () => {
//     resetForm();
//     setShowModal(true);
//   };

//   const stats = {
//     total: components.length,
//     earnings: components.filter(c => c.type === 'Earning').length,
//     deductions: components.filter(c => c.type === 'Deduction').length,
//     active: components.filter(c => c.status === 'Active').length
//   };

//   // Show loading state while fetching company
//   if (loadingCompany) {
//     return (
//       <div className="salary-component-container">
//         <div className="salary-loading">
//           <div className="salary-spinner"></div>
//           <p className="salary-loading-text">Loading company information...</p>
//         </div>
//       </div>
//     );
//   }

//   // Show message if no company is available
//   if (!companyId && companies.length === 0) {
//     return (
//       <div className="salary-component-container">
//         <div className="salary-empty">
//           <div className="salary-empty-icon">
//             <DollarSign size={48} />
//           </div>
//           <p className="salary-empty-text">No company found. Please contact administrator.</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="salary-component-container">
//       <div className="salary-main-wrapper">
//         {/* Header with Stats */}
//         <div className="salary-header-card">
//           <div className="salary-header-content">
//             <div>
//               <h1 className="salary-header-title">Salary Components</h1>
//               <p className="salary-header-subtitle">Manage earnings and deductions for payroll processing</p>
              
//               {/* Company Selector - Show only if multiple companies available */}
//               {companies.length > 1 && (
//                 <div style={{ marginTop: '12px' }}>
//                   <select 
//                     value={companyId} 
//                     onChange={handleCompanyChange}
//                     className="salary-filter-select"
//                     style={{ maxWidth: '300px' }}
//                   >
//                     {companies.map(company => (
//                       <option key={company.id} value={company.id}>
//                         {company.name}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//               )}
//             </div>
//             <button onClick={openCreateModal} className="salary-btn-primary">
//               <Plus size={20} />
//               Add Component
//             </button>
//           </div>

//           {/* Stats Cards */}
//           <div className="salary-stats-grid">
//             <div className="salary-stat-card total">
//               <div>
//                 <p className="salary-stat-label">Total Components</p>
//                 <p className="salary-stat-value">{stats.total}</p>
//               </div>
//               <div className="salary-stat-icon">
//                 <DollarSign size={32} />
//               </div>
//             </div>

//             <div className="salary-stat-card earnings">
//               <div>
//                 <p className="salary-stat-label">Earnings</p>
//                 <p className="salary-stat-value">{stats.earnings}</p>
//               </div>
//               <div className="salary-stat-icon">
//                 <TrendingUp size={32} />
//               </div>
//             </div>

//             <div className="salary-stat-card deductions">
//               <div>
//                 <p className="salary-stat-label">Deductions</p>
//                 <p className="salary-stat-value">{stats.deductions}</p>
//               </div>
//               <div className="salary-stat-icon">
//                 <TrendingDown size={32} />
//               </div>
//             </div>

//             <div className="salary-stat-card active">
//               <div>
//                 <p className="salary-stat-label">Active</p>
//                 <p className="salary-stat-value">{stats.active}</p>
//               </div>
//               <div className="salary-stat-icon">
//                 <div style={{width: '32px', height: '32px', background: '#9333ea', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold'}}>✓</div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Filters */}
//         <div className="salary-filter-card">
//           <div className="salary-filter-grid">
//             <div className="salary-filter-input-group">
//               <Search className="salary-filter-icon" size={20} />
//               <input
//                 type="text"
//                 placeholder="Search by name or code..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="salary-filter-input"
//               />
//             </div>
//             </div>
//             <br/>

//             <div className="salary-filter-input-group">
//               <Filter className="salary-filter-icon" size={20} />
//               <select
//                 value={filterType}
//                 onChange={(e) => setFilterType(e.target.value)}
//                 className="salary-filter-select"
//               >
                
//                 <option value="All">All Types</option>
//                 <option value="Earning">Earnings</option>
//                 <option value="Deduction">Deductions</option>
//               </select>
//              </div>
// <br/>
//             <div className="salary-filter-input-group">
//               <Filter className="salary-filter-icon" size={20} />
//               <select
//                 value={filterStatus}
//                 onChange={(e) => setFilterStatus(e.target.value)}
//                 className="salary-filter-select"
//               >
//                 <option value="All">All Status</option>
//                 <option value="Active">Active</option>
//                 <option value="Inactive">Inactive</option>
//               </select>
           
//           </div>
//         </div>

//         {/* Table */}
//         <div className="salary-table-card">
//           {loading ? (
//             <div className="salary-loading">
//               <div className="salary-spinner"></div>
//               <p className="salary-loading-text">Loading components...</p>
//             </div>
//           ) : filteredComponents.length === 0 ? (
//             <div className="salary-empty">
//               <div className="salary-empty-icon">
//                 <DollarSign size={48} />
//               </div>
//               <p className="salary-empty-text">No salary components found</p>
//               <button onClick={openCreateModal} className="salary-empty-link">
//                 Create your first component →
//               </button>
//             </div>
//           ) : (
//             <div className="salary-table-wrapper">
//               <table className="salary-table">
//                 <thead>
//                   <tr>
//                     <th>Code</th>
//                     <th>Name</th>
//                     <th>Type</th>
//                     <th>Calculation</th>
//                     <th>Taxable</th>
//                     <th>Status</th>
//                     <th>Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {filteredComponents.map((component) => (
//                     <tr key={component.id}>
//                       <td>
//                         <span className="salary-code-badge">{component.code}</span>
//                       </td>
//                       <td>{component.name}</td>
//                       <td>
//                         <span className={`salary-badge ${component.type.toLowerCase()}`}>
//                           {component.type}
//                         </span>
//                       </td>
//                       <td>
//                         {component.calculationType}
//                         {component.calculationType === 'Percentage' && (
//                           <span style={{color: '#4f46e5', fontWeight: 'bold'}}> ({component.percentage}%)</span>
//                         )}
//                       </td>
//                       <td>
//                         {component.isTaxable ? (
//                           <span style={{color: '#16a34a', fontWeight: '600'}}>Yes</span>
//                         ) : (
//                           <span style={{color: '#6b7280'}}>No</span>
//                         )}
//                       </td>
//                       <td>
//                         <span className={`salary-badge ${component.status.toLowerCase()}`}>
//                           {component.status}
//                         </span>
//                       </td>
//                       <td>
//                         <button onClick={() => handleEdit(component)} className="salary-action-btn edit">
//                           <Edit2 size={18} />
//                         </button>
//                         <button onClick={() => handleDelete(component.id)} className="salary-action-btn delete">
//                           <Trash2 size={18} />
//                         </button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Modal */}
//       {showModal && (
//         <div className="salary-modal-overlay">
//           <div className="salary-modal">
//             <div className="salary-modal-header">
//               <h2 className="salary-modal-title">
//                 {editMode ? 'Edit Salary Component' : 'Create Salary Component'}
//               </h2>
//               <button onClick={() => { setShowModal(false); resetForm(); }} className="salary-modal-close">
//                 <X size={24} />
//               </button>
//             </div>

//             <div className="salary-modal-body">
//               <div className="salary-form-grid">
//                 <div className="salary-form-group">
//                   <label className="salary-form-label">
//                     Component Name <span className="salary-form-required">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     name="name"
//                     value={formData.name}
//                     onChange={handleInputChange}
//                     required
//                     className="salary-form-input"
//                     placeholder="e.g., Basic Pay, HRA"
//                   />
//                 </div>

//                 <div className="salary-form-group">
//                   <label className="salary-form-label">
//                     Component Code <span className="salary-form-required">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     name="code"
//                     value={formData.code}
//                     onChange={handleInputChange}
//                     required
//                     className="salary-form-input"
//                     placeholder="e.g., BASIC, HRA"
//                   />
//                 </div>

//                 <div className="salary-form-group">
//                   <label className="salary-form-label">
//                     Type <span className="salary-form-required">*</span>
//                   </label>
//                   <select
//                     name="type"
//                     value={formData.type}
//                     onChange={handleInputChange}
//                     required
//                     className="salary-form-select"
//                   >
//                     <option value="Earning">Earning</option>
//                     <option value="Deduction">Deduction</option>
//                   </select>
//                 </div>

//                 <div className="salary-form-group">
//                   <label className="salary-form-label">
//                     Calculation Type <span className="salary-form-required">*</span>
//                   </label>
//                   <select
//                     name="calculationType"
//                     value={formData.calculationType}
//                     onChange={handleInputChange}
//                     required
//                     className="salary-form-select"
//                   >
//                     <option value="Fixed">Fixed</option>
//                     <option value="Percentage">Percentage</option>
//                     <option value="Formula">Formula</option>
//                   </select>
//                 </div>

//                 {formData.calculationType === 'Percentage' && (
//                   <div className="salary-form-group">
//                     <label className="salary-form-label">
//                       Percentage <span className="salary-form-required">*</span>
//                     </label>
//                     <input
//                       type="number"
//                       name="percentage"
//                       value={formData.percentage}
//                       onChange={handleInputChange}
//                       required
//                       step="0.01"
//                       min="0"
//                       max="100"
//                       className="salary-form-input"
//                       placeholder="e.g., 10.00"
//                     />
//                   </div>
//                 )}

//                 <div className="salary-form-group">
//                   <label className="salary-form-label">Display Order</label>
//                   <input
//                     type="number"
//                     name="displayOrder"
//                     value={formData.displayOrder}
//                     onChange={handleInputChange}
//                     min="0"
//                     className="salary-form-input"
//                   />
//                 </div>

//                 <div className="salary-form-group">
//                   <label className="salary-form-label">Status</label>
//                   <select
//                     name="status"
//                     value={formData.status}
//                     onChange={handleInputChange}
//                     className="salary-form-select"
//                   >
//                     <option value="Active">Active</option>
//                     <option value="Inactive">Inactive</option>
//                   </select>
//                 </div>
//               </div>

//               <div className="salary-properties-section">
//                 <h3 className="salary-properties-title">Component Properties</h3>
//                 <div className="salary-checkbox-grid">
//                   <label className="salary-checkbox-label">
//                     <input
//                       type="checkbox"
//                       name="affectsGrossSalary"
//                       checked={formData.affectsGrossSalary}
//                       onChange={handleInputChange}
//                       className="salary-checkbox-input"
//                     />
//                     <span className="salary-checkbox-text">Affects Gross Salary</span>
//                   </label>

//                   <label className="salary-checkbox-label">
//                     <input
//                       type="checkbox"
//                       name="affectsNetSalary"
//                       checked={formData.affectsNetSalary}
//                       onChange={handleInputChange}
//                       className="salary-checkbox-input"
//                     />
//                     <span className="salary-checkbox-text">Affects Net Salary</span>
//                   </label>

//                   <label className="salary-checkbox-label">
//                     <input
//                       type="checkbox"
//                       name="isTaxable"
//                       checked={formData.isTaxable}
//                       onChange={handleInputChange}
//                       className="salary-checkbox-input"
//                     />
//                     <span className="salary-checkbox-text">Taxable</span>
//                   </label>

//                   <label className="salary-checkbox-label">
//                     <input
//                       type="checkbox"
//                       name="isStatutory"
//                       checked={formData.isStatutory}
//                       onChange={handleInputChange}
//                       className="salary-checkbox-input"
//                     />
//                     <span className="salary-checkbox-text">Statutory Component</span>
//                   </label>
//                 </div>
//               </div>

//               <div className="salary-modal-footer">
//                 <button
//                   type="button"
//                   onClick={() => { setShowModal(false); resetForm(); }}
//                   className="salary-btn-secondary"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="button"
//                   onClick={handleSubmit}
//                   className="salary-btn-primary"
//                 >
//                   {editMode ? 'Update Component' : 'Create Component'}
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default SalaryComponentManagement;


import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Filter, X, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import '../styles/SalaryComponentManagement.css';

const SalaryComponentManagement = () => {
  const [components, setComponents] = useState([]);
  const [filteredComponents, setFilteredComponents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [companyId, setCompanyId] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [loadingCompany, setLoadingCompany] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    type: 'Earning',
    calculationType: 'Fixed',
    percentage: '',
    affectsGrossSalary: true,
    affectsNetSalary: true,
    isTaxable: true,
    isStatutory: false,
    displayOrder: 0,
    status: 'Active',
    companyId: null
  });

  const [editId, setEditId] = useState(null);

  // Fetch companies list
  const fetchUserCompany = async () => {
    setLoadingCompany(true);
    try {
      // Try localStorage first
      const storedCompanyId = localStorage.getItem('companyId');
      
      // Fetch companies list
      try {
        const companiesResponse = await fetch('/api/companies');
        const contentType = companiesResponse.headers.get('content-type');
        
        if (contentType && contentType.includes('application/json')) {
          const companiesData = await companiesResponse.json();
          
          if (Array.isArray(companiesData) && companiesData.length > 0) {
            setCompanies(companiesData);
            
            // If there's a stored company ID, use it; otherwise use first company
            if (storedCompanyId) {
              const parsedId = parseInt(storedCompanyId);
              // Check if stored ID exists in companies list
              const companyExists = companiesData.find(c => c.id === parsedId);
              if (companyExists) {
                setCompanyId(parsedId);
                setFormData(prev => ({ ...prev, companyId: parsedId }));
              } else {
                setCompanyId(companiesData[0].id);
                setFormData(prev => ({ ...prev, companyId: companiesData[0].id }));
                localStorage.setItem('companyId', companiesData[0].id.toString());
              }
            } else {
              setCompanyId(companiesData[0].id);
              setFormData(prev => ({ ...prev, companyId: companiesData[0].id }));
              localStorage.setItem('companyId', companiesData[0].id.toString());
            }
            setLoadingCompany(false);
            return;
          }
        }
      } catch (apiError) {
        console.warn('Companies API not available:', apiError);
      }

      // Fallback if API fails
      if (storedCompanyId) {
        const parsedId = parseInt(storedCompanyId);
        setCompanyId(parsedId);
        setFormData(prev => ({ ...prev, companyId: parsedId }));
      } else {
        console.warn('No company found, using default company ID: 1');
        setCompanyId(1);
        setFormData(prev => ({ ...prev, companyId: 1 }));
        localStorage.setItem('companyId', '1');
      }
      
    } catch (error) {
      console.error('Error in fetchUserCompany:', error);
      const defaultId = 1;
      setCompanyId(defaultId);
      setFormData(prev => ({ ...prev, companyId: defaultId }));
      localStorage.setItem('companyId', defaultId.toString());
    } finally {
      setLoadingCompany(false);
    }
  };

  const fetchComponents = async () => {
    if (!companyId) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/salary-components?companyId=${companyId}`);
      const data = await response.json();
      setComponents(data);
      setFilteredComponents(data);
    } catch (error) {
      console.error('Error fetching components:', error);
      alert('Failed to fetch salary components');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserCompany();
  }, []);
  
  useEffect(() => {
    if (companyId) {
      fetchComponents();
    }
  }, [companyId]);

  useEffect(() => {
    let filtered = [...components];

    if (searchTerm) {
      filtered = filtered.filter(comp => 
        comp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        comp.code.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterType !== 'All') {
      filtered = filtered.filter(comp => comp.type === filterType);
    }

    if (filterStatus !== 'All') {
      filtered = filtered.filter(comp => comp.status === filterStatus);
    }

    setFilteredComponents(filtered);
  }, [searchTerm, filterType, filterStatus, components]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleCompanyChange = (e) => {
    const newCompanyId = parseInt(e.target.value);
    setCompanyId(newCompanyId);
    setFormData(prev => ({ ...prev, companyId: newCompanyId }));
    localStorage.setItem('companyId', newCompanyId.toString());
  };

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      type: 'Earning',
      calculationType: 'Fixed',
      percentage: '',
      affectsGrossSalary: true,
      affectsNetSalary: true,
      isTaxable: true,
      isStatutory: false,
      displayOrder: 0,
      status: 'Active',
      companyId: companyId
    });
    setEditMode(false);
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.companyId) {
      alert('Company ID is required');
      return;
    }
    
    try {
      const url = editMode 
        ? `/api/salary-components/${editId}`
        : '/api/salary-components';
      
      const method = editMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        alert(editMode ? 'Component updated successfully!' : 'Component created successfully!');
        setShowModal(false);
        resetForm();
        fetchComponents();
      } else {
        const error = await response.json();
        alert(error.message || 'Operation failed');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('An error occurred');
    }
  };

  const handleEdit = (component) => {
    setFormData({
      name: component.name,
      code: component.code,
      type: component.type,
      calculationType: component.calculationType,
      percentage: component.percentage || '',
      affectsGrossSalary: component.affectsGrossSalary,
      affectsNetSalary: component.affectsNetSalary,
      isTaxable: component.isTaxable,
      isStatutory: component.isStatutory,
      displayOrder: component.displayOrder,
      status: component.status,
      companyId: component.companyId
    });
    setEditId(component.id);
    setEditMode(true);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this salary component?')) {
      return;
    }

    try {
      const response = await fetch(`/api/salary-components/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        alert('Component deleted successfully!');
        fetchComponents();
      } else {
        const error = await response.json();
        alert(error.message || 'Delete failed');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('An error occurred while deleting');
    }
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const stats = {
    total: components.length,
    earnings: components.filter(c => c.type === 'Earning').length,
    deductions: components.filter(c => c.type === 'Deduction').length,
    active: components.filter(c => c.status === 'Active').length
  };

  if (loadingCompany) {
    return (
      <div className="salary-component-container">
        <div className="salary-loading">
          <div className="salary-spinner"></div>
          <p className="salary-loading-text">Loading company information...</p>
        </div>
      </div>
    );
  }

  if (!companyId && companies.length === 0) {
    return (
      <div className="salary-component-container">
        <div className="salary-empty">
          <div className="salary-empty-icon">
            <DollarSign size={48} />
          </div>
          <p className="salary-empty-text">No company found. Please contact administrator.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="salary-component-container">
      <div className="salary-main-wrapper">
        {/* Company Selector - Always visible at the top */}
        {companies.length > 0 && (
          <div className="salary-company-selector" style={{
            background: 'white',
            padding: '20px 24px',
            borderRadius: '12px',
            marginBottom: '20px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            display: 'flex',
            alignItems: 'center',
            gap: '16px'
          }}>
            <label style={{
              fontSize: '16px',
              fontWeight: '600',
              color: '#374151',
              minWidth: '140px'
            }}>
              Select Company:
            </label>
            <select 
              value={companyId || ''} 
              onChange={handleCompanyChange}
              style={{
                padding: '10px 16px',
                border: '2px solid #e5e7eb',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '500',
                color: '#1f2937',
                backgroundColor: 'white',
                cursor: 'pointer',
                minWidth: '250px',
                outline: 'none',
                transition: 'all 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#4f46e5'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            >
              {companies.map(company => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Header with Stats */}
        <div className="salary-header-card">
          <div className="salary-header-content">
            <div>
              <h1 className="salary-header-title">Salary Components</h1>
              <p className="salary-header-subtitle">Manage earnings and deductions for payroll processing</p>
            </div>
            <button onClick={openCreateModal} className="salary-btn-primary">
              <Plus size={20} />
              Add Component
            </button>
          </div>

          {/* Stats Cards */}
          <div className="salary-stats-grid">
            <div className="salary-stat-card total">
              <div>
                <p className="salary-stat-label">Total Components</p>
                <p className="salary-stat-value">{stats.total}</p>
              </div>
              <div className="salary-stat-icon">
                <DollarSign size={32} />
              </div>
            </div>

            <div className="salary-stat-card earnings">
              <div>
                <p className="salary-stat-label">Earnings</p>
                <p className="salary-stat-value">{stats.earnings}</p>
              </div>
              <div className="salary-stat-icon">
                <TrendingUp size={32} />
              </div>
            </div>

            <div className="salary-stat-card deductions">
              <div>
                <p className="salary-stat-label">Deductions</p>
                <p className="salary-stat-value">{stats.deductions}</p>
              </div>
              <div className="salary-stat-icon">
                <TrendingDown size={32} />
              </div>
            </div>

            <div className="salary-stat-card active">
              <div>
                <p className="salary-stat-label">Active</p>
                <p className="salary-stat-value">{stats.active}</p>
              </div>
              <div className="salary-stat-icon">
                <div style={{width: '32px', height: '32px', background: '#9333ea', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold'}}>✓</div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="salary-filter-card">
          <div className="salary-filter-grid">
            <div className="salary-filter-input-group">
              <Search className="salary-filter-icon" size={20} />
              <input
                type="text"
                placeholder="Search by name or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="salary-filter-input"
              />
            </div>
            
            <div className="salary-filter-input-group">
              <Filter className="salary-filter-icon" size={20} />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="salary-filter-select"
              >
                <option value="All">All Types</option>
                <option value="Earning">Earnings</option>
                <option value="Deduction">Deductions</option>
              </select>
            </div>

            <div className="salary-filter-input-group">
              <Filter className="salary-filter-icon" size={20} />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="salary-filter-select"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="salary-table-card">
          {loading ? (
            <div className="salary-loading">
              <div className="salary-spinner"></div>
              <p className="salary-loading-text">Loading components...</p>
            </div>
          ) : filteredComponents.length === 0 ? (
            <div className="salary-empty">
              <div className="salary-empty-icon">
                <DollarSign size={48} />
              </div>
              <p className="salary-empty-text">No salary components found</p>
              <button onClick={openCreateModal} className="salary-empty-link">
                Create your first component →
              </button>
            </div>
          ) : (
            <div className="salary-table-wrapper">
              <table className="salary-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Calculation</th>
                    <th>Taxable</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredComponents.map((component) => (
                    <tr key={component.id}>
                      <td>
                        <span className="salary-code-badge">{component.code}</span>
                      </td>
                      <td>{component.name}</td>
                      <td>
                        <span className={`salary-badge ${component.type.toLowerCase()}`}>
                          {component.type}
                        </span>
                      </td>
                      <td>
                        {component.calculationType}
                        {component.calculationType === 'Percentage' && (
                          <span style={{color: '#4f46e5', fontWeight: 'bold'}}> ({component.percentage}%)</span>
                        )}
                      </td>
                      <td>
                        {component.isTaxable ? (
                          <span style={{color: '#16a34a', fontWeight: '600'}}>Yes</span>
                        ) : (
                          <span style={{color: '#6b7280'}}>No</span>
                        )}
                      </td>
                      <td>
                        <span className={`salary-badge ${component.status.toLowerCase()}`}>
                          {component.status}
                        </span>
                      </td>
                      <td>
                        <button onClick={() => handleEdit(component)} className="salary-action-btn edit">
                          <Edit2 size={18} />
                        </button>
                        <button onClick={() => handleDelete(component.id)} className="salary-action-btn delete">
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="salary-modal-overlay">
          <div className="salary-modal">
            <div className="salary-modal-header">
              <h2 className="salary-modal-title">
                {editMode ? 'Edit Salary Component' : 'Create Salary Component'}
              </h2>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="salary-modal-close">
                <X size={24} />
              </button>
            </div>

            <div className="salary-modal-body">
              <div className="salary-form-grid">
                <div className="salary-form-group">
                  <label className="salary-form-label">
                    Component Name <span className="salary-form-required">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="salary-form-input"
                    placeholder="e.g., Basic Pay, HRA"
                  />
                </div>

                <div className="salary-form-group">
                  <label className="salary-form-label">
                    Component Code <span className="salary-form-required">*</span>
                  </label>
                  <input
                    type="text"
                    name="code"
                    value={formData.code}
                    onChange={handleInputChange}
                    required
                    className="salary-form-input"
                    placeholder="e.g., BASIC, HRA"
                  />
                </div>

                <div className="salary-form-group">
                  <label className="salary-form-label">
                    Type <span className="salary-form-required">*</span>
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    required
                    className="salary-form-select"
                  >
                    <option value="Earning">Earning</option>
                    <option value="Deduction">Deduction</option>
                  </select>
                </div>

                <div className="salary-form-group">
                  <label className="salary-form-label">
                    Calculation Type <span className="salary-form-required">*</span>
                  </label>
                  <select
                    name="calculationType"
                    value={formData.calculationType}
                    onChange={handleInputChange}
                    required
                    className="salary-form-select"
                  >
                    <option value="Fixed">Fixed</option>
                    <option value="Percentage">Percentage</option>
                    <option value="Formula">Formula</option>
                  </select>
                </div>

                {formData.calculationType === 'Percentage' && (
                  <div className="salary-form-group">
                    <label className="salary-form-label">
                      Percentage <span className="salary-form-required">*</span>
                    </label>
                    <input
                      type="number"
                      name="percentage"
                      value={formData.percentage}
                      onChange={handleInputChange}
                      required
                      step="0.01"
                      min="0"
                      max="100"
                      className="salary-form-input"
                      placeholder="e.g., 10.00"
                    />
                  </div>
                )}

                <div className="salary-form-group">
                  <label className="salary-form-label">Display Order</label>
                  <input
                    type="number"
                    name="displayOrder"
                    value={formData.displayOrder}
                    onChange={handleInputChange}
                    min="0"
                    className="salary-form-input"
                  />
                </div>

                <div className="salary-form-group">
                  <label className="salary-form-label">Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="salary-form-select"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="salary-properties-section">
                <h3 className="salary-properties-title">Component Properties</h3>
                <div className="salary-checkbox-grid">
                  <label className="salary-checkbox-label">
                    <input
                      type="checkbox"
                      name="affectsGrossSalary"
                      checked={formData.affectsGrossSalary}
                      onChange={handleInputChange}
                      className="salary-checkbox-input"
                    />
                    <span className="salary-checkbox-text">Affects Gross Salary</span>
                  </label>

                  <label className="salary-checkbox-label">
                    <input
                      type="checkbox"
                      name="affectsNetSalary"
                      checked={formData.affectsNetSalary}
                      onChange={handleInputChange}
                      className="salary-checkbox-input"
                    />
                    <span className="salary-checkbox-text">Affects Net Salary</span>
                  </label>

                  <label className="salary-checkbox-label">
                    <input
                      type="checkbox"
                      name="isTaxable"
                      checked={formData.isTaxable}
                      onChange={handleInputChange}
                      className="salary-checkbox-input"
                    />
                    <span className="salary-checkbox-text">Taxable</span>
                  </label>

                  <label className="salary-checkbox-label">
                    <input
                      type="checkbox"
                      name="isStatutory"
                      checked={formData.isStatutory}
                      onChange={handleInputChange}
                      className="salary-checkbox-input"
                    />
                    <span className="salary-checkbox-text">Statutory Component</span>
                  </label>
                </div>
              </div>

              <div className="salary-modal-footer">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); resetForm(); }}
                  className="salary-btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="salary-btn-primary"
                >
                  {editMode ? 'Update Component' : 'Create Component'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalaryComponentManagement;