import React, { useState } from 'react';
// import '../styles/CompanyManagement.css';

const BulkUploadModal = ({ companyId, onClose, onUploadComplete }) => {
    const [csvFile, setCsvFile] = useState(null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadResults, setUploadResults] = useState(null);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
                setCsvFile(file);
                setUploadResults(null);
            } else {
                window.alert('Please select a valid CSV file');
                e.target.value = '';
            }
        }
    };

    const handleBulkUpload = async () => {
        if (!csvFile) {
            window.alert('Please select a CSV file');
            return;
        }

        setIsUploading(true);
        setUploadProgress(0);
        setUploadResults(null);

        try {
            const reader = new FileReader();
            
            reader.onload = async (e) => {
                const csvData = e.target.result;
                
                // Simulate progress during upload
                const progressInterval = setInterval(() => {
                    setUploadProgress(prev => {
                        if (prev >= 90) {
                            clearInterval(progressInterval);
                            return 90;
                        }
                        return prev + 10;
                    });
                }, 300);

                try {
                    const token = localStorage.getItem('authToken');
                    const response = await fetch('/api/employees/bulk-upload', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({ csvData, companyId })
                    });

                    clearInterval(progressInterval);
                    
                    if (!response.ok) {
                        const err = await response.json();
                        throw new Error(err.message || 'Upload failed');
                    }

                    const result = await response.json();
                    setUploadProgress(100);
                    setUploadResults(result.results);
                    
                    // Notify parent component
                    if (onUploadComplete) {
                        onUploadComplete();
                    }
                    
                    setTimeout(() => {
                        setIsUploading(false);
                    }, 500);
                } catch (err) {
                    clearInterval(progressInterval);
                    setIsUploading(false);
                    setUploadProgress(0);
                    window.alert('Upload error: ' + err.message);
                }
            };

            reader.onerror = () => {
                setIsUploading(false);
                window.alert('Error reading file');
            };

            reader.readAsText(csvFile);
        } catch (err) {
            setIsUploading(false);
            setUploadProgress(0);
            window.alert('Error: ' + err.message);
        }
    };

    const handleDownloadTemplate = async () => {
        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch('/api/employees/download-template', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (!response.ok) {
                throw new Error('Failed to download template');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'employee_template.csv';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        } catch (err) {
            window.alert('Error downloading template: ' + err.message);
        }
    };

    const handleClose = () => {
        if (!isUploading) {
            onClose();
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content company-modal" style={{ maxWidth: '600px' }}>
                <div className="modal-header" style={{ 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    padding: '20px 30px',
                    borderRadius: '12px 12px 0 0'
                }}>
                    <h2>📤 Bulk Upload Employees</h2>
                </div>

                <div style={{ padding: '30px' }}>
                    {!uploadResults ? (
                        <>
                            <div style={{ marginBottom: '20px' }}>
                                <p style={{ marginBottom: '15px', color: '#666' }}>
                                    Upload a CSV file with employee data. Make sure your CSV follows the template format.
                                </p>
                                <button 
                                    onClick={handleDownloadTemplate}
                                    className="btn-download-template"
                                    style={{
                                        padding: '10px 20px',
                                        background: '#2196F3',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        fontSize: '14px',
                                        fontWeight: '600',
                                        marginBottom: '20px'
                                    }}
                                >
                                    📥 Download Template
                                </button>
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ 
                                    display: 'block', 
                                    marginBottom: '10px', 
                                    fontWeight: '500',
                                    color: '#333'
                                }}>
                                    Select CSV File *
                                </label>
                                <input 
                                    type="file" 
                                    accept=".csv"
                                    onChange={handleFileChange}
                                    disabled={isUploading}
                                    style={{
                                        padding: '10px',
                                        border: '2px dashed #ddd',
                                        borderRadius: '6px',
                                        width: '100%',
                                        cursor: 'pointer'
                                    }}
                                />
                                {csvFile && (
                                    <p style={{ 
                                        marginTop: '10px', 
                                        color: '#4CAF50',
                                        fontSize: '14px'
                                    }}>
                                        ✓ Selected: {csvFile.name}
                                    </p>
                                )}
                            </div>

                            {isUploading && (
                                <div style={{ marginBottom: '20px' }}>
                                    <div style={{ 
                                        display: 'flex', 
                                        justifyContent: 'space-between',
                                        marginBottom: '8px'
                                    }}>
                                        <span style={{ fontWeight: '500', color: '#333' }}>
                                            Uploading...
                                        </span>
                                        <span style={{ fontWeight: '600', color: '#667eea' }}>
                                            {uploadProgress}%
                                        </span>
                                    </div>
                                    <div className="progress-bar-container" style={{
                                        width: '100%',
                                        height: '24px',
                                        backgroundColor: '#f0f0f0',
                                        borderRadius: '12px',
                                        overflow: 'hidden'
                                    }}>
                                        <div 
                                            className="progress-bar"
                                            style={{
                                                width: `${uploadProgress}%`,
                                                height: '100%',
                                                background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                                                transition: 'width 0.3s ease',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: 'white',
                                                fontSize: '12px',
                                                fontWeight: '600'
                                            }}
                                        >
                                            {uploadProgress > 10 && `${uploadProgress}%`}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div style={{ marginBottom: '20px' }}>
                            <h3 style={{ 
                                marginBottom: '15px',
                                color: '#333',
                                fontSize: '18px'
                            }}>
                                Upload Results
                            </h3>
                            <div style={{ 
                                padding: '20px',
                                background: '#f8f9fa',
                                borderRadius: '8px',
                                marginBottom: '15px'
                            }}>
                                <div style={{ 
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(3, 1fr)',
                                    gap: '15px',
                                    marginBottom: '15px'
                                }}>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ 
                                            fontSize: '32px',
                                            fontWeight: 'bold',
                                            color: '#333'
                                        }}>
                                            {uploadResults.total}
                                        </div>
                                        <div style={{ color: '#666', fontSize: '14px' }}>Total</div>
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ 
                                            fontSize: '32px',
                                            fontWeight: 'bold',
                                            color: '#4CAF50'
                                        }}>
                                            {uploadResults.success}
                                        </div>
                                        <div style={{ color: '#666', fontSize: '14px' }}>Success</div>
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ 
                                            fontSize: '32px',
                                            fontWeight: 'bold',
                                            color: '#f44336'
                                        }}>
                                            {uploadResults.failed}
                                        </div>
                                        <div style={{ color: '#666', fontSize: '14px' }}>Failed</div>
                                    </div>
                                </div>

                                {uploadResults.errors && uploadResults.errors.length > 0 && (
                                    <div style={{ 
                                        maxHeight: '200px',
                                        overflowY: 'auto',
                                        background: 'white',
                                        padding: '15px',
                                        borderRadius: '6px',
                                        border: '1px solid #ffebee'
                                    }}>
                                        <h4 style={{ 
                                            marginBottom: '10px',
                                            color: '#f44336',
                                            fontSize: '14px'
                                        }}>
                                            Error Details:
                                        </h4>
                                        {uploadResults.errors.map((err, idx) => (
                                            <div key={idx} style={{ 
                                                marginBottom: '8px',
                                                fontSize: '13px',
                                                color: '#666'
                                            }}>
                                                <strong>Row {err.row}</strong> ({err.employeeCode}): {err.error}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div className="form-actions">
                    <button 
                        type="button" 
                        onClick={handleClose} 
                        className="btn-cancel"
                        disabled={isUploading}
                    >
                        {uploadResults ? 'Close' : 'Cancel'}
                    </button>
                    {!uploadResults && (
                        <button 
                            type="button"
                            onClick={handleBulkUpload} 
                            className="btn-save"
                            disabled={!csvFile || isUploading}
                        >
                            {isUploading ? 'Uploading...' : 'Upload'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BulkUploadModal;