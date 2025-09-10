'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2, ArrowLeft } from 'lucide-react';
import { memberAPI } from '@/lib/memberAPI';
import { toast } from 'sonner';

export default function MemberDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    const fetchMember = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await memberAPI.getMember(id, controller.signal);
        if (response.success) {
          setMember(response.data);
        } else {
          setError('Member not found');
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Fetch member error:', err);
          setError('Failed to load member');
          toast.error('Failed to load member details');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMember();

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <button
          onClick={() => router.push('/dashboard/member')}
          className="flex items-center gap-2 text-indigo-600 hover:underline mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Members
        </button>
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="p-6  text-gray-950 space-y-6">
      <button
        onClick={() => router.push('/dashboard/members')}
        className="flex items-center gap-2 text-indigo-600 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Members
      </button>

      <div className="bg-white shadow-md rounded-xl p-6">
        <h2 className="text-2xl font-semibold mb-4">{member.member.name}</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Basic Info */}
          <div>
            <h3 className="font-medium text-gray-700 mb-2">Basic Info</h3>
            <p><strong>Email:</strong> {member.member.email || 'N/A'}</p>
            <p><strong>Phone:</strong> {member.member.phone || 'N/A'}</p>
            <p><strong>Status:</strong> 
              <span className={`ml-2 px-2 py-1 text-sm rounded-full ${
                member.member.status === 'active'
                  ? 'bg-green-100 text-green-600'
                  : 'bg-red-100 text-red-600'
              }`}>
                {member.member.status}
              </span>
            </p>
          </div>

          {/* Plan Info */}
          <div>
            <h3 className="font-medium text-gray-700 mb-2">Plan</h3>
            <p><strong>Type:</strong> {member.member.plan?.type || 'N/A'}</p>
            <p><strong>Start Date:</strong> {member.member.plan?.startDate ? new Date(member.member.plan.startDate).toLocaleDateString() : 'N/A'}</p>
            <p><strong>End Date:</strong> {member.member.plan?.expirationDate ? new Date(member.member.plan.expirationDate).toLocaleDateString() : 'N/A'}</p>
          </div>

          {/* Physical Stats */}
          <div>
            <h3 className="font-medium text-gray-700 mb-2">Physical Stats</h3>
            <p><strong>Height:</strong> {member.member.stats?.height ? `${member.member.stats.height} cm` : 'N/A'}</p>
            <p><strong>Weight:</strong> {member.member.stats?.weight ? `${member.member.stats.weight} kg` : 'N/A'}</p>
            <p><strong>BMI:</strong> {member.member.stats?.bmi || 'N/A'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
