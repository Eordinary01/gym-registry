// app/dashboard/member/add/page.js
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { memberAPI } from '@/lib/memberAPI';
import toast from 'react-hot-toast';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';

export default function AddMemberPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    watch
  } = useForm({
    defaultValues: {
      plan: {
        type: 'monthly',
        startDate: new Date().toISOString().split('T')[0]
      },
      startDate: new Date().toISOString().split('T')[0],
      physicalStats: {
        height: '',
        weight: ''
      }
    }
  });

  const planType = watch('plan.type');
  const planStartDate = watch('plan.startDate');

  const calculateExpirationDate = (startDate, type) => {
    if (!startDate) return new Date();
    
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
        expirationDate.setMonth(start.getMonth() + 1);
    }
    
    return expirationDate;
  };

  const getExpirationPreview = () => {
    if (!planStartDate) return '';
    
    const expirationDate = calculateExpirationDate(planStartDate, planType);
    return expirationDate.toLocaleDateString();
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      
      // Format dates and numbers (REMOVE expirationDate completely)
      const formattedData = {
        ...data,
        dateOfBirth: new Date(data.dateOfBirth).toISOString(),
        startDate: new Date(data.startDate).toISOString(),
        plan: {
          type: data.plan.type,
          startDate: new Date(data.plan.startDate).toISOString(),
          amount: parseFloat(data.plan.amount)
          // REMOVED: expirationDate is now handled by backend only
        },
        physicalStats: {
          height: parseFloat(data.physicalStats.height),
          weight: parseFloat(data.physicalStats.weight)
        }
      };

      const response = await memberAPI.createMember(formattedData);
      
      if (response.success) {
        toast.success('Member added successfully!');
        router.push('/dashboard/member');
      } else {
        setError('root', { 
          type: 'manual', 
          message: response.message 
        });
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add member';
      toast.error(message);
      setError('root', { 
        type: 'manual', 
        message 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl text-gray-950 mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-4 mb-4">
          <Link
            href="/dashboard/member"
            className="text-gray-500 hover:text-gray-700"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Add New Member</h1>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Personal Information */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Personal Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="name" className="form-label">
                Full Name *
              </label>
              <input
                id="name"
                type="text"
                className={`form-input ${errors.name ? 'border-red-500' : ''}`}
                placeholder="Enter full name"
                {...register('name', {
                  required: 'Name is required',
                  maxLength: {
                    value: 50,
                    message: 'Name cannot exceed 50 characters'
                  }
                })}
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="form-label">
                Email Address *
              </label>
              <input
                id="email"
                type="email"
                className={`form-input ${errors.email ? 'border-red-500' : ''}`}
                placeholder="Enter email address"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
                    message: 'Enter a valid email address'
                  }
                })}
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="phoneNumber" className="form-label">
                Phone Number *
              </label>
              <input
                id="phoneNumber"
                type="tel"
                className={`form-input ${errors.phoneNumber ? 'border-red-500' : ''}`}
                placeholder="Enter 10-digit phone number"
                {...register('phoneNumber', {
                  required: 'Phone number is required',
                  pattern: {
                    value: /^\d{10}$/,
                    message: 'Enter a valid 10-digit phone number'
                  }
                })}
              />
              {errors.phoneNumber && (
                <p className="mt-1 text-sm text-red-600">{errors.phoneNumber.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="dateOfBirth" className="form-label">
                Date of Birth *
              </label>
              <input
                id="dateOfBirth"
                type="date"
                className={`form-input ${errors.dateOfBirth ? 'border-red-500' : ''}`}
                {...register('dateOfBirth', {
                  required: 'Date of birth is required'
                })}
              />
              {errors.dateOfBirth && (
                <p className="mt-1 text-sm text-red-600">{errors.dateOfBirth.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="gender" className="form-label">
                Gender *
              </label>
              <select
                id="gender"
                className={`form-input ${errors.gender ? 'border-red-500' : ''}`}
                {...register('gender', {
                  required: 'Gender is required'
                })}
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              {errors.gender && (
                <p className="mt-1 text-sm text-red-600">{errors.gender.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="startDate" className="form-label">
                Start Date *
              </label>
              <input
                id="startDate"
                type="date"
                className={`form-input ${errors.startDate ? 'border-red-500' : ''}`}
                {...register('startDate', {
                  required: 'Start date is required'
                })}
              />
              {errors.startDate && (
                <p className="mt-1 text-sm text-red-600">{errors.startDate.message}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="address" className="form-label">
                Address *
              </label>
              <textarea
                id="address"
                rows="3"
                className={`form-input ${errors.address ? 'border-red-500' : ''}`}
                placeholder="Enter address"
                {...register('address', {
                  required: 'Address is required',
                  maxLength: {
                    value: 200,
                    message: 'Address cannot exceed 200 characters'
                  }
                })}
              />
              {errors.address && (
                <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Plan Information */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Plan Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="planType" className="form-label">
                Plan Type *
              </label>
              <select
                id="planType"
                className={`form-input ${errors.plan?.type ? 'border-red-500' : ''}`}
                {...register('plan.type', {
                  required: 'Plan type is required'
                })}
              >
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly (3 months)</option>
                <option value="annual">Annual (12 months)</option>
              </select>
              {errors.plan?.type && (
                <p className="mt-1 text-sm text-red-600">{errors.plan.type.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="planStartDate" className="form-label">
                Plan Start Date *
              </label>
              <input
                id="planStartDate"
                type="date"
                className={`form-input ${errors.plan?.startDate ? 'border-red-500' : ''}`}
                {...register('plan.startDate', {
                  required: 'Plan start date is required'
                })}
              />
              {errors.plan?.startDate && (
                <p className="mt-1 text-sm text-red-600">{errors.plan.startDate.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="planAmount" className="form-label">
                Amount (₹) *
              </label>
              <input
                id="planAmount"
                type="number"
                step="0.01"
                min="0"
                className={`form-input ${errors.plan?.amount ? 'border-red-500' : ''}`}
                placeholder="Enter amount"
                {...register('plan.amount', {
                  required: 'Plan amount is required',
                  min: {
                    value: 0,
                    message: 'Amount cannot be negative'
                  }
                })}
              />
              {errors.plan?.amount && (
                <p className="mt-1 text-sm text-red-600">{errors.plan.amount.message}</p>
              )}
            </div>

            {/* Expiration Date Preview */}
            <div className="md:col-span-3">
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <p className="text-blue-700 text-sm">
                  <strong>Plan Expiration:</strong> {getExpirationPreview() || 'Select plan start date'}
                </p>
                <p className="text-blue-600 text-xs mt-1">
                  Expiration date is automatically calculated based on plan type
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Physical Stats */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Physical Statistics</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="height" className="form-label">
                Height (cm) *
              </label>
              <input
                id="height"
                type="number"
                step="0.1"
                min="50"
                max="300"
                className={`form-input ${errors.physicalStats?.height ? 'border-red-500' : ''}`}
                placeholder="Enter height in cm"
                {...register('physicalStats.height', {
                  required: 'Height is required',
                  min: {
                    value: 50,
                    message: 'Height must be at least 50 cm'
                  },
                  max: {
                    value: 300,
                    message: 'Height cannot exceed 300 cm'
                  }
                })}
              />
              {errors.physicalStats?.height && (
                <p className="mt-1 text-sm text-red-600">{errors.physicalStats.height.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="weight" className="form-label">
                Weight (kg) *
              </label>
              <input
                id="weight"
                type="number"
                step="0.1"
                min="20"
                max="500"
                className={`form-input ${errors.physicalStats?.weight ? 'border-red-500' : ''}`}
                placeholder="Enter weight in kg"
                {...register('physicalStats.weight', {
                  required: 'Weight is required',
                  min: {
                    value: 20,
                    message: 'Weight must be at least 20 kg'
                  },
                  max: {
                    value: 500,
                    message: 'Weight cannot exceed 500 kg'
                  }
                })}
              />
              {errors.physicalStats?.weight && (
                <p className="mt-1 text-sm text-red-600">{errors.physicalStats.weight.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-4 pt-6">
          <Link
            href="/dashboard/member"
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
                Saving...
              </span>
            ) : (
              <span className="flex items-center">
                <Save className="h-4 w-4 mr-2" />
                Save Member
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