import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { Calendar, Search, Pencil, Trash, Save, Users, ChevronDown, X } from "lucide-react";
import Swal from 'sweetalert2';

const AttendanceMaster = () => {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [attendances, setAttendances] = useState([]);
  const [selectedDepts, setSelectedDepts] = useState([]);
  const [selectedAtts, setSelectedAtts] = useState([]);
  const [allocatedStatuses, setAllocatedStatuses] = useState({});
  const [showDeptDropdown, setShowDeptDropdown] = useState(false);
  const [bulkStatus, setBulkStatus] = useState("");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState(new Date().toISOString().split('T')[0]);
  const [toDate, setToDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const dropdownRef = useRef(null);

  const statuses = ['Present', 'Absent', 'Half-Day', 'Leave', 'Holiday', 'Permission'];

  // Fetch departments
  useEffect(() => {
    axios.get("http://localhost:5000/api/departments").then(res => {
      setDepartments(res.data || []);
    });
  }, []);

  // Fetch employees based on selected departments
  useEffect(() => {
    if (selectedDepts.length > 0) {
      const payload = { departments: selectedDepts, active: true };
      axios.post("http://localhost:5000/api/employees/byDepartments", payload)
        .then(res => {
          setEmployees(res.data);
        });
    } else {
      setEmployees([]);
    }
    setSelectedAtts([]);
    setAllocatedStatuses({});
  }, [selectedDepts]);

  // Fetch attendance statuses for the date range
  const fetchAttendances = async () => {
    if (selectedDepts.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('http://localhost:5000/api/attendance', { 
        params: { 
          fromDate: fromDate, 
          toDate: toDate,
          departments: selectedDepts.join(',')
        } 
      });
      setAttendances(response.data.map(att => ({
        ...att,
        employeeName: att.employee ? att.employee.employeeName : ''
      })));
    } catch (error) {
      console.error('Error fetching attendances:', error);
      if (error.response && error.response.status === 404) {
        setError('Attendance endpoint not found. Please check if the backend server is correctly configured.');
      } else {
        setError('Failed to fetch attendance data for the date range. Please ensure the backend server is running on port 5000.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendances();
  }, [fromDate, toDate, selectedDepts]);

  const toggleDept = (deptId) => {
    setSelectedDepts(prev =>
      prev.includes(deptId) ? prev.filter(id => id !== deptId) : [...prev, deptId]
    );
  };

  const toggleAtt = (attId) => {
    if (selectedAtts.includes(attId)) {
      setSelectedAtts(prev => prev.filter(id => id !== attId));
      setAllocatedStatuses(prev => {
        const copy = { ...prev };
        delete copy[attId];
        return copy;
      });
    } else {
      setSelectedAtts(prev => [...prev, attId]);
      const att = attendances.find(a => a.attendanceId === attId);
      setAllocatedStatuses(prev => ({ ...prev, [attId]: att ? att.attendanceStatus || "" : "" }));
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDeptDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Apply bulk status to all selected attendances
  const applyBulkStatuses = () => {
    if (!bulkStatus) return;
    const updated = {};
    selectedAtts.forEach(attId => {
      updated[attId] = bulkStatus;
    });
    setAllocatedStatuses(prev => ({ ...prev, ...updated }));
  };

  // Individual save for a single attendance
  const handleIndividualSave = async (attId) => {
    const status = allocatedStatuses[attId];
    if (!status) {
      Swal.fire({
        icon: "warning",
        title: "No status assigned for this record",
      });
      return;
    }
    try {
      await axios.put(`http://localhost:5000/api/attendance/${attId}`, { attendanceStatus: status });
      setAttendances(prev => prev.map(a => a.attendanceId === attId ? { ...a, attendanceStatus: status } : a));
      Swal.fire({
        icon: "success",
        title: "Attendance updated successfully!",
      });
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Error updating attendance",
      });
    }
  };

  // Save allocations (bulk/global)
  const handleSave = async () => {
    if (selectedAtts.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "Please select records",
      });
      return;
    }
    const items = selectedAtts
      .map(attId => {
        const status = allocatedStatuses[attId] || attendances.find(a => a.attendanceId === attId)?.attendanceStatus || "";
        return status ? { attId, status } : null;
      })
      .filter(Boolean);

    if (items.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "No valid updates to save (statuses must be assigned)",
      });
      return;
    }

    try {
      for (const item of items) {
        await axios.put(`http://localhost:5000/api/attendance/${item.attId}`, { attendanceStatus: item.status });
      }
      setAttendances(prev => {
        const updated = [...prev];
        items.forEach(item => {
          const idx = updated.findIndex(a => a.attendanceId === item.attId);
          if (idx !== -1) updated[idx] = { ...updated[idx], attendanceStatus: item.status };
        });
        return updated;
      });
      Swal.fire({
        icon: "success",
        title: "Attendance updates saved successfully!",
      });
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Error saving attendance updates",
      });
    }
  };

  const filteredAttendances = attendances.filter(att =>
    att.employeeName?.toLowerCase().includes(search.trim().toLowerCase()) ||
    att.employeeNumber?.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-100 p-3 rounded-lg">
              <Calendar className="text-indigo-600" size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-800">Attendance Master</h1>
              <p className="text-slate-500 text-sm mt-1">Date Range: {fromDate} to {toDate}</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {loading && (
          <div className="text-center text-slate-600 mb-4">Loading attendance data for the date range...</div>
        )}

        {/* Main Content */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          {/* Departments Selection */}
          <div className="mb-6">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-3">
              <Users size={18} />
              Select Departments
            </label>
            <div className="relative" ref={dropdownRef}>
              <button
                className="w-full bg-white border-2 border-slate-200 rounded-lg p-3 cursor-pointer flex justify-between items-center hover:border-indigo-400 transition-colors"
                onClick={() => setShowDeptDropdown(prev => !prev)}
              >
                <span className="text-slate-700 font-medium">
                  {selectedDepts.length > 0 
                    ? `${selectedDepts.length} department${selectedDepts.length > 1 ? 's' : ''} selected` 
                    : "Choose departments to view employees"}
                </span>
                <ChevronDown className={`text-slate-400 transition-transform ${showDeptDropdown ? 'rotate-180' : ''}`} size={20} />
              </button>

              {showDeptDropdown && (
                <div className="absolute bg-white border-2 border-slate-200 rounded-lg mt-2 w-full max-h-64 overflow-y-auto z-20 shadow-xl">
                  <div className="sticky top-0 bg-slate-50 p-3 border-b-2 border-slate-200">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
                        checked={selectedDepts.length === departments.length && departments.length > 0}
                        onChange={() =>
                          setSelectedDepts(
                            selectedDepts.length === departments.length
                              ? []
                              : departments.map(d => d.departmentId)
                          )
                        }
                      />
                      <span className="font-semibold text-slate-700">Select All Departments</span>
                    </label>
                  </div>
                  {departments.map(dept => (
                    <div key={dept.departmentId} className="p-3 hover:bg-slate-50 transition-colors">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
                          checked={selectedDepts.includes(dept.departmentId)}
                          onChange={() => toggleDept(dept.departmentId)}
                        />
                        <span className="text-slate-700">{dept.departmentName}</span>
                      </label>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {selectedDepts.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {selectedDepts.map(deptId => {
                  const dept = departments.find(d => d.departmentId === deptId);
                  return (
                    <span key={deptId} className="inline-flex items-center gap-1 bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium">
                      {dept?.departmentName}
                      <button onClick={() => toggleDept(deptId)} className="hover:bg-indigo-200 rounded-full p-0.5">
                        <X size={14} />
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Date Range, Search and Bulk Actions */}
          <div className="mb-6">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="flex-1 max-w-lg flex gap-4 items-center">
                <div className="relative flex-1">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-none transition-colors"
                  />
                </div>
                <span className="text-slate-500 whitespace-nowrap">to</span>
                <div className="relative flex-1">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-none transition-colors"
                  />
                </div>
              </div>
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="text"
                  placeholder="Search by name or employee number..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border-2 border-slate-200 rounded-lg focus:border-indigo-400 focus:outline-none transition-colors"
                />
              </div>
              
              {selectedAtts.length > 0 && (
                <div className="flex gap-3 items-center bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">Bulk Update Status:</span>
                  <select
                    value={bulkStatus}
                    onChange={(e) => setBulkStatus(e.target.value)}
                    className="border-2 border-slate-200 rounded-lg px-3 py-2 focus:border-indigo-400 focus:outline-none bg-white"
                  >
                    <option value="">Select Status</option>
                    {statuses.map(status => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={applyBulkStatuses}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap"
                  >
                    Apply to All
                  </button>
                </div>
              )}
            </div>

            {selectedAtts.length > 0 && (
              <div className="mt-3 text-sm text-slate-600 bg-indigo-50 px-4 py-2 rounded-lg border border-indigo-100">
                <span className="font-semibold">{selectedAtts.length}</span> attendance record{selectedAtts.length > 1 ? 's' : ''} selected
              </div>
            )}
          </div>

          {/* Attendances Table */}
          <div className="border-2 border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <div className="max-h-96 overflow-y-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 sticky top-0 z-10">
                    <tr>
                      <th className="p-4 text-left border-b-2 border-slate-200">
                        <input
                          type="checkbox"
                          className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
                          checked={selectedAtts.length === filteredAttendances.length && filteredAttendances.length > 0}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedAtts(filteredAttendances.map(att => att.attendanceId));
                              const allStatuses = {};
                              filteredAttendances.forEach(att => {
                                allStatuses[att.attendanceId] = att.attendanceStatus || "";
                              });
                              setAllocatedStatuses(allStatuses);
                            } else {
                              setSelectedAtts([]);
                              setAllocatedStatuses({});
                            }
                          }}
                        />
                      </th>
                      <th className="p-4 text-left text-sm font-semibold text-slate-700 border-b-2 border-slate-200">Employee Name</th>
                      <th className="p-4 text-left text-sm font-semibold text-slate-700 border-b-2 border-slate-200">Employee Number</th>
                      <th className="p-4 text-left text-sm font-semibold text-slate-700 border-b-2 border-slate-200">Date</th>
                      <th className="p-4 text-left text-sm font-semibold text-slate-700 border-b-2 border-slate-200">Attendance Status</th>
                      <th className="p-4 text-left text-sm font-semibold text-slate-700 border-b-2 border-slate-200">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-100">
                    {[...filteredAttendances].sort((a, b) => {
                      const aSel = selectedAtts.includes(a.attendanceId) ? 1 : 0;
                      const bSel = selectedAtts.includes(b.attendanceId) ? 1 : 0;
                      return bSel - aSel;
                    }).map(att => {
                      const isSelected = selectedAtts.includes(att.attendanceId);
                      const currentStatus = allocatedStatuses[att.attendanceId] || att.attendanceStatus || "";
                      return (
                        <tr key={`${att.employeeNumber}-${att.attendanceDate}`} className={`hover:bg-slate-50 transition-colors ${isSelected ? 'bg-indigo-50' : ''}`}>
                          <td className="p-4">
                            <input
                              type="checkbox"
                              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
                              checked={isSelected}
                              onChange={() => toggleAtt(att.attendanceId)}
                            />
                          </td>
                          <td className="p-4 text-slate-700 font-medium">{att.employeeName || ''}</td>
                          <td className="p-4 text-slate-600">{att.employeeNumber}</td>
                          <td className="p-4 text-slate-600">{att.attendanceDate}</td>
                          <td className="p-4">
                            <select
                              value={currentStatus}
                              onChange={(e) =>
                                setAllocatedStatuses((prev) => ({
                                  ...prev,
                                  [att.attendanceId]: e.target.value,
                                }))
                              }
                              disabled={!isSelected}
                              className="w-full border-2 border-slate-200 rounded-lg px-3 py-2 focus:border-indigo-400 focus:outline-none disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors"
                            >
                              <option value="">Not Set</option>
                              {statuses.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                            {!isSelected && currentStatus && (
                              <span className="text-xs text-slate-500 block mt-1">
                                Current: {currentStatus}
                              </span>
                            )}
                          </td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              <button
                                className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                onClick={() => {
                                  if (!isSelected) toggleAtt(att.attendanceId);
                                }}
                                disabled={isSelected}
                                title="Edit"
                              >
                                <Pencil size={16} />
                              </button>
                              <button
                                className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-colors"
                                onClick={() => {
                                  setAllocatedStatuses(prev => {
                                    const copy = { ...prev };
                                    delete copy[att.attendanceId];
                                    return copy;
                                  });
                                  setSelectedAtts(prev => prev.filter(id => id !== att.attendanceId));
                                }}
                                title="Remove"
                              >
                                <Trash size={16} />
                              </button>
                              {isSelected && currentStatus && (
                                <button
                                  className="bg-emerald-500 hover:bg-emerald-600 text-white p-2 rounded-lg transition-colors"
                                  onClick={() => handleIndividualSave(att.attendanceId)}
                                  title="Save Individual"
                                >
                                  <Save size={16} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredAttendances.length === 0 && (
                      <tr>
                        <td colSpan="6" className="text-center p-8 text-slate-500">
                          <div className="flex flex-col items-center gap-2">
                            <Users size={48} className="text-slate-300" />
                            <p className="font-medium">
                              {search ? "No attendance records found matching your search." : selectedDepts.length > 0 ? "No attendance records found for the selected departments in this date range." : "No attendance records found. Please select departments first."}
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Save Button */}
          {selectedAtts.length > 0 && (
            <div className="mt-6 flex justify-between items-center">
              <div className="text-sm text-slate-600">
                Ready to save attendance updates for {selectedAtts.length} record{selectedAtts.length > 1 ? 's' : ''}
              </div>
              <button
                onClick={handleSave}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-semibold shadow-sm hover:shadow transition-all flex items-center gap-2"
              >
                <Save size={20} />
                Save All Attendance Updates
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttendanceMaster;