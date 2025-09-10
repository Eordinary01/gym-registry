// app/dashboard/members/[id]/edit/page.js
'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { memberAPI } from '@/lib/memberAPI';
import toast from 'react-hot-toast';
import { ArrowLeft, Save, Calendar, DollarSign, Clock } from 'lucide-react';
import Link from 'next/link';

export default function EditMemberPlanPage() {
  const [loading, setLoading] = useState(false);
  const [member, setMember] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const router = useRouter();
  const params = useParams();
  const memberId = params.id;

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    setValue,
    watch
  } = useForm();

  const planType = watch('type');
  const planStartDate = watch('startDate');

  // Calculate expiration date based on plan type and start date
  const calculateExpirationDate = (startDate, type) => {
    if (!startDate || !type) return '';
    
    const start = new Date(startDate);
    let expirationDate = new Date(start);
    
    switch (type) {
      case 'monthly':
        expirationDate.setMonth(start.getMonth() + 1);
        break;
      case 'quarterly':
        expirationDate.setMonth(start.getMonth() + 3);
        break;
      case 'annual':
        expirationDate.setFullYear(start.getFullYear() + 1);
        break;
      default:
        return '';
    }
    
    return expirationDate.toISOString().split('T')[0];
  };

  const getExpirationPreview = () => {
    if (!planStartDate || !planType) return 'Select plan type and start date';
    
    const expirationDate = calculateExpirationDate(planStartDate, planType);
    return new Date(expirationDate).toLocaleDateString();
  };

  // Fetch member data
  useEffect(() => {
    const fetchMember = async () => {
      try {
        const response = await memberAPI.getMember(memberId);
        if (response.success) {
          setMember(response.data.member);
          
          // Set form values
          setValue('type', response.data.member.plan.type);
          setValue('startDate', new Date(response.data.member.plan.startDate).toISOString().split('T')[0]);
          setValue('amount', response.data.member.plan.amount);
        }
      } catch (error) {
        toast.error('Failed to fetch member details');
        console.error('Error fetching member:', error);
      } finally {
        setInitialLoading(false);
      }
    };

    if (memberId) {
      fetchMember();
    }
  }, [memberId, setValue]);

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      
      const planData = {
        type: data.type,
        startDate: new Date(data.startDate).toISOString(),
        amount: parseFloat(data.amount)
      };

      const response = await memberAPI.updateMemberPlan(memberId, planData);
      
      if (response.success) {
        toast.success('Member plan updated successfully!');
        router.push(`/dashboard/members/${memberId}`);
      } else {
        setError('root', { 
          type: 'manual', 
          message: response.message 
        });
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update member plan';
      toast.error(message);
      setError('root', { 
        type: 'manual', 
        message 
      });
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!member) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-600">Member not found</div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl text-gray-950 mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-4 mb-4">
          <Link
            href={`/dashboard/member`}
            className="text-gray-500 hover:text-gray-700"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Update Member Plan</h1>
            <p className="text-gray-600">Editing plan for {member.name}</p>
          </div>
        </div>
      </div>

      {/* Current Plan Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
        <h2 className="text-lg font-medium text-blue-900 mb-4">Current Plan</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-medium text-gray-700">Plan Type:</span>
            <span className="ml-2 capitalize">{member.plan.type}</span>
          </div>
          <div>
            <span className="font-medium text-gray-700">Start Date:</span>
            <span className="ml-2">{new Date(member.plan.startDate).toLocaleDateString()}</span>
          </div>
          <div>
            <span className="font-medium text-gray-700">Expiration Date:</span>
            <span className="ml-2">{new Date(member.plan.expirationDate).toLocaleDateString()}</span>
          </div>
          <div>
            <span className="font-medium text-gray-700">Amount:</span>
            <span className="ml-2">₹{member.plan.amount.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Update Plan Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Update Plan Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="type" className="form-label">
                Plan Type *
              </label>
              <select
                id="type"
                className={`form-input ${errors.type ? 'border-red-500' : ''}`}
                {...register('type', {
                  required: 'Plan type is required'
                })}
              >
                <option value="">Select plan type</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly (3 months)</option>
                <option value="annual">Annual (12 months)</option>
              </select>
              {errors.type && (
                <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="startDate" className="form-label">
                Plan Start Date *
              </label>
              <input
                id="startDate"
                type="date"
                className={`form-input ${errors.startDate ? 'border-red-500' : ''}`}
                {...register('startDate', {
                  required: 'Plan start date is required'
                })}
              />
              {errors.startDate && (
                <p className="mt-1 text-sm text-red-600">{errors.startDate.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="amount" className="form-label">
                Amount (₹) *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <DollarSign className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  className={`form-input pl-10 ${errors.amount ? 'border-red-500' : ''}`}
                  placeholder="Enter amount"
                  {...register('amount', {
                    required: 'Plan amount is required',
                    min: {
                      value: 0,
                      message: 'Amount cannot be negative'
                    }
                  })}
                />
              </div>
              {errors.amount && (
                <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>
              )}
            </div>

            {/* Expiration Date Preview */}
            <div className="md:col-span-2">
              <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-gray-500 mr-2" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      New Expiration Date: {getExpirationPreview()}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Calculated automatically based on plan type and start date
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-4 pt-6">
          <Link
            href={`/dashboard/members/${memberId}`}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Updating...
              </span>
            ) : (
              <span className="flex items-center">
                <Save className="h-4 w-4 mr-2" />
                Update Plan
              </span>
            )}
          </button>
        </div>

        {/* Error message */}
        {errors.root && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-red-700 text-sm">{errors.root.message}</p>
          </div>
        )}
      </form>
    </div>
  );
}