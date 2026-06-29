import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { farmerAPI } from '../services/api';

export default function ProductionForm({ onClose, onSuccess }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    crop_name: '',
    planting_date: '',
    expected_harvest_date: '',
    quantity_harvested: '',
    quantity_unit: 'kg',
    yield_per_hectare: '',
    total_cost: '',
    revenue: '',
    notes: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.crop_name || !formData.planting_date || !formData.expected_harvest_date) {
      setError('Crop name and dates are required');
      return;
    }

    if (new Date(formData.planting_date) >= new Date(formData.expected_harvest_date)) {
      setError('Expected harvest date must be after planting date');
      return;
    }

    try {
      setLoading(true);
      
      // Prepare data for backend
      const productionData = {
        farmer_id: user?.id,
        crop_name: formData.crop_name,
        planting_date: formData.planting_date,
        expected_harvest_date: formData.expected_harvest_date,
        quantity_harvested: formData.quantity_harvested ? parseFloat(formData.quantity_harvested) : null,
        quantity_unit: formData.quantity_unit,
        yield_per_hectare: formData.yield_per_hectare ? parseFloat(formData.yield_per_hectare) : null,
        total_cost: formData.total_cost ? parseFloat(formData.total_cost) : null,
        revenue: formData.revenue ? parseFloat(formData.revenue) : null,
        notes: formData.notes,
      };

      // Call backend API
      const response = await farmerAPI.createProduction(productionData);
      
      if (response.success) {
        onSuccess?.();
        if (onClose) onClose();
      } else {
        setError(response.error || 'Failed to save production record');
      }
    } catch (err) {
      console.error('Production form error:', err);
      setError('Failed to save production record. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Add Production Record</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm font-medium flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          {/* Crop Section */}
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <h3 className="font-semibold text-slate-900 mb-4">Crop Information</h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="crop_name" className="block text-sm font-semibold text-slate-700 mb-2">
                  Crop Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="crop_name"
                  name="crop_name"
                  type="text"
                  value={formData.crop_name}
                  onChange={handleChange}
                  placeholder="e.g., Maize, Tomato, Beans"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="planting_date" className="block text-sm font-semibold text-slate-700 mb-2">
                    Planting Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="planting_date"
                    name="planting_date"
                    type="date"
                    value={formData.planting_date}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="expected_harvest_date" className="block text-sm font-semibold text-slate-700 mb-2">
                    Expected Harvest Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="expected_harvest_date"
                    name="expected_harvest_date"
                    type="date"
                    value={formData.expected_harvest_date}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Harvest Section */}
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <h3 className="font-semibold text-slate-900 mb-4">Harvest Details (Optional)</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label htmlFor="quantity_harvested" className="block text-sm font-semibold text-slate-700 mb-2">
                    Quantity Harvested
                  </label>
                  <input
                    id="quantity_harvested"
                    name="quantity_harvested"
                    type="number"
                    step="0.01"
                    value={formData.quantity_harvested}
                    onChange={handleChange}
                    placeholder="Enter quantity"
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="quantity_unit" className="block text-sm font-semibold text-slate-700 mb-2">
                    Unit
                  </label>
                  <select
                    id="quantity_unit"
                    name="quantity_unit"
                    value={formData.quantity_unit}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  >
                    <option value="kg">kg</option>
                    <option value="tons">tons</option>
                    <option value="bags">bags</option>
                    <option value="liters">liters</option>
                    <option value="units">units</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="yield_per_hectare" className="block text-sm font-semibold text-slate-700 mb-2">
                  Yield per Hectare (kg/ha)
                </label>
                <input
                  id="yield_per_hectare"
                  name="yield_per_hectare"
                  type="number"
                  step="0.01"
                  value={formData.yield_per_hectare}
                  onChange={handleChange}
                  placeholder="Enter yield"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                />
              </div>
            </div>
          </div>

          {/* Financial Section */}
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <h3 className="font-semibold text-slate-900 mb-4">Financial Information (Optional)</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="total_cost" className="block text-sm font-semibold text-slate-700 mb-2">
                  Total Cost (KES)
                </label>
                <input
                  id="total_cost"
                  name="total_cost"
                  type="number"
                  step="0.01"
                  value={formData.total_cost}
                  onChange={handleChange}
                  placeholder="Enter total cost"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label htmlFor="revenue" className="block text-sm font-semibold text-slate-700 mb-2">
                  Expected Revenue (KES)
                </label>
                <input
                  id="revenue"
                  name="revenue"
                  type="number"
                  step="0.01"
                  value={formData.revenue}
                  onChange={handleChange}
                  placeholder="Enter expected revenue"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="notes" className="block text-sm font-semibold text-slate-700 mb-2">
              Notes
            </label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Add any additional notes about this production..."
              rows="3"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none resize-none"
            />
          </div>

          {/* Footer */}
          <div className="bg-slate-50 border-t border-gray-200 px-6 py-4 -mx-6 -mb-6 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-6 py-2 border border-slate-300 rounded-lg font-semibold text-slate-700 hover:bg-slate-50 transition disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-lg font-semibold hover:from-emerald-700 hover:to-emerald-800 transition disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Production Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
