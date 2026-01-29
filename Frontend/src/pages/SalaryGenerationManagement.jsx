import React, { useState, useEffect } from 'react';
import axios from 'axios';

const SalaryGenerationManagement = ({ companyId: propCompanyId }) => {
  const [salaries, setSalaries] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filter states
  const [filterCompany, setFilterCompany] = useState(propCompanyId || '');
  const [filterMonth, setFilterMonth] = useState(new Date().getMonth() + 1);
  const [filterYear, setFilterYear] = useState(new Date().getFullYear());
  const [filterStatus, setFilterStatus] = useState('');
  const [tabValue, setTabValue] = useState(0);

  // Dialog states
  const [generateDialogOpen, setGenerateDialogOpen] = useState(false);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [selectedSalary, setSelectedSalary] = useState(null);
  const [salaryDetails, setSalaryDetails] = useState(null);

  // Generate form states
  const [generateForm, setGenerateForm] = useState({
    companyId: propCompanyId || '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    departmentId: '',
    employeeIds: [],
  });

  // Payment form states
  const [paymentForm, setPaymentForm] = useState({
    paymentMethod: 'Bank Transfer',
    paymentReference: '',
  });

  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' },
  ];

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  useEffect(() => {
    fetchCompanies();
    if (propCompanyId) {
      setFilterCompany(propCompanyId);
      setGenerateForm((prev) => ({ ...prev, companyId: propCompanyId }));
    }
  }, [propCompanyId]);

  useEffect(() => {
    if (filterCompany) {
      fetchSalaries();
      fetchDepartments(filterCompany);
      fetchEmployees(filterCompany);
    }
  }, [filterCompany, filterMonth, filterYear, filterStatus]);

  // Auto-select employees when department is chosen
  useEffect(() => {
    if (generateForm.companyId && employees.length > 0 && generateForm.departmentId) {
      const deptId = parseInt(generateForm.departmentId);
      if (!isNaN(deptId)) {
        const deptEmployees = employees.filter((emp) => emp.departmentId === deptId);
        setGenerateForm((prev) => ({
          ...prev,
          employeeIds: deptEmployees.map((emp) => emp.employeeId),
        }));
      }
    } else if (generateForm.companyId && employees.length > 0) {
      setGenerateForm((prev) => ({
        ...prev,
        employeeIds: [],
      }));
    }
  }, [generateForm.departmentId, generateForm.companyId, employees]);

  const fetchSalaries = async () => {
    if (!filterCompany) return;
    setLoading(true);
    setError('');
    try {
      const params = {
        companyId: filterCompany,
        month: filterMonth,
        year: filterYear,
      };
      if (filterStatus) params.status = filterStatus;

      const response = await axios.get('http://localhost:5000/api/salaryGenerations', { params });
      setSalaries(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch salary records');
      console.error('Error fetching salaries:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/companies');
      setCompanies(response.data);
    } catch (err) {
      console.error('Error fetching companies:', err);
    }
  };

  const fetchDepartments = async (compId) => {
    if (!compId) {
      setDepartments([]);
      return;
    }
    try {
      const response = await axios.get('http://localhost:5000/api/departments', {
        params: { companyId: compId },
      });
      setDepartments(response.data);
    } catch (err) {
      console.error('Error fetching departments:', err);
    }
  };

  const fetchEmployees = async (compId) => {
    if (!compId) {
      setEmployees([]);
      return;
    }
    try {
      const response = await axios.get('http://localhost:5000/api/employees', {
        params: { companyId: compId },
      });
      setEmployees(response.data);
    } catch (err) {
      console.error('Error fetching employees:', err);
    }
  };

  const handleGenerateSalary = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (!generateForm.companyId) {
        setError('Company is required');
        return;
      }

      const payload = {
        companyId: generateForm.companyId,
        month: parseInt(generateForm.month),
        year: parseInt(generateForm.year),
        employeeIds: generateForm.employeeIds.map((id) => parseInt(id)).filter((id) => !isNaN(id)),
        generatedBy: 1, // ← Replace with logged-in user ID in real app
      };

      const response = await axios.post('http://localhost:5000/api/salaryGenerations/generate', payload);
      const { results } = response.data;

      if (results.generated > 0) {
        setSuccess(`Salary generation completed! Processed: ${results.processed}, Generated: ${results.generated}`);
      } else if (results.skipped > 0) {
        setError(`${results.skipped} employees already have salary records for this period.`);
      } else {
        setError('No salaries generated. Check active salary structures.');
      }

      if (results.errors?.length > 0) {
        setError((prev) => `${prev} Errors: ${results.errors.map((e) => e.error).join('; ')}`);
      }

      setGenerateDialogOpen(false);
      fetchSalaries();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate salary');
      console.error('Error generating salary:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (salary) => {
    setLoading(true);
    setError('');

    try {
      const response = await axios.get(`http://localhost:5000/api/salaryGenerations/${salary.salaryGenerationId}`);
      setSalaryDetails(response.data);
      setDetailsDialogOpen(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch salary details');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveSalary = async (salaryGenerationId) => {
    if (!window.confirm('Approve this salary generation?')) return;

    setLoading(true);
    setError('');

    try {
      await axios.patch(`http://localhost:5000/api/salaryGenerations/${salaryGenerationId}/approve`, {
        approvedBy: 1, // ← Replace with logged-in user ID
      });
      setSuccess('Salary approved successfully');
      fetchSalaries();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve salary');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenPaymentDialog = (salary) => {
    setSelectedSalary(salary);
    setPaymentForm({
      paymentMethod: 'Bank Transfer',
      paymentReference: '',
    });
    setPaymentDialogOpen(true);
  };

  const handlePaySalary = async () => {
    setLoading(true);
    setError('');

    try {
      await axios.patch(`http://localhost:5000/api/salaryGenerations/${selectedSalary.salaryGenerationId}/pay`, {
        ...paymentForm,
        paidBy: 1, // ← Replace with logged-in user ID
      });
      setSuccess('Salary marked as paid successfully');
      setPaymentDialogOpen(false);
      fetchSalaries();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to mark salary as paid');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSalary = async (salaryGenerationId) => {
    if (!window.confirm('Delete this salary record?')) return;

    setLoading(true);
    setError('');

    try {
      await axios.delete(`http://localhost:5000/api/salaryGenerations/${salaryGenerationId}`);
      setSuccess('Salary record deleted successfully');
      fetchSalaries();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete salary');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    const classes = {
      Draft: 'bg-gray-100 text-gray-800 border border-gray-300',
      Generated: 'bg-blue-100 text-blue-800 border border-blue-300',
      Approved: 'bg-amber-100 text-amber-800 border border-amber-300',
      Paid: 'bg-green-100 text-green-800 border border-green-300',
      Cancelled: 'bg-red-100 text-red-800 border border-red-300',
    };
    return classes[status] || 'bg-gray-100 text-gray-800 border border-gray-300';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  const getSalariesByStatus = (status) => {
    if (!status) return salaries;
    return salaries.filter((s) => s.status === status);
  };

  const calculateTotals = (salaryList) => {
    return {
      count: salaryList.length,
      totalGross: salaryList.reduce((sum, s) => sum + parseFloat(s.grossSalary || 0), 0),
      totalNet: salaryList.reduce((sum, s) => sum + parseFloat(s.netSalary || 0), 0),
      totalDeductions: salaryList.reduce((sum, s) => sum + parseFloat(s.totalDeductions || 0), 0),
    };
  };

  const renderSalaryTable = (salaryList) => {
    if (salaryList.length === 0) {
      return (
        <tr>
          <td colSpan={10} className="px-6 py-12 text-center text-gray-500">
            No salary records found. Generate new ones or adjust filters.
          </td>
        </tr>
      );
    }

    return salaryList.map((salary, idx) => (
      <tr key={salary.salaryGenerationId} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
        <td className="px-6 py-4 text-sm text-gray-700">
          <div className="font-medium">
            {salary.employee?.firstName} {salary.employee?.lastName}
          </div>
          <div className="text-xs text-gray-600">{salary.employee?.employeeCode}</div>
        </td>
        <td className="px-6 py-4 text-sm text-gray-700">
          {months.find((m) => m.value === salary.salaryMonth)?.label} {salary.salaryYear}
        </td>
        <td className="px-6 py-4 text-sm text-right text-gray-700">{salary.presentDays}</td>
        <td className="px-6 py-4 text-sm text-right text-gray-700">{salary.absentDays}</td>
        <td className="px-6 py-4 text-sm text-right text-gray-700">{salary.overtimeHours}</td>
        <td className="px-6 py-4 text-sm text-right text-gray-700">{formatCurrency(salary.grossSalary)}</td>
        <td className="px-6 py-4 text-sm text-right text-gray-700">{formatCurrency(salary.totalDeductions)}</td>
        <td className="px-6 py-4 text-sm text-right font-bold text-blue-600">{formatCurrency(salary.netSalary)}</td>
        <td className="px-6 py-4 text-sm">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeClass(salary.status)}`}>
            {salary.status}
          </span>
        </td>
        <td className="px-6 py-4 text-center">
          <div className="flex gap-2 justify-center">
            <button
              onClick={() => handleViewDetails(salary)}
              className="p-1 text-gray-600 hover:text-blue-600 transition"
              title="View Details"
            >
              👁️
            </button>
            {salary.status === 'Generated' && (
              <button
                onClick={() => handleApproveSalary(salary.salaryGenerationId)}
                className="p-1 text-gray-600 hover:text-green-600 transition"
                title="Approve"
              >
                ✅
              </button>
            )}
            {salary.status === 'Approved' && (
              <button
                onClick={() => handleOpenPaymentDialog(salary)}
                className="p-1 text-gray-600 hover:text-blue-600 transition"
                title="Mark as Paid"
              >
                💳
              </button>
            )}
            {(salary.status === 'Draft' || salary.status === 'Generated') && (
              <button
                onClick={() => handleDeleteSalary(salary.salaryGenerationId)}
                className="p-1 text-gray-600 hover:text-red-600 transition"
                title="Delete"
              >
                🗑️
              </button>
            )}
          </div>
        </td>
      </tr>
    ));
  };

  const tabs = [
    { label: `All (${salaries.length})`, value: 0 },
    { label: `Generated (${getSalariesByStatus('Generated').length})`, value: 1 },
    { label: `Approved (${getSalariesByStatus('Approved').length})`, value: 2 },
    { label: `Paid (${getSalariesByStatus('Paid').length})`, value: 3 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">💰 Salary Generation</h1>
        <div className="flex gap-3">
          <button
            onClick={() => setGenerateDialogOpen(true)}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-lg transition duration-200 flex items-center gap-2"
            disabled={companies.length === 0}
          >
            ➕ Generate Salary
          </button>
          <button
            onClick={fetchSalaries}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition duration-200"
            disabled={!filterCompany}
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Error & Success Alerts */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-700 hover:text-red-900 font-bold">✕</button>
        </div>
      )}
      {success && (
        <div className="mb-4 p-4 bg-green-50 border-l-4 border-green-500 text-green-700 rounded flex justify-between items-center">
          <span>{success}</span>
          <button onClick={() => setSuccess('')} className="text-green-700 hover:text-green-900 font-bold">✕</button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {!propCompanyId && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Company</label>
              <select
                value={filterCompany}
                onChange={(e) => {
                  const newVal = e.target.value;
                  setFilterCompany(newVal);
                  setGenerateForm((prev) => ({ ...prev, companyId: newVal }));
                  if (newVal) {
                    fetchDepartments(newVal);
                    fetchEmployees(newVal);
                  }
                }}
                disabled={!!propCompanyId}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <option value="">Select Company</option>
                {companies.map((company) => (
                  <option key={company.companyId} value={company.companyId}>
                    {company.companyName}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Month</label>
            <select
              value={filterMonth}
              onChange={(e) => setFilterMonth(parseInt(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {months.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Year</label>
            <select
              value={filterYear}
              onChange={(e) => setFilterYear(parseInt(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Generated">Generated</option>
              <option value="Approved">Approved</option>
              <option value="Paid">Paid</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-gray-600 text-sm mb-2">Total Records</div>
          <div className="text-3xl font-bold text-gray-800">{salaries.length}</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-gray-600 text-sm mb-2">Total Gross</div>
          <div className="text-2xl font-bold text-green-700">
            {formatCurrency(calculateTotals(salaries).totalGross)}
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-gray-600 text-sm mb-2">Total Deductions</div>
          <div className="text-2xl font-bold text-red-700">
            {formatCurrency(calculateTotals(salaries).totalDeductions)}
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-gray-600 text-sm mb-2">Total Net</div>
          <div className="text-2xl font-bold text-blue-600">
            {formatCurrency(calculateTotals(salaries).totalNet)}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-t-lg shadow border-b border-gray-200 mb-0">
        <div className="flex border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setTabValue(tab.value)}
              className={`px-6 py-4 font-medium transition ${
                tabValue === tab.value
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Salary Table */}
      {loading ? (
        <div className="flex justify-center items-center py-12 bg-white rounded-b-lg shadow">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div className="bg-white rounded-b-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-max">
              <thead className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Employee</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Month/Year</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold">Present</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold">Absent</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold">OT Hours</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold">Gross</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold">Deductions</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold">Net Salary</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                  <th className="px-6 py-3 text-center text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {tabValue === 0 && renderSalaryTable(salaries)}
                {tabValue === 1 && renderSalaryTable(getSalariesByStatus('Generated'))}
                {tabValue === 2 && renderSalaryTable(getSalariesByStatus('Approved'))}
                {tabValue === 3 && renderSalaryTable(getSalariesByStatus('Paid'))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Generate Dialog */}
      {generateDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full mx-4">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 rounded-t-lg">
              <h2 className="text-xl font-bold">Generate Salary</h2>
            </div>
            <div className="p-6 max-h-96 overflow-y-auto">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Company *</label>
                  <select
                    value={generateForm.companyId}
                    onChange={(e) => {
                      const newVal = e.target.value;
                      setGenerateForm((prev) => ({
                        ...prev,
                        companyId: newVal,
                        departmentId: '',
                        employeeIds: [],
                      }));
                      if (newVal) {
                        fetchDepartments(newVal);
                        fetchEmployees(newVal);
                      }
                    }}
                    disabled={!!propCompanyId}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    <option value="">Select Company</option>
                    {companies.map((company) => (
                      <option key={company.companyId} value={company.companyId}>
                        {company.companyName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Month *</label>
                    <select
                      value={generateForm.month}
                      onChange={(e) => setGenerateForm({ ...generateForm, month: parseInt(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {months.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Year *</label>
                    <select
                      value={generateForm.year}
                      onChange={(e) => setGenerateForm({ ...generateForm, year: parseInt(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {years.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Department (optional)</label>
                  <select
                    value={generateForm.departmentId}
                    onChange={(e) =>
                      setGenerateForm({
                        ...generateForm,
                        departmentId: e.target.value,
                        employeeIds: [],
                      })
                    }
                    disabled={!generateForm.companyId || departments.length === 0}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    <option value="">All Departments</option>
                    {departments.map((dept) => (
                      <option key={dept.departmentId} value={dept.departmentId}>
                        {dept.departmentName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Employees (optional)</label>
                  <select
                    multiple
                    value={generateForm.employeeIds.map(String)}
                    onChange={(e) =>
                      setGenerateForm({
                        ...generateForm,
                        employeeIds: Array.from(e.target.selectedOptions, (opt) => parseInt(opt.value)),
                      })
                    }
                    disabled={!generateForm.companyId || employees.length === 0}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 h-32"
                  >
                    {employees.map((emp) => (
                      <option key={emp.employeeId} value={emp.employeeId}>
                        {emp.firstName} {emp.lastName} ({emp.employeeCode})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => setGenerateDialogOpen(false)}
                className="px-4 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium transition"
              >
                Cancel
              </button>
              <button
                onClick={handleGenerateSalary}
                disabled={loading || !generateForm.companyId}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition disabled:opacity-50"
              >
                {loading ? 'Generating...' : 'Generate Salary'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Details Dialog */}
      {detailsDialogOpen && salaryDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 sticky top-0 z-10">
              <h2 className="text-xl font-bold">
                Salary Details - {salaryDetails.employee?.firstName} {salaryDetails.employee?.lastName}
              </h2>
              <p className="text-sm opacity-90">
                {months.find((m) => m.value === salaryDetails.salaryMonth)?.label} {salaryDetails.salaryYear}
              </p>
            </div>

            <div className="p-6 space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="text-sm text-blue-700">Gross Salary</div>
                  <div className="text-2xl font-bold">{formatCurrency(salaryDetails.grossSalary)}</div>
                </div>
                <div className="bg-red-50 p-4 rounded-lg">
                  <div className="text-sm text-red-700">Total Deductions</div>
                  <div className="text-2xl font-bold">{formatCurrency(salaryDetails.totalDeductions)}</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-sm text-green-700">Net Salary</div>
                  <div className="text-2xl font-bold">{formatCurrency(salaryDetails.netSalary)}</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="text-sm text-purple-700">Status</div>
                  <div className="text-xl font-bold">{salaryDetails.status}</div>
                </div>
              </div>

              {/* Attendance Summary */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold mb-3">Attendance Summary</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Working Days:</span>{' '}
                    <span className="font-medium">{salaryDetails.workingDays}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Present:</span>{' '}
                    <span className="font-medium">{salaryDetails.presentDays}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Absent:</span>{' '}
                    <span className="font-medium">{salaryDetails.absentDays}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Overtime Hours:</span>{' '}
                    <span className="font-medium">{salaryDetails.overtimeHours}</span>
                  </div>
                </div>
              </div>

              {/* Components Table */}
              <div>
                <h3 className="font-semibold mb-3">Salary Components</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="px-4 py-2 text-left border-b">Component</th>
                        <th className="px-4 py-2 text-left border-b">Type</th>
                        <th className="px-4 py-2 text-right border-b">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {salaryDetails.details
                        ?.filter((d) => d.componentType === 'Earning')
                        .map((detail) => (
                          <tr key={detail.id} className="border-b hover:bg-gray-50">
                            <td className="px-4 py-2">{detail.componentName}</td>
                            <td className="px-4 py-2">
                              <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                                Earning
                              </span>
                            </td>
                            <td className="px-4 py-2 text-right font-medium">
                              {formatCurrency(detail.calculatedAmount)}
                            </td>
                          </tr>
                        ))}

                      <tr className="bg-gray-50 font-semibold">
                        <td colSpan={2} className="px-4 py-2">Total Earnings</td>
                        <td className="px-4 py-2 text-right">{formatCurrency(salaryDetails.totalEarnings)}</td>
                      </tr>

                      {salaryDetails.details
                        ?.filter((d) => d.componentType === 'Deduction')
                        .map((detail) => (
                          <tr key={detail.id} className="border-b hover:bg-gray-50">
                            <td className="px-4 py-2">{detail.componentName}</td>
                            <td className="px-4 py-2">
                              <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs">
                                Deduction
                              </span>
                            </td>
                            <td className="px-4 py-2 text-right font-medium">
                              {formatCurrency(detail.calculatedAmount)}
                            </td>
                          </tr>
                        ))}

                      <tr className="bg-gray-50 font-semibold">
                        <td colSpan={2} className="px-4 py-2">Total Deductions</td>
                        <td className="px-4 py-2 text-right">{formatCurrency(salaryDetails.totalDeductions)}</td>
                      </tr>

                      <tr className="bg-blue-50 font-bold text-blue-700">
                        <td colSpan={2} className="px-4 py-3">Net Salary</td>
                        <td className="px-4 py-3 text-right text-xl">
                          {formatCurrency(salaryDetails.netSalary)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50 sticky bottom-0">
              <button
                onClick={() => setDetailsDialogOpen(false)}
                className="px-4 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium transition"
              >
                Close
              </button>
              <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition">
                ⬇️ Download Payslip
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Dialog */}
      {paymentDialogOpen && selectedSalary && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full mx-4">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 rounded-t-lg">
              <h2 className="text-xl font-bold">Mark Salary as Paid</h2>
              <p className="text-sm opacity-90">
                {selectedSalary.employee?.firstName} {selectedSalary.employee?.lastName} -{' '}
                {months.find((m) => m.value === selectedSalary.salaryMonth)?.label} {selectedSalary.salaryYear}
              </p>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Payment Method *</label>
                <select
                  value={paymentForm.paymentMethod}
                  onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                  <option value="Cheque">Cheque</option>
                  <option value="UPI">UPI</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Payment Reference / Transaction ID
                </label>
                <input
                  type="text"
                  value={paymentForm.paymentReference}
                  onChange={(e) => setPaymentForm({ ...paymentForm, paymentReference: e.target.value })}
                  placeholder="e.g. TXN123456789"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => setPaymentDialogOpen(false)}
                className="px-4 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium transition"
              >
                Cancel
              </button>
              <button
                onClick={handlePaySalary}
                disabled={loading}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Mark as Paid'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalaryGenerationManagement;