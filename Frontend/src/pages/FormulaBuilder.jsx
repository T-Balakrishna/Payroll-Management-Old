// import React, { useState, useEffect } from 'react';
// import { 
//   Plus, Edit2, Trash2, Search, Filter, X, 
//   Calculator, Eye, Play, Save, AlertCircle 
// } from 'lucide-react';
// import '../styles/FormulaBuilder.css';

// const FormulaBuilder = () => {
//   const [formulas, setFormulas] = useState([]);
//   const [filteredFormulas, setFilteredFormulas] = useState([]);
//   const [components, setComponents] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [loadingComponents, setLoadingComponents] = useState(false);
//   const [showModal, setShowModal] = useState(false);
//   const [editMode, setEditMode] = useState(false);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [filterType, setFilterType] = useState('All');
//   const [filterStatus, setFilterStatus] = useState('All');
//   const [companyId, setCompanyId] = useState(null);
//   const [testResult, setTestResult] = useState(null);

//   // Formula expression builder
//   const [expression, setExpression] = useState([]);
//   const [expressionString, setExpressionString] = useState('');

//   const [formData, setFormData] = useState({
//     name: '',
//     description: '',
//     formulaType: 'Simple',
//     formulaExpression: '',
//     formulaJson: {},
//     variables: [],
//     targetComponentId: null,
//     isActive: true,
//     validFrom: '',
//     validTo: '',
//     priority: 0,
//     companyId: null
//   });

//   const [editId, setEditId] = useState(null);

//   // Operators and functions
//   const operators = [
//     { symbol: '+', label: 'Add', type: 'operator' },
//     { symbol: '-', label: 'Subtract', type: 'operator' },
//     { symbol: '*', label: 'Multiply', type: 'operator' },
//     { symbol: '/', label: 'Divide', type: 'operator' },
//     { symbol: '(', label: 'Open Parenthesis', type: 'operator' },
//     { symbol: ')', label: 'Close Parenthesis', type: 'operator' },
//   ];

//   const comparisons = [
//     { symbol: '>', label: 'Greater Than', type: 'comparison' },
//     { symbol: '<', label: 'Less Than', type: 'comparison' },
//     { symbol: '>=', label: 'Greater or Equal', type: 'comparison' },
//     { symbol: '<=', label: 'Less or Equal', type: 'comparison' },
//     { symbol: '==', label: 'Equal', type: 'comparison' },
//     { symbol: '!=', label: 'Not Equal', type: 'comparison' },
//   ];

//   // Fetch company ID
//   useEffect(() => {
//     const storedCompanyId = localStorage.getItem('companyId');
//     if (storedCompanyId) {
//       const parsedId = parseInt(storedCompanyId);
//       setCompanyId(parsedId);
//       setFormData(prev => ({ ...prev, companyId: parsedId }));
//     } else {
//       setCompanyId(1);
//       setFormData(prev => ({ ...prev, companyId: 1 }));
//     }
//   }, []);

//   // Fetch formulas and components
//   useEffect(() => {
//     if (companyId) {
//       fetchFormulas();
//       fetchComponents();
//     }
//   }, [companyId]);

//   useEffect(() => {
//     let filtered = [...formulas];

//     if (searchTerm) {
//       filtered = filtered.filter(formula => 
//         formula.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//         formula.formulaExpression.toLowerCase().includes(searchTerm.toLowerCase())
//       );
//     }

//     if (filterType !== 'All') {
//       filtered = filtered.filter(formula => formula.formulaType === filterType);
//     }

//     if (filterStatus !== 'All') {
//       filtered = filtered.filter(formula => 
//         filterStatus === 'Active' ? formula.isActive : !formula.isActive
//       );
//     }

//     setFilteredFormulas(filtered);
//   }, [searchTerm, filterType, filterStatus, formulas]);

//   const fetchFormulas = async () => {
//     if (!companyId) return;
    
//     setLoading(true);
//     try {
//       const response = await fetch(`/api/formulas?companyId=${companyId}`);
//       const data = await response.json();
//       setFormulas(data);
//       setFilteredFormulas(data);
//     } catch (error) {
//       console.error('Error fetching formulas:', error);
//       alert('Failed to fetch formulas');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchComponents = async () => {
//     if (!companyId) return;
    
//     setLoadingComponents(true);
//     try {
//       const response = await fetch(`/api/formulas/components/${companyId}`);
//       const data = await response.json();
//       setComponents(data);
//     } catch (error) {
//       console.error('Error fetching components:', error);
//       alert('Failed to fetch salary components');
//     } finally {
//       setLoadingComponents(false);
//     }
//   };

//   const handleInputChange = (e) => {
//     const { name, value, type, checked } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: type === 'checkbox' ? checked : value
//     }));
//   };

//   const addToExpression = (item) => {
//     const newExpression = [...expression, item];
//     setExpression(newExpression);
//     updateExpressionString(newExpression);
//   };

//   const removeFromExpression = (index) => {
//     const newExpression = expression.filter((_, i) => i !== index);
//     setExpression(newExpression);
//     updateExpressionString(newExpression);
//   };

//   const clearExpression = () => {
//     setExpression([]);
//     setExpressionString('');
//   };

//   const updateExpressionString = (expr) => {
//     const str = expr.map(item => {
//       if (item.type === 'component') return item.code;
//       if (item.type === 'operator' || item.type === 'comparison') return item.symbol;
//       if (item.type === 'number') return item.value;
//       return '';
//     }).join(' ');
//     setExpressionString(str);
//     setFormData(prev => ({ ...prev, formulaExpression: str }));
//   };

//   const addNumber = () => {
//     const value = prompt('Enter a number:');
//     if (value && !isNaN(value)) {
//       addToExpression({ type: 'number', value: parseFloat(value) });
//     }
//   };

//   const buildFormulaJson = (expr) => {
//     // Simple implementation - build basic JSON structure
//     // In production, use a proper expression parser
//     return {
//       type: 'expression',
//       elements: expr
//     };
//   };

//   const extractVariables = (expr) => {
//     return [...new Set(expr.filter(item => item.type === 'component').map(item => item.code))];
//   };

//   const resetForm = () => {
//     setFormData({
//       name: '',
//       description: '',
//       formulaType: 'Simple',
//       formulaExpression: '',
//       formulaJson: {},
//       variables: [],
//       targetComponentId: null,
//       isActive: true,
//       validFrom: '',
//       validTo: '',
//       priority: 0,
//       companyId: companyId
//     });
//     setExpression([]);
//     setExpressionString('');
//     setTestResult(null);
//     setEditMode(false);
//     setEditId(null);
//   };

//   const validateFormula = async () => {
//     if (!expressionString) {
//       alert('Please build a formula first');
//       return false;
//     }

//     try {
//       const response = await fetch('/api/formulas/validate', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           formulaExpression: expressionString,
//           formulaJson: buildFormulaJson(expression),
//           variables: extractVariables(expression),
//           companyId: companyId
//         })
//       });

//       const result = await response.json();
      
//       if (!result.valid) {
//         alert('Formula validation failed:\n' + result.errors.join('\n'));
//         return false;
//       }

//       return true;
//     } catch (error) {
//       console.error('Error validating formula:', error);
//       alert('Failed to validate formula');
//       return false;
//     }
//   };

//   const testFormula = async () => {
//     if (!expressionString) {
//       alert('Please build a formula first');
//       return;
//     }

//     // Build sample data from components
//     const sampleData = {};
//     const variables = extractVariables(expression);
    
//     for (const varCode of variables) {
//       const value = prompt(`Enter test value for ${varCode}:`);
//       if (value === null) return; // User cancelled
//       sampleData[varCode] = parseFloat(value) || 0;
//     }

//     try {
//       const response = await fetch('/api/formulas/test', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           formulaExpression: expressionString,
//           sampleData: sampleData
//         })
//       });

//       const result = await response.json();
//       setTestResult(result);
//     } catch (error) {
//       console.error('Error testing formula:', error);
//       setTestResult({
//         success: false,
//         message: 'Failed to test formula',
//         error: error.message
//       });
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
    
//     if (!formData.name || !expressionString) {
//       alert('Please provide formula name and build the formula');
//       return;
//     }

//     // Validate first
//     const isValid = await validateFormula();
//     if (!isValid) return;

//     const formulaData = {
//       ...formData,
//       formulaExpression: expressionString,
//       formulaJson: buildFormulaJson(expression),
//       variables: extractVariables(expression),
//       companyId: companyId
//     };

//     try {
//       const url = editMode 
//         ? `/api/formulas/${editId}`
//         : '/api/formulas';
      
//       const method = editMode ? 'PUT' : 'POST';

//       const response = await fetch(url, {
//         method,
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(formulaData)
//       });

//       if (response.ok) {
//         alert(editMode ? 'Formula updated successfully!' : 'Formula created successfully!');
//         setShowModal(false);
//         resetForm();
//         fetchFormulas();
//       } else {
//         const error = await response.json();
//         alert(error.message || 'Operation failed');
//       }
//     } catch (error) {
//       console.error('Error:', error);
//       alert('An error occurred');
//     }
//   };

//   const handleEdit = (formula) => {
//     setFormData({
//       name: formula.name,
//       description: formula.description || '',
//       formulaType: formula.formulaType,
//       formulaExpression: formula.formulaExpression,
//       formulaJson: formula.formulaJson,
//       variables: formula.variables || [],
//       targetComponentId: formula.targetComponentId,
//       isActive: formula.isActive,
//       validFrom: formula.validFrom ? formula.validFrom.split('T')[0] : '',
//       validTo: formula.validTo ? formula.validTo.split('T')[0] : '',
//       priority: formula.priority,
//       companyId: formula.companyId
//     });
//     setExpressionString(formula.formulaExpression);
//     // Rebuild expression array from string (simplified)
//     setExpression(formula.formulaJson.elements || []);
//     setEditId(formula.id);
//     setEditMode(true);
//     setShowModal(true);
//   };

//   const handleDelete = async (id) => {
//     if (!window.confirm('Are you sure you want to delete this formula?')) {
//       return;
//     }

//     try {
//       const response = await fetch(`/api/formulas/${id}`, {
//         method: 'DELETE'
//       });

//       if (response.ok) {
//         alert('Formula deleted successfully!');
//         fetchFormulas();
//       } else {
//         const error = await response.json();
//         alert(error.message || 'Delete failed');
//       }
//     } catch (error) {
//       console.error('Error:', error);
//       alert('An error occurred while deleting');
//     }
//   };

//   const handleView = (formula) => {
//     alert(`Formula: ${formula.name}\n\nExpression: ${formula.formulaExpression}\n\nType: ${formula.formulaType}\n\nTarget: ${formula.targetComponent?.name || 'None'}`);
//   };

//   const openCreateModal = () => {
//     resetForm();
//     setShowModal(true);
//   };

//   const stats = {
//     total: formulas.length,
//     simple: formulas.filter(f => f.formulaType === 'Simple').length,
//     conditional: formulas.filter(f => f.formulaType === 'Conditional').length,
//     active: formulas.filter(f => f.isActive).length
//   };

//   if (!companyId) {
//     return (
//       <div className="formula-builder-container">
//         <div className="formula-loading">
//           <div className="formula-spinner"></div>
//           <p className="formula-loading-text">Loading company information...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="formula-builder-container">
//       <div className="formula-main-wrapper">
//         {/* Header */}
//         <div className="formula-header-card">
//           <div className="formula-header-content">
//             <div>
//               <h1 className="formula-header-title">Formula Builder</h1>
//               <p className="formula-header-subtitle">Build and manage salary calculation formulas</p>
//             </div>
//             <button onClick={openCreateModal} className="formula-btn-primary">
//               <Plus size={20} />
//               Create Formula
//             </button>
//           </div>

//           {/* Stats */}
//           <div className="formula-stats-grid">
//             <div className="formula-stat-card total">
//               <div>
//                 <p className="formula-stat-label" style={{color: '#1e40af'}}>Total Formulas</p>
//                 <p className="formula-stat-value" style={{color: '#1e40af'}}>{stats.total}</p>
//               </div>
//               <Calculator size={32} style={{color: '#3b82f6'}} />
//             </div>

//             <div className="formula-stat-card simple">
//               <div>
//                 <p className="formula-stat-label" style={{color: '#166534'}}>Simple</p>
//                 <p className="formula-stat-value" style={{color: '#166534'}}>{stats.simple}</p>
//               </div>
//               <span style={{fontSize: '32px'}}>+</span>
//             </div>

//             <div className="formula-stat-card conditional">
//               <div>
//                 <p className="formula-stat-label" style={{color: '#92400e'}}>Conditional</p>
//                 <p className="formula-stat-value" style={{color: '#92400e'}}>{stats.conditional}</p>
//               </div>
//               <span style={{fontSize: '32px'}}>?</span>
//             </div>

//             <div className="formula-stat-card active">
//               <div>
//                 <p className="formula-stat-label" style={{color: '#7e22ce'}}>Active</p>
//                 <p className="formula-stat-value" style={{color: '#7e22ce'}}>{stats.active}</p>
//               </div>
//               <div style={{width: '32px', height: '32px', background: '#a855f7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold'}}>✓</div>
//             </div>
//           </div>
//         </div>

//         {/* Filters */}
//         <div className="formula-filter-card">
//           <div className="formula-filter-grid">
//             <div className="formula-filter-input-group">
//               <Search className="formula-filter-icon" size={20} />
//               <input
//                 type="text"
//                 placeholder="Search formulas..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="formula-filter-input"
//               />
//             </div>
            
//             <div className="formula-filter-input-group">
//               <Filter className="formula-filter-icon" size={20} />
//               <select
//                 value={filterType}
//                 onChange={(e) => setFilterType(e.target.value)}
//                 className="formula-filter-select"
//               >
//                 <option value="All">All Types</option>
//                 <option value="Simple">Simple</option>
//                 <option value="Conditional">Conditional</option>
//                 <option value="Complex">Complex</option>
//               </select>
//             </div>

//             <div className="formula-filter-input-group">
//               <Filter className="formula-filter-icon" size={20} />
//               <select
//                 value={filterStatus}
//                 onChange={(e) => setFilterStatus(e.target.value)}
//                 className="formula-filter-select"
//               >
//                 <option value="All">All Status</option>
//                 <option value="Active">Active</option>
//                 <option value="Inactive">Inactive</option>
//               </select>
//             </div>
//           </div>
//         </div>

//         {/* Table */}
//         <div className="formula-table-card">
//           {loading ? (
//             <div className="formula-loading">
//               <div className="formula-spinner"></div>
//               <p className="formula-loading-text">Loading formulas...</p>
//             </div>
//           ) : filteredFormulas.length === 0 ? (
//             <div className="formula-empty">
//               <div className="formula-empty-icon">
//                 <Calculator size={48} style={{color: '#667eea'}} />
//               </div>
//               <p className="formula-empty-text">No formulas found</p>
//               <button onClick={openCreateModal} className="formula-empty-link">
//                 Create your first formula →
//               </button>
//             </div>
//           ) : (
//             <div className="formula-table-wrapper">
//               <table className="formula-table">
//                 <thead>
//                   <tr>
//                     <th>Name</th>
//                     <th>Type</th>
//                     <th>Expression</th>
//                     <th>Target Component</th>
//                     <th>Priority</th>
//                     <th>Status</th>
//                     <th>Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {filteredFormulas.map((formula) => (
//                     <tr key={formula.id}>
//                       <td>
//                         <span className="formula-name-badge">{formula.name}</span>
//                       </td>
//                       <td>
//                         <span className={`formula-badge ${formula.formulaType.toLowerCase()}`}>
//                           {formula.formulaType}
//                         </span>
//                       </td>
//                       <td>
//                         <div className="formula-expression" title={formula.formulaExpression}>
//                           {formula.formulaExpression}
//                         </div>
//                       </td>
//                       <td>{formula.targetComponent?.name || 'N/A'}</td>
//                       <td>{formula.priority}</td>
//                       <td>
//                         <span className={`formula-badge ${formula.isActive ? 'active' : 'inactive'}`}>
//                           {formula.isActive ? 'Active' : 'Inactive'}
//                         </span>
//                       </td>
//                       <td>
//                         <button onClick={() => handleView(formula)} className="formula-action-btn view" title="View">
//                           <Eye size={18} />
//                         </button>
//                         <button onClick={() => handleEdit(formula)} className="formula-action-btn edit" title="Edit">
//                           <Edit2 size={18} />
//                         </button>
//                         <button onClick={() => handleDelete(formula.id)} className="formula-action-btn delete" title="Delete">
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
//         <div className="formula-modal-overlay">
//           <div className="formula-modal">
//             <div className="formula-modal-header">
//               <h2 className="formula-modal-title">
//                 {editMode ? 'Edit Formula' : 'Create Formula'}
//               </h2>
//               <button onClick={() => { setShowModal(false); resetForm(); }} className="formula-modal-close">
//                 <X size={24} />
//               </button>
//             </div>

//             <div className="formula-modal-body">
//               {/* Basic Info */}
//               <div className="formula-form-grid">
//                 <div className="formula-form-group">
//                   <label className="formula-form-label">
//                     Formula Name <span className="formula-form-required">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     name="name"
//                     value={formData.name}
//                     onChange={handleInputChange}
//                     required
//                     className="formula-form-input"
//                     placeholder="e.g., Gross Salary Calculation"
//                   />
//                 </div>

//                 <div className="formula-form-group">
//                   <label className="formula-form-label">Formula Type</label>
//                   <select
//                     name="formulaType"
//                     value={formData.formulaType}
//                     onChange={handleInputChange}
//                     className="formula-form-select"
//                   >
//                     <option value="Simple">Simple</option>
//                     <option value="Conditional">Conditional</option>
//                     <option value="Complex">Complex</option>
//                   </select>
//                 </div>

//                 <div className="formula-form-group">
//                   <label className="formula-form-label">Target Component</label>
//                   <select
//                     name="targetComponentId"
//                     value={formData.targetComponentId || ''}
//                     onChange={handleInputChange}
//                     className="formula-form-select"
//                   >
//                     <option value="">Select Component</option>
//                     {components.map(comp => (
//                       <option key={comp.id} value={comp.id}>
//                         {comp.name} ({comp.code})
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 <div className="formula-form-group">
//                   <label className="formula-form-label">Priority</label>
//                   <input
//                     type="number"
//                     name="priority"
//                     value={formData.priority}
//                     onChange={handleInputChange}
//                     min="0"
//                     className="formula-form-input"
//                   />
//                 </div>
//               </div>

//               <div className="formula-form-group">
//                 <label className="formula-form-label">Description</label>
//                 <textarea
//                   name="description"
//                   value={formData.description}
//                   onChange={handleInputChange}
//                   className="formula-form-textarea"
//                   placeholder="Describe what this formula calculates..."
//                 />
//               </div>

//               {/* Formula Builder */}
//               <div className="formula-builder-section">
//                 {/* Palette */}
//                 <div className="formula-palette">
//                   <div className="formula-palette-title">
//                     <Calculator size={20} />
//                     Components & Operators
//                   </div>

