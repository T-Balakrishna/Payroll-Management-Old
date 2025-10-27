import React, { useState, useEffect } from 'react';
import '../styles/LeavePolicyManagement.css'
const apiRequest = async (url, options = {}) => {
    const token = localStorage.getItem('authToken');
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
        },
    };
    const response = await fetch(url, { ...defaultOptions, ...options });
    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || `API Error: ${response.statusText}`);
    }
    return response.json();
};

const LeavePolicyManagement = () => {
    const [companies, setCompanies] = useState([]);
    const [selectedCompanyId, setSelectedCompanyId] = useState('');
    const [employmentTypes, setEmploymentTypes] = useState([]);
    const [leavePolicies, setLeavePolicies] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPolicy, setEditingPolicy] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        leaveType: 'Annual Leave',
        employmentTypeId: '',
        accrualFrequency: 'Yearly',
        accrualDays: 0,
        maxCarryForward: 0,
        allowEncashment: false,
        encashmentRules: '',
        status: 'Active'
    });

    useEffect(() => {
        const fetchCompanies = async () => {
            try {
                const data = await apiRequest('/api/companies');
                setCompanies(data);
                if (data.length > 0) {
                    setSelectedCompanyId(data[0].id);
                }
            } catch (err) {
                setError('Failed to fetch companies.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchCompanies();
    }, []);

    useEffect(() => {
        if (!selectedCompanyId) return;
        
        const fetchEmploymentTypes = async () => {
            try {
                const data = await apiRequest(`/api/employment-types?companyId=${selectedCompanyId}`);
                setEmploymentTypes(data);
            } catch (err) {
                console.error('Failed to fetch employment types:', err);
            }
        };
        
        const fetchLeavePolicies = async () => {
            setLoading(true);
            try {
                const data = await apiRequest(`/api/leave-policies?companyId=${selectedCompanyId}`);
                setLeavePolicies(data);
                setError(null);
            } catch (err) {
                setError('Failed to fetch leave policies.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        
        fetchEmploymentTypes();
        fetchLeavePolicies();
    }, [selectedCompanyId]);

    const handleCompanyChange = (e) => setSelectedCompanyId(e.target.value);
    const handleSearchChange = (e) => setSearchTerm(e.target.value);

    const openAddModal = () => {
        setEditingPolicy(null);
        setFormData({
            name: '',
            leaveType: 'Annual Leave',
            employmentTypeId: '',
            accrualFrequency: 'Yearly',
            accrualDays: 0,
            maxCarryForward: 0,
            allowEncashment: false,
            encashmentRules: '',
            status: 'Active'
        });
        setIsModalOpen(true);
    };

    const openEditModal = (policy) => {
        setEditingPolicy(policy);
        setFormData({ 
            name: policy.name,
            leaveType: policy.leaveType,
            employmentTypeId: policy.employmentTypeId || '',
            accrualFrequency: policy.accrualFrequency,
            accrualDays: policy.accrualDays,
            maxCarryForward: policy.maxCarryForward,
            allowEncashment: policy.allowEncashment,
            encashmentRules: policy.encashmentRules || '',
            status: policy.status
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingPolicy(null);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        const payload = { ...formData, companyId: selectedCompanyId };
        
        try {
            if (editingPolicy) {
                await apiRequest(`/api/leave-policies/${editingPolicy.id}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload),
                });
            } else {
                await apiRequest('/api/leave-policies', {
                    method: 'POST',
                    body: JSON.stringify(payload),
                });
            }
            const data = await apiRequest(`/api/leave-policies?companyId=${selectedCompanyId}`);
            setLeavePolicies(data);
            closeModal();
        } catch (err) {
            setError(editingPolicy ? 'Failed to update leave policy.' : 'Failed to create leave policy.');
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this leave policy?')) return;
        try {
            await apiRequest(`/api/leave-policies/${id}`, { method: 'DELETE' });
            setLeavePolicies(leavePolicies.filter(policy => policy.id !== id));
        } catch (err) {
            setError('Failed to delete leave policy.');
            console.error(err);
        }
    };

    const selectedCompany = companies.find(c => c.id === selectedCompanyId);
    const filteredPolicies = leavePolicies.filter(policy =>
        policy.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        policy.leaveType.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading && companies.length === 0) return <div className="page-loading">Loading...</div>;

    return (
        <div className="leave-policy-management">
            <h1>Leave Policy Management</h1>

            <div className="company-selector">
                <label htmlFor="company-select">Select Company:</label>
                <select id="company-select" value={selectedCompanyId} onChange={handleCompanyChange}>
                    {companies.map(company => (
                        <option key={company.id} value={company.id}>{company.name}</option>
                    ))}
                </select>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="actions-bar">
                <input type="text" placeholder="Search Policies..." value={searchTerm} onChange={handleSearchChange} className="search-input" />
                <button onClick={openAddModal} className="btn-add">+ Add Leave Policy</button>
            </div>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Policy Name</th>
                            <th>Leave Type</th>
                            <th>Employment Type</th>
                            <th>Accrual</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="7" className="table-loading">Loading leave policies...</td></tr>
                        ) : filteredPolicies.length > 0 ? (
                            filteredPolicies.map(policy => (
                                <tr key={policy.id}>
                                    <td>{policy.id}</td>
                                    <td>{policy.name}</td>
                                    <td>{policy.leaveType}</td>
                                    <td>{policy.EmploymentType ? policy.EmploymentType.name : 'All Types'}</td>
                                    <td>{policy.accrualDays} days ({policy.accrualFrequency})</td>
                                    <td><span className={`status ${policy.status.toLowerCase()}`}>{policy.status}</span></td>
                                    <td className="actions-cell">
                                        <button onClick={() => openEditModal(policy)} className="btn-edit" title="Edit">✏️</button>
                                        <button onClick={() => handleDelete(policy.id)} className="btn-delete" title="Delete">🗑️</button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr><td colSpan="7">No leave policies found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content policy-modal">
                        <h2>{editingPolicy ? 'Edit Leave Policy' : 'Add New Leave Policy'}</h2>
                        <form onSubmit={handleFormSubmit}>
                            <div className="form-section">
                                <h3>Basic Information</h3>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label htmlFor="company-name">Company</label>
                                        <input type="text" id="company-name" value={selectedCompany?.name || ''} disabled />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="policy-name">Policy Name</label>
                                        <input type="text" id="policy-name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="leave-type">Leave Type</label>
                                        <select id="leave-type" value={formData.leaveType} onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}>
                                            <option value="Sick Leave">Sick Leave</option>
                                            <option value="Annual Leave">Annual Leave</option>
                                            <option value="Maternity Leave">Maternity Leave</option>
                                            <option value="Paternity Leave">Paternity Leave</option>
                                            <option value="Casual Leave">Casual Leave</option>
                                            <option value="Compensatory Off">Compensatory Off</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="employment-type">Employment Type</label>
                                        <select id="employment-type" value={formData.employmentTypeId} onChange={(e) => setFormData({ ...formData, employmentTypeId: e.target.value })}>
                                            <option value="">All Types</option>
                                            {employmentTypes.map(type => (
                                                <option key={type.id} value={type.id}>{type.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="form-section">
                                <h3>Accrual & Carry Forward Rules</h3>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label htmlFor="accrual-frequency">Accrual Frequency</label>
                                        <select id="accrual-frequency" value={formData.accrualFrequency} onChange={(e) => setFormData({ ...formData, accrualFrequency: e.target.value })}>
                                            <option value="Monthly">Monthly</option>
                                            <option value="Quarterly">Quarterly</option>
                                            <option value="Yearly">Yearly</option>
                                            <option value="On Joining">On Joining</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="accrual-days">Accrual Days</label>
                                        <input type="number" id="accrual-days" value={formData.accrualDays} onChange={(e) => setFormData({ ...formData, accrualDays: parseInt(e.target.value) || 0 })} min="0" />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="max-carry-forward">Max Carry Forward Days</label>
                                        <input type="number" id="max-carry-forward" value={formData.maxCarryForward} onChange={(e) => setFormData({ ...formData, maxCarryForward: parseInt(e.target.value) || 0 })} min="0" />
                                    </div>
                                </div>
                            </div>
                            
                            <div className="form-section">
                                <h3>Encashment Rules</h3>
                                <div className="form-group checkbox-group">
                                    <label>
                                        <input type="checkbox" checked={formData.allowEncashment} onChange={(e) => setFormData({ ...formData, allowEncashment: e.target.checked })} />
                                        Allow Encashment
                                    </label>
                                </div>
                                {formData.allowEncashment && (
                                    <div className="form-group">
                                        <label htmlFor="encashment-rules">Encashment Rules</label>
                                        <textarea id="encashment-rules" value={formData.encashmentRules} onChange={(e) => setFormData({ ...formData, encashmentRules: e.target.value })} rows="3" placeholder="Specify rules for leave encashment..."></textarea>
                                    </div>
                                )}
                            </div>

                            <div className="form-section">
                                <h3>Status</h3>
                                <div className="form-group radio-group">
                                    <label><input type="radio" name="status" value="Active" checked={formData.status === 'Active'} onChange={(e) => setFormData({ ...formData, status: e.target.value })} /> Active</label>
                                    <label><input type="radio" name="status" value="Inactive" checked={formData.status === 'Inactive'} onChange={(e) => setFormData({ ...formData, status: e.target.value })} /> Inactive</label>
                                </div>
                            </div>

                            <div className="form-actions">
                                <button type="button" onClick={closeModal} className="btn-cancel">Cancel</button>
                                <button type="submit" className="btn-save">{editingPolicy ? 'Update Policy' : 'Save Policy'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LeavePolicyManagement;