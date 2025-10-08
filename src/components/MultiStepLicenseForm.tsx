import React, { useState, useEffect } from 'react';
import { X, ChevronRight, ChevronLeft } from 'lucide-react';
import { getApiBaseUrl } from '../utils/api';

interface Client {
  id: string;
  name: string;
}

interface Vendor {
  id: string;
  name: string;
  email?: string;
  phone?: string;
}

interface MultiStepLicenseFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

function MultiStepLicenseForm({ isOpen, onClose, onSuccess }: MultiStepLicenseFormProps) {
  const [step, setStep] = useState(1);
  const [clients, setClients] = useState<Client[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);

  // Step 1: Client & Vendor Selection
  const [selectedClientId, setSelectedClientId] = useState('');
  const [selectedVendorId, setSelectedVendorId] = useState('');

  // Step 2: Product/License Information
  const [toolName, setToolName] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [version, setVersion] = useState('');
  const [licenseType, setLicenseType] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [costPerUser, setCostPerUser] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]);
  const [expirationDate, setExpirationDate] = useState('');
  const [licenseKey, setLicenseKey] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculateTotalCost = () => {
    const cost = parseFloat(costPerUser) || 0;
    const qty = parseInt(quantity) || 0;
    return cost * qty;
  };

  const resetForm = () => {
    setStep(1);
    setSelectedClientId('');
    setSelectedVendorId('');
    setToolName('');
    setMake('');
    setModel('');
    setVersion('');
    setLicenseType('');
    setCostPerUser('');
    setQuantity('1');
    setPurchaseDate(new Date().toISOString().split('T')[0]);
    setExpirationDate('');
    setLicenseKey('');
    setError(null);
  };

  useEffect(() => {
    if (isOpen) {
      fetchClients();
      fetchVendors();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  const fetchClients = async () => {
    try {
      const response = await fetch(`${getApiBaseUrl()}/clients`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch clients');
      }

      setClients(result.data || []);
    } catch (err) {
      console.error('Error fetching clients:', err);
    }
  };

  const fetchVendors = async () => {
    try {
      const response = await fetch(`${getApiBaseUrl()}/vendors`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch vendors');
      }

      setVendors(result.data || []);
    } catch (err) {
      console.error('Error fetching vendors:', err);
    }
  };

  const handleNextStep = () => {
    if (step === 1) {
      // Validate Step 1: Client & Vendor Selection
      if (!selectedVendorId) {
        setError('Please select a vendor');
        return;
      }
      setError(null);
      setStep(2);
    }
  };

  const handlePrevStep = () => {
    if (step === 2) {
      setStep(1);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Validate Step 2
      if (!toolName) {
        setError('Tool Name is required');
        setLoading(false);
        return;
      }
      if (!version) {
        setError('Version is required');
        setLoading(false);
        return;
      }
      if (!licenseType) {
        setError('License Type is required');
        setLoading(false);
        return;
      }
      if (!costPerUser || parseFloat(costPerUser) <= 0) {
        setError('Cost per License is required and must be greater than 0');
        setLoading(false);
        return;
      }
      if (!quantity || parseInt(quantity) <= 0) {
        setError('Number of Licenses is required and must be greater than 0');
        setLoading(false);
        return;
      }
      if (!purchaseDate) {
        setError('Purchase Date is required');
        setLoading(false);
        return;
      }
      if (!expirationDate) {
        setError('Expiration Date is required');
        setLoading(false);
        return;
      }

      const totalCost = calculateTotalCost();

      const licenseData = {
        client_id: selectedClientId || null,
        vendor_id: selectedVendorId || null,
        tool_name: toolName,
        make: make || null,
        model: model || null,
        version: version,
        license_type: licenseType,
        cost_per_user: parseFloat(costPerUser),
        quantity: parseInt(quantity),
        total_cost: totalCost,
        total_cost_inr: totalCost,
        purchase_date: purchaseDate,
        expiration_date: expirationDate,
        license_key: licenseKey || null,
        currency_code: 'INR',
        original_amount: totalCost
      };

      const response = await fetch(`${getApiBaseUrl()}/licenses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(licenseData),
      });
      
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to create license purchase');
      }

      onSuccess();
      onClose();
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create license purchase');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-dark-800 rounded-lg p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              {step === 1 ? 'Step 1: Client & Vendor Selection' : 'Step 2: Product Details'}
            </h2>
            <div className="flex items-center space-x-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step === 1 ? 'bg-blue-600 text-white' : 'bg-green-600 text-white'
              }`}>
                1
              </div>
              <ChevronRight className="h-4 w-4 text-gray-400" />
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step === 2 ? 'bg-blue-600 text-white' : 'bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-300'
              }`}>
                2
              </div>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300" aria-label="Close modal">
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 p-3 rounded-md mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {step === 1 ? (
            <>
              {/* Step 1: Client & Vendor Selection */}
              <div>
                <label htmlFor="clientId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Select Client (Optional)
                </label>
                <select
                  id="clientId"
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="block w-full rounded-lg border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 px-3 py-2 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-400/20"
                >
                  <option value="">-- Select a client --</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="vendorId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Select Vendor *
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                  Choose the vendor for this license
                </p>
                <select
                  id="vendorId"
                  value={selectedVendorId}
                  onChange={(e) => setSelectedVendorId(e.target.value)}
                  className="block w-full rounded-lg border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 px-3 py-2 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-400/20"
                  required
                >
                  <option value="">-- Select a vendor --</option>
                  {vendors.map((vendor) => (
                    <option key={vendor.id} value={vendor.id}>
                      {vendor.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="flex items-center space-x-2 bg-blue-600 dark:bg-blue-500 text-white py-2 px-6 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Step 2: Product Details */}
              <div>
                <label htmlFor="toolName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Tool Name *
                </label>
                <input
                  id="toolName"
                  type="text"
                  value={toolName}
                  onChange={(e) => setToolName(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 px-3 py-2 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-400/20"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="make" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Make
                  </label>
                  <input
                    id="make"
                    type="text"
                    value={make}
                    onChange={(e) => setMake(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 px-3 py-2 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-400/20"
                  />
                </div>

                <div>
                  <label htmlFor="model" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Model
                  </label>
                  <input
                    id="model"
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 px-3 py-2 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-400/20"
                  />
                </div>

                <div>
                  <label htmlFor="version" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Version *
                  </label>
                  <input
                    id="version"
                    type="text"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 px-3 py-2 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-400/20"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="licenseType" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  License Type *
                </label>
                <select
                  id="licenseType"
                  value={licenseType}
                  onChange={(e) => setLicenseType(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 px-3 py-2 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-400/20"
                  required
                >
                  <option value="">-- Select license type --</option>
                  <option value="Trial">Trial</option>
                  <option value="Subscription">Subscription</option>
                  <option value="Perpetual">Perpetual</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Number of Licenses *
                  </label>
                  <input
                    id="quantity"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 px-3 py-2 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-400/20"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="costPerUser" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Cost per License/User (INR ₹) *
                  </label>
                  <div className="relative mt-1">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 text-sm pointer-events-none">
                      ₹
                    </span>
                    <input
                      id="costPerUser"
                      type="number"
                      step="0.01"
                      min="0"
                      value={costPerUser}
                      onChange={(e) => setCostPerUser(e.target.value)}
                      className="pl-8 block w-full rounded-lg border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 px-3 py-2 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-400/20"
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-dark-700 p-3 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Total Purchase Cost:</span>
                  <span className="text-lg font-bold text-gray-900 dark:text-gray-100">₹{calculateTotalCost().toFixed(2)}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="purchaseDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Purchase Date *
                  </label>
                  <input
                    id="purchaseDate"
                    type="date"
                    value={purchaseDate}
                    onChange={(e) => {
                      setPurchaseDate(e.target.value);
                      const newPurchaseDate = new Date(e.target.value);
                      const currentExpiration = new Date(expirationDate);
                      if (currentExpiration < newPurchaseDate) {
                        setExpirationDate('');
                      }
                    }}
                    max={new Date().toISOString().split('T')[0]}
                    className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 px-3 py-2 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-400/20"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="expirationDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Expiration Date *
                  </label>
                  <input
                    id="expirationDate"
                    type="date"
                    value={expirationDate}
                    onChange={(e) => setExpirationDate(e.target.value)}
                    min={purchaseDate}
                    className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 px-3 py-2 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-400/20"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="licenseKey" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  License Key
                </label>
                <textarea
                  id="licenseKey"
                  value={licenseKey}
                  onChange={(e) => setLicenseKey(e.target.value)}
                  rows={3}
                  className="mt-1 block w-full rounded-lg border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 px-3 py-2 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-400/20"
                  placeholder="Enter license key or paste certificate here"
                />
              </div>

              <div className="flex justify-between pt-4">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="flex items-center space-x-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 py-2 px-6 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-blue-600 dark:bg-blue-500 text-white py-2 px-6 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-50 transition-colors"
                >
                  {loading ? 'Creating...' : 'Add License'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}

export default MultiStepLicenseForm;