//                   {/* Components */}
//                   <div className="formula-palette-section">
//                     <div className="formula-palette-section-title">Salary Components</div>
//                     <div className="formula-palette-items">
//                       {loadingComponents ? (
//                         <p style={{color: '#6b7280', fontSize: '13px'}}>Loading...</p>
//                       ) : components.length === 0 ? (
//                         <p style={{color: '#6b7280', fontSize: '13px'}}>No components found</p>
//                       ) : (
//                         components.map(comp => (
//                           <div
//                             key={comp.id}
//                             className="formula-palette-item"
//                             onClick={() => addToExpression({ type: 'component', code: comp.code, name: comp.name })}
//                           >
//                             <span>{comp.code}</span>
//                             <span style={{fontSize: '11px', color: '#9ca3af'}}>{comp.type}</span>
//                           </div>
//                         ))
//                       )}
//                     </div>
//                   </div>

//                   {/* Operators */}
//                   <div className="formula-palette-section">
//                     <div className="formula-palette-section-title">Operators</div>
//                     <div className="formula-palette-items">
//                       {operators.map((op, idx) => (
//                         <div
//                           key={idx}
//                           className="formula-palette-item operator"
//                           onClick={() => addToExpression(op)}
//                         >
//                           {op.symbol}
//                           <span style={{fontSize: '11px', color: '#9ca3af', fontFamily: 'sans-serif'}}>{op.label}</span>
//                         </div>
//                       ))}
//                     </div>
//                   </div>

//                   {/* Comparisons */}
//                   <div className="formula-palette-section">
//                     <div className="formula-palette-section-title">Comparisons</div>
//                     <div className="formula-palette-items">
//                       {comparisons.map((comp, idx) => (
//                         <div
//                           key={idx}
//                           className="formula-palette-item operator"
//                           onClick={() => addToExpression(comp)}
//                         >
//                           {comp.symbol}
//                           <span style={{fontSize: '11px', color: '#9ca3af', fontFamily: 'sans-serif'}}>{comp.label}</span>
//                         </div>
//                       ))}
//                     </div>
//                   </div>

//                   {/* Numbers */}
//                   <div className="formula-palette-section">
//                     <div className="formula-palette-section-title">Values</div>
//                     <div className="formula-palette-items">
//                       <div className="formula-palette-item" onClick={addNumber}>
//                         <span>Number</span>
//                         <span style={{fontSize: '11px', color: '#9ca3af'}}>Click to add</span>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Canvas */}
//                 <div className="formula-canvas">
//                   <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
//                     <div className="formula-canvas-title">Formula Builder</div>
//                     {expression.length > 0 && (
//                       <button onClick={clearExpression} className="formula-btn-secondary" style={{padding: '8px 16px', fontSize: '13px'}}>
//                         Clear All
//                       </button>
//                     )}
//                   </div>

//                   {expression.length === 0 ? (
//                     <div className="formula-canvas-empty">
//                       <div className="formula-canvas-empty-icon">🧮</div>
//                       <p>Click components and operators from the left panel to build your formula</p>
//                     </div>
//                   ) : (
//                     <div>
//                       <div style={{marginBottom: '16px', display: 'flex', flexWrap: 'wrap', gap: '8px', minHeight: '60px'}}>
//                         {expression.map((item, index) => (
//                           <div key={index} className={`formula-node ${item.type}`}>
//                             {item.type === 'component' && item.code}
//                             {item.type === 'operator' && item.symbol}
//                             {item.type === 'comparison' && item.symbol}
//                             {item.type === 'number' && item.value}
//                             <button
//                               className="formula-node-remove"
//                               onClick={() => removeFromExpression(index)}
//                             >
//                               ×
//                             </button>
//                           </div>
//                         ))}
//                       </div>

//                       <div className="formula-expression-display">
//                         {expressionString || 'Building formula...'}
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* Test Result */}
//               {testResult && (
//                 <div className={`formula-test-result ${testResult.success ? '' : 'error'}`}>
//                   <div className="formula-test-result-title">
//                     {testResult.success ? '✓ Test Result' : '✗ Test Failed'}
//                   </div>
//                   <div className="formula-test-result-value">
//                     {testResult.success ? `Result: ${testResult.result}` : testResult.message || testResult.error}
//                   </div>
//                 </div>
//               )}

//               {/* Dates and Status */}
//               <div className="formula-form-grid" style={{marginTop: '24px'}}>
//                 <div className="formula-form-group">
//                   <label className="formula-form-label">Valid From</label>
//                   <input
//                     type="date"
//                     name="validFrom"
//                     value={formData.validFrom}
//                     onChange={handleInputChange}
//                     className="formula-form-input"
//                   />
//                 </div>

//                 <div className="formula-form-group">
//                   <label className="formula-form-label">Valid To</label>
//                   <input
//                     type="date"
//                     name="validTo"
//                     value={formData.validTo}
//                     onChange={handleInputChange}
//                     className="formula-form-input"
//                   />
//                 </div>

//                 <div className="formula-form-group">
//                   <label className="formula-checkbox-label">
//                     <input
//                       type="checkbox"
//                       name="isActive"
//                       checked={formData.isActive}
//                       onChange={handleInputChange}
//                       className="formula-checkbox-input"
//                     />
//                     <span>Active Formula</span>
//                   </label>
//                 </div>
//               </div>

//               {/* Footer */}
//               <div className="formula-modal-footer">
//                 <button
//                   type="button"
//                   onClick={() => { setShowModal(false); resetForm(); }}
//                   className="formula-btn-secondary"
//                 >
//                   Cancel
//                 </button>
                
//                 <div style={{display: 'flex', gap: '12px'}}>
//                   <button
//                     type="button"
//                     onClick={testFormula}
//                     className="formula-btn-test"
//                     disabled={expression.length === 0}
//                   >
//                     <Play size={16} />
//                     Test Formula
//                   </button>
//                   <button
//                     type="button"
//                     onClick={handleSubmit}
//                     className="formula-btn-primary"
//                     disabled={expression.length === 0}
//                   >
//                     <Save size={16} />
//                     {editMode ? 'Update Formula' : 'Create Formula'}
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default FormulaBuilder;

import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit2, Trash2, Search, Filter, X, 
  Calculator, Eye, Play, Save, AlertCircle 
} from 'lucide-react';

const FormulaBuilder = () => {
  const [formulas, setFormulas] = useState([]);
  const [filteredFormulas, setFilteredFormulas] = useState([]);
  const [components, setComponents] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingComponents, setLoadingComponents] = useState(false);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [companyId, setCompanyId] = useState(null);
  const [testResult, setTestResult] = useState(null);

  const [expression, setExpression] = useState([]);
  const [expressionString, setExpressionString] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    formulaType: 'Simple',
    formulaExpression: '',
    formulaJson: {},
    variables: [],
    targetComponentId: null,
    isActive: true,
    validFrom: '',
    validTo: '',
    priority: 0,
    companyId: null
  });

  const [editId, setEditId] = useState(null);

  const operators = [
    { symbol: '+', label: 'Add', type: 'operator' },
    { symbol: '-', label: 'Subtract', type: 'operator' },
    { symbol: '*', label: 'Multiply', type: 'operator' },
    { symbol: '/', label: 'Divide', type: 'operator' },
    { symbol: '(', label: 'Open Parenthesis', type: 'operator' },
    { symbol: ')', label: 'Close Parenthesis', type: 'operator' },
  ];

  const comparisons = [
    { symbol: '>', label: 'Greater Than', type: 'comparison' },
    { symbol: '<', label: 'Less Than', type: 'comparison' },
    { symbol: '>=', label: 'Greater or Equal', type: 'comparison' },
    { symbol: '<=', label: 'Less or Equal', type: 'comparison' },
    { symbol: '==', label: 'Equal', type: 'comparison' },
    { symbol: '!=', label: 'Not Equal', type: 'comparison' },
  ];

  useEffect(() => {
    fetchCompanies();
  }, []);

  useEffect(() => {
    if (companyId) {
      fetchFormulas();
      fetchComponents();
    }
  }, [companyId]);

  useEffect(() => {
    let filtered = [...formulas];

    if (searchTerm) {
      filtered = filtered.filter(formula => 
        formula.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        formula.formulaExpression.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterType !== 'All') {
      filtered = filtered.filter(formula => formula.formulaType === filterType);
    }

    if (filterStatus !== 'All') {
      filtered = filtered.filter(formula => 
        filterStatus === 'Active' ? formula.isActive : !formula.isActive
      );
    }

    setFilteredFormulas(filtered);
  }, [searchTerm, filterType, filterStatus, formulas]);

  const fetchCompanies = async () => {
    setLoadingCompanies(true);
    try {
      const response = await fetch('/api/companies');
      const data = await response.json();
      setCompanies(data);
      
      const storedCompanyId = localStorage.getItem('companyId');
      if (storedCompanyId && data.some(c => c.id === parseInt(storedCompanyId))) {
        const parsedId = parseInt(storedCompanyId);
        setCompanyId(parsedId);
        setFormData(prev => ({ ...prev, companyId: parsedId }));
      } else if (data.length > 0) {
        const firstCompanyId = data[0].id;
        setCompanyId(firstCompanyId);
        setFormData(prev => ({ ...prev, companyId: firstCompanyId }));
        localStorage.setItem('companyId', firstCompanyId.toString());
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
      alert('Failed to fetch companies');
    } finally {
      setLoadingCompanies(false);
    }
  };

  const handleCompanyChange = (e) => {
    const newCompanyId = parseInt(e.target.value);
    setCompanyId(newCompanyId);
    setFormData(prev => ({ ...prev, companyId: newCompanyId }));
    localStorage.setItem('companyId', newCompanyId.toString());
  };

  const fetchFormulas = async () => {
    if (!companyId) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/formulas?companyId=${companyId}`);
      const data = await response.json();
      setFormulas(data);
      setFilteredFormulas(data);
    } catch (error) {
      console.error('Error fetching formulas:', error);
      alert('Failed to fetch formulas');
    } finally {
      setLoading(false);
    }
  };

  const fetchComponents = async () => {
    if (!companyId) return;
    
    setLoadingComponents(true);
    try {
      const response = await fetch(`/api/formulas/components/${companyId}`);
      const data = await response.json();
      setComponents(data);
    } catch (error) {
      console.error('Error fetching components:', error);
      alert('Failed to fetch salary components');
    } finally {
      setLoadingComponents(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const addToExpression = (item) => {
    const newExpression = [...expression, item];
    setExpression(newExpression);
    updateExpressionString(newExpression);
  };

  const removeFromExpression = (index) => {
    const newExpression = expression.filter((_, i) => i !== index);
    setExpression(newExpression);
    updateExpressionString(newExpression);
  };

  const clearExpression = () => {
    setExpression([]);
    setExpressionString('');
  };

  const updateExpressionString = (expr) => {
    const str = expr.map(item => {
      if (item.type === 'component') return item.code;
      if (item.type === 'operator' || item.type === 'comparison') return item.symbol;
      if (item.type === 'number') return item.value;
      return '';
    }).join(' ');
    setExpressionString(str);
    setFormData(prev => ({ ...prev, formulaExpression: str }));
  };

  const addNumber = () => {
    const value = prompt('Enter a number:');
    if (value && !isNaN(value)) {
      addToExpression({ type: 'number', value: parseFloat(value) });
    }
  };

  const buildFormulaJson = (expr) => {
    return {
      type: 'expression',
      elements: expr
    };
  };

  const extractVariables = (expr) => {
    return [...new Set(expr.filter(item => item.type === 'component').map(item => item.code))];
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      formulaType: 'Simple',
      formulaExpression: '',
      formulaJson: {},
      variables: [],
      targetComponentId: null,
      isActive: true,
      validFrom: '',
      validTo: '',
      priority: 0,
      companyId: companyId
    });
    setExpression([]);
    setExpressionString('');
    setTestResult(null);
    setEditMode(false);
    setEditId(null);
  };

  const validateFormula = async () => {
    if (!expressionString) {
      alert('Please build a formula first');
      return false;
    }

    try {
      const response = await fetch('/api/formulas/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formulaExpression: expressionString,
          formulaJson: buildFormulaJson(expression),
          variables: extractVariables(expression),
          companyId: companyId
        })
      });

      const result = await response.json();
      
      if (!result.valid) {
        alert('Formula validation failed:\n' + result.errors.join('\n'));
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error validating formula:', error);
      alert('Failed to validate formula');
      return false;
    }
  };

  const testFormula = async () => {
    if (!expressionString) {
      alert('Please build a formula first');
      return;
    }

    const sampleData = {};
    const variables = extractVariables(expression);
    
    for (const varCode of variables) {
      const value = prompt(`Enter test value for ${varCode}:`);
      if (value === null) return;
      sampleData[varCode] = parseFloat(value) || 0;
    }

    try {
      const response = await fetch('/api/formulas/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formulaExpression: expressionString,
          sampleData: sampleData
        })
      });

      const result = await response.json();
      setTestResult(result);
    } catch (error) {
      console.error('Error testing formula:', error);
      setTestResult({
        success: false,
        message: 'Failed to test formula',
        error: error.message
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !expressionString) {
      alert('Please provide formula name and build the formula');
      return;
    }

    const isValid = await validateFormula();
    if (!isValid) return;

    const formulaData = {
      ...formData,
      formulaExpression: expressionString,
      formulaJson: buildFormulaJson(expression),
      variables: extractVariables(expression),
      companyId: companyId
    };

    try {
      const url = editMode 
        ? `/api/formulas/${editId}`
        : '/api/formulas';
      
      const method = editMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formulaData)
      });

      if (response.ok) {
        alert(editMode ? 'Formula updated successfully!' : 'Formula created successfully!');
        setShowModal(false);
        resetForm();
        fetchFormulas();
      } else {
        const error = await response.json();
        alert(error.message || 'Operation failed');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('An error occurred');
    }
  };

  const handleEdit = (formula) => {
    setFormData({
      name: formula.name,
      description: formula.description || '',
      formulaType: formula.formulaType,
      formulaExpression: formula.formulaExpression,
      formulaJson: formula.formulaJson,
      variables: formula.variables || [],
      targetComponentId: formula.targetComponentId,
      isActive: formula.isActive,
      validFrom: formula.validFrom ? formula.validFrom.split('T')[0] : '',
      validTo: formula.validTo ? formula.validTo.split('T')[0] : '',
      priority: formula.priority,
      companyId: formula.companyId
    });
    setExpressionString(formula.formulaExpression);
    setExpression(formula.formulaJson.elements || []);
    setEditId(formula.id);
    setEditMode(true);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this formula?')) {
      return;
    }

    try {
      const response = await fetch(`/api/formulas/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        alert('Formula deleted successfully!');
        fetchFormulas();
      } else {
        const error = await response.json();
        alert(error.message || 'Delete failed');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('An error occurred while deleting');
    }
  };

  const handleView = (formula) => {
    alert(`Formula: ${formula.name}\n\nExpression: ${formula.formulaExpression}\n\nType: ${formula.formulaType}\n\nTarget: ${formula.targetComponent?.name || 'None'}`);
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const stats = {
    total: formulas.length,
    simple: formulas.filter(f => f.formulaType === 'Simple').length,
    conditional: formulas.filter(f => f.formulaType === 'Conditional').length,
    active: formulas.filter(f => f.isActive).length
  };

  if (loadingCompanies) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{ textAlign: 'center', color: 'white' }}>
          <div style={{
            width: '48px',
            height: '48px',
            border: '4px solid rgba(255,255,255,0.3)',
            borderTop: '4px solid white',
            borderRadius: '50%',
            margin: '0 auto 16px',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p style={{ fontSize: '16px' }}>Loading companies...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '32px 16px'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Company Selector */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <label style={{
              fontSize: '16px',
              fontWeight: '600',
              color: '#1f2937',
              minWidth: '140px'
            }}>
              Select Company:
            </label>
            <select
              value={companyId || ''}
              onChange={handleCompanyChange}
              style={{
                flex: '0 0 280px',
                padding: '10px 16px',
                fontSize: '15px',
                border: '2px solid #e5e7eb',
                borderRadius: '8px',
                outline: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s',
                background: 'white'
              }}
            >
              {companies.map(company => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Header */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '32px',
          marginBottom: '24px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '32px'
          }}>
            <div>
              <h1 style={{
                fontSize: '32px',
                fontWeight: 'bold',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: '8px'
              }}>
                Formula Builder
              </h1>
              <p style={{ color: '#6b7280', fontSize: '15px' }}>
                Build and manage salary calculation formulas
              </p>
            </div>
            <button
              onClick={openCreateModal}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 24px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'transform 0.2s',
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
            >
              <Plus size={20} />
              Create Formula
            </button>
          </div>

          {/* Stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px'
          }}>
            <div style={{
              background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
              borderRadius: '12px',
              padding: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <p style={{ color: '#1e40af', fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>
                  Total Formulas
                </p>
                <p style={{ color: '#1e40af', fontSize: '28px', fontWeight: 'bold' }}>
                  {stats.total}
                </p>
              </div>
              <Calculator size={32} style={{ color: '#3b82f6' }} />
            </div>

            <div style={{
              background: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)',
              borderRadius: '12px',
              padding: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <p style={{ color: '#166534', fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>
                  Simple
                </p>
                <p style={{ color: '#166534', fontSize: '28px', fontWeight: 'bold' }}>
                  {stats.simple}
                </p>
              </div>
              <span style={{ fontSize: '32px', fontWeight: 'bold', color: '#16a34a' }}>+</span>
            </div>

            <div style={{
              background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
              borderRadius: '12px',
              padding: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <p style={{ color: '#92400e', fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>
                  Conditional
                </p>
                <p style={{ color: '#92400e', fontSize: '28px', fontWeight: 'bold' }}>
                  {stats.conditional}
                </p>
              </div>
              <span style={{ fontSize: '32px', fontWeight: 'bold', color: '#ca8a04' }}>?</span>
            </div>

            <div style={{
              background: 'linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%)',
              borderRadius: '12px',
              padding: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <p style={{ color: '#7e22ce', fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>
                  Active
                </p>
                <p style={{ color: '#7e22ce', fontSize: '28px', fontWeight: 'bold' }}>
                  {stats.active}
                </p>
              </div>
              <div style={{
                width: '32px',
                height: '32px',
                background: '#a855f7',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '18px',
                fontWeight: 'bold'
              }}>
                ✓
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '16px'
          }}>
            <div style={{ position: 'relative' }}>
              <Search size={20} style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#9ca3af'
              }} />
              <input
                type="text"
                placeholder="Search formulas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 40px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>

            <div style={{ position: 'relative' }}>
              <Filter size={20} style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#9ca3af'
              }} />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 40px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="All">All Types</option>
                <option value="Simple">Simple</option>
                <option value="Conditional">Conditional</option>
                <option value="Complex">Complex</option>
              </select>
            </div>

            <div style={{ position: 'relative' }}>
              <Filter size={20} style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#9ca3af'
              }} />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 40px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '48px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                border: '4px solid #e5e7eb',
                borderTop: '4px solid #667eea',
                borderRadius: '50%',
                margin: '0 auto 16px',
                animation: 'spin 1s linear infinite'
              }}></div>
              <p style={{ color: '#6b7280' }}>Loading formulas...</p>
            </div>
          ) : filteredFormulas.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px' }}>
              <Calculator size={48} style={{ color: '#667eea', margin: '0 auto 16px' }} />
              <p style={{ color: '#6b7280', marginBottom: '16px' }}>No formulas found</p>
              <button
                onClick={openCreateModal}
                style={{
                  color: '#667eea',
                  background: 'none',
                  border: 'none',
                  fontSize: '15px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Create your first formula →
              </button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#6b7280' }}>Name</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#6b7280' }}>Type</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#6b7280' }}>Expression</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#6b7280' }}>Target Component</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#6b7280' }}>Priority</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#6b7280' }}>Status</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#6b7280' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFormulas.map((formula) => (
                    <tr key={formula.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      <td style={{ padding: '16px' }}>
                        <span style={{
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          color: 'white',
                          padding: '4px 12px',
                          borderRadius: '6px',
                          fontSize: '13px',
                          fontWeight: '600'
                        }}>
                          {formula.name}
                        </span>
                      </td>
                      <td style={{ padding: '16px' }}>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: '600',
                          background: formula.formulaType === 'Simple' ? '#dcfce7' : '#fef3c7',
                          color: formula.formulaType === 'Simple' ? '#166534' : '#92400e'
                        }}>
                          {formula.formulaType}
                        </span>
                      </td>
                      <td style={{ padding: '16px' }}>
                        <div style={{
                          maxWidth: '300px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          fontFamily: 'monospace',
                          fontSize: '13px',
                          color: '#374151'
                        }}>
                          {formula.formulaExpression}
                        </div>
                      </td>
                      <td style={{ padding: '16px', color: '#6b7280', fontSize: '14px' }}>
                        {formula.targetComponent?.name || 'N/A'}
                      </td>
                      <td style={{ padding: '16px', color: '#6b7280', fontSize: '14px' }}>
                        {formula.priority}
                      </td>
                      <td style={{ padding: '16px' }}>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: '600',
                          background: formula.isActive ? '#dcfce7' : '#fee2e2',
                          color: formula.isActive ? '#166534' : '#991b1b'
                        }}>
                          {formula.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ padding: '16px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => handleView(formula)}
                            style={{
                              padding: '6px',
                              background: '#e0e7ff',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              color: '#4f46e5'
                            }}
                            title="View"
                          >
                            <Eye size={18} />
                          </button>
                          <button
                            onClick={() => handleEdit(formula)}
                            style={{
                              padding: '6px',
                              background: '#dbeafe',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              color: '#1e40af'
                            }}
                            title="Edit"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(formula.id)}
                            style={{
                              padding: '6px',
                              background: '#fee2e2',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              color: '#991b1b'
                            }}
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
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
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            maxWidth: '1200px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'auto',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'
          }}>
            <div style={{
              padding: '24px',
              borderBottom: '1px solid #e5e7eb',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              position: 'sticky',
              top: 0,
              background: 'white',
              zIndex: 10
            }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937' }}>
                {editMode ? 'Edit Formula' : 'Create Formula'}
              </h2>
              <button
                onClick={() => { setShowModal(false); resetForm(); }}
                style={{
                  padding: '8px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <X size={24} />
              </button>
            </div>

            <div style={{ padding: '24px' }}>
              {/* Basic Info */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '16px',
                marginBottom: '24px'
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Formula Name <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                    placeholder="e.g., Gross Salary Calculation"
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Formula Type
                  </label>
                  <select
                    name="formulaType"
                    value={formData.formulaType}
                    onChange={handleInputChange}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="Simple">Simple</option>
                    <option value="Conditional">Conditional</option>
                    <option value="Complex">Complex</option>
                  </select>
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Target Component
                  </label>
                  <select
                    name="targetComponentId"
                    value={formData.targetComponentId || ''}
                    onChange={handleInputChange}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="">Select Component</option>
                    {components.map(comp => (
                      <option key={comp.id} value={comp.id}>
                        {comp.name} ({comp.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Priority
                  </label>
                  <input
                    type="number"
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                    min="0"
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '6px'
                }}>
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    minHeight: '80px',
                    resize: 'vertical'
                  }}
                  placeholder="Describe what this formula calculates..."
                />
              </div>

              {/* Formula Builder */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '300px 1fr',
                gap: '24px',
                marginBottom: '24px'
              }}>
                {/* Palette */}
                <div style={{
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  padding: '16px',
                  background: '#f9fafb',
                  height: 'fit-content',
                  maxHeight: '600px',
                  overflowY: 'auto'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '16px',
                    color: '#1f2937',
                    fontWeight: '600'
                  }}>
                    <Calculator size={20} />
                    Components & Operators
                  </div>

                  {/* Components */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{
                      fontSize: '13px',
                      fontWeight: '600',
                      color: '#6b7280',
                      marginBottom: '8px'
                    }}>
                      Salary Components
                    </div>
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px'
                    }}>
                      {loadingComponents ? (
                        <p style={{ color: '#6b7280', fontSize: '13px' }}>Loading...</p>
                      ) : components.length === 0 ? (
                        <p style={{ color: '#6b7280', fontSize: '13px' }}>No components found</p>
                      ) : (
                        components.map(comp => (
                          <div
                            key={comp.id}
                            onClick={() => addToExpression({ type: 'component', code: comp.code, name: comp.name })}
                            style={{
                              padding: '8px 12px',
                              background: 'white',
                              border: '2px solid #e5e7eb',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.borderColor = '#667eea';
                              e.currentTarget.style.background = '#f0f4ff';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.borderColor = '#e5e7eb';
                              e.currentTarget.style.background = 'white';
                            }}
                          >
                            <span style={{ fontWeight: '600', fontSize: '13px' }}>{comp.code}</span>
                            <span style={{ fontSize: '11px', color: '#9ca3af' }}>{comp.type}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Operators */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{
                      fontSize: '13px',
                      fontWeight: '600',
                      color: '#6b7280',
                      marginBottom: '8px'
                    }}>
                      Operators
                    </div>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: '6px'
                    }}>
                      {operators.map((op, idx) => (
                        <div
                          key={idx}
                          onClick={() => addToExpression(op)}
                          style={{
                            padding: '12px 8px',
                            background: 'white',
                            border: '2px solid #e5e7eb',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            textAlign: 'center',
                            fontSize: '18px',
                            fontWeight: 'bold',
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = '#667eea';
                            e.currentTarget.style.background = '#f0f4ff';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = '#e5e7eb';
                            e.currentTarget.style.background = 'white';
                          }}
                        >
                          {op.symbol}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Comparisons */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{
                      fontSize: '13px',
                      fontWeight: '600',
                      color: '#6b7280',
                      marginBottom: '8px'
                    }}>
                      Comparisons
                    </div>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: '6px'
                    }}>
                      {comparisons.map((comp, idx) => (
                        <div
                          key={idx}
                          onClick={() => addToExpression(comp)}
                          style={{
                            padding: '12px 8px',
                            background: 'white',
                            border: '2px solid #e5e7eb',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            textAlign: 'center',
                            fontSize: '16px',
                            fontWeight: 'bold',
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = '#667eea';
                            e.currentTarget.style.background = '#f0f4ff';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = '#e5e7eb';
                            e.currentTarget.style.background = 'white';
                          }}
                        >
                          {comp.symbol}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Numbers */}
                  <div>
                    <div style={{
                      fontSize: '13px',
                      fontWeight: '600',
                      color: '#6b7280',
                      marginBottom: '8px'
                    }}>
                      Values
                    </div>
                    <div
                      onClick={addNumber}
                      style={{
                        padding: '12px',
                        background: 'white',
                        border: '2px solid #e5e7eb',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        textAlign: 'center',
                        fontSize: '14px',
                        fontWeight: '600',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = '#667eea';
                        e.currentTarget.style.background = '#f0f4ff';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = '#e5e7eb';
                        e.currentTarget.style.background = 'white';
                      }}
                    >
                      Add Number
                    </div>
                  </div>
                </div>

                {/* Canvas */}
                <div style={{
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  padding: '20px',
                  background: 'white',
                  minHeight: '400px'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '16px'
                  }}>
                    <div style={{
                      fontSize: '16px',
                      fontWeight: '600',
                      color: '#1f2937'
                    }}>
                      Formula Builder
                    </div>
                    {expression.length > 0 && (
                      <button
                        onClick={clearExpression}
                        style={{
                          padding: '8px 16px',
                          fontSize: '13px',
                          background: '#fee2e2',
                          color: '#991b1b',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontWeight: '600'
                        }}
                      >
                        Clear All
                      </button>
                    )}
                  </div>

                  {expression.length === 0 ? (
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minHeight: '300px',
                      color: '#9ca3af',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '48px', marginBottom: '16px' }}>🧮</div>
                      <p>Click components and operators from the left panel to build your formula</p>
                    </div>
                  ) : (
                    <div>
                      <div style={{
                        marginBottom: '16px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '8px',
                        minHeight: '60px'
                      }}>
                        {expression.map((item, index) => (
                          <div
                            key={index}
                            style={{
                              position: 'relative',
                              padding: '10px 32px 10px 16px',
                              borderRadius: '8px',
                              fontSize: '14px',
                              fontWeight: '600',
                              background: item.type === 'component' ? '#dbeafe' :
                                         item.type === 'operator' ? '#fef3c7' :
                                         item.type === 'comparison' ? '#fce7f3' : '#e0e7ff',
                              color: item.type === 'component' ? '#1e40af' :
                                     item.type === 'operator' ? '#92400e' :
                                     item.type === 'comparison' ? '#9f1239' : '#4f46e5',
                              display: 'inline-flex',
                              alignItems: 'center'
                            }}
                          >
                            {item.type === 'component' && item.code}
                            {item.type === 'operator' && item.symbol}
                            {item.type === 'comparison' && item.symbol}
                            {item.type === 'number' && item.value}
                            <button
                              onClick={() => removeFromExpression(index)}
                              style={{
                                position: 'absolute',
                                right: '4px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                background: 'rgba(0,0,0,0.1)',
                                border: 'none',
                                borderRadius: '4px',
                                width: '20px',
                                height: '20px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                fontSize: '16px',
                                fontWeight: 'bold'
                              }}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>

                      <div style={{
                        padding: '16px',
                        background: '#f9fafb',
                        borderRadius: '8px',
                        border: '2px solid #e5e7eb',
                        fontFamily: 'monospace',
                        fontSize: '15px',
                        color: '#374151',
                        minHeight: '60px',
                        display: 'flex',
                        alignItems: 'center'
                      }}>
                        {expressionString || 'Building formula...'}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Test Result */}
              {testResult && (
                <div style={{
                  padding: '16px',
                  borderRadius: '8px',
                  marginBottom: '24px',
                  background: testResult.success ? '#dcfce7' : '#fee2e2',
                  border: `2px solid ${testResult.success ? '#16a34a' : '#ef4444'}`
                }}>
                  <div style={{
                    fontWeight: '600',
                    marginBottom: '8px',
                    color: testResult.success ? '#166534' : '#991b1b',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    {testResult.success ? '✓ Test Result' : '✗ Test Failed'}
                  </div>
                  <div style={{
                    color: testResult.success ? '#166534' : '#991b1b'
                  }}>
                    {testResult.success ? `Result: ${testResult.result}` : testResult.message || testResult.error}
                  </div>
                </div>
              )}

              {/* Dates and Status */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px',
                marginBottom: '24px'
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Valid From
                  </label>
                  <input
                    type="date"
                    name="validFrom"
                    value={formData.validFrom}
                    onChange={handleInputChange}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Valid To
                  </label>
                  <input
                    type="date"
                    name="validTo"
                    value={formData.validTo}
                    onChange={handleInputChange}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', paddingTop: '28px' }}>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    cursor: 'pointer'
                  }}>
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleInputChange}
                      style={{
                        width: '18px',
                        height: '18px',
                        cursor: 'pointer'
                      }}
                    />
                    <span style={{
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#374151'
                    }}>
                      Active Formula
                    </span>
                  </label>
                </div>
              </div>

              {/* Footer */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: '24px',
                borderTop: '1px solid #e5e7eb'
              }}>
                <button
                  type="button"
                  onClick={() => { setShowModal(false); resetForm(); }}
                  style={{
                    padding: '10px 20px',
                    background: '#f3f4f6',
                    color: '#374151',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={testFormula}
                    disabled={expression.length === 0}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 20px',
                      background: expression.length === 0 ? '#e5e7eb' : '#fef3c7',
                      color: expression.length === 0 ? '#9ca3af' : '#92400e',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: expression.length === 0 ? 'not-allowed' : 'pointer'
                    }}
                  >
                    <Play size={16} />
                    Test Formula
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={expression.length === 0}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 20px',
                      background: expression.length === 0 ? '#e5e7eb' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: expression.length === 0 ? 'not-allowed' : 'pointer'
                    }}
                  >
                    <Save size={16} />
                    {editMode ? 'Update Formula' : 'Create Formula'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default FormulaBuilder;