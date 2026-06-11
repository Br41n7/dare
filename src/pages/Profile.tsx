import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { DareAttempt } from '../types';
import { motion } from 'motion/react';
import { Settings, Award, CheckCircle, Clock } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { cn } from '../lib/utils';

export const Profile: React.FC = () => {
  const { user, profile } = useAuth();
  const [attempts, setAttempts] = useState<DareAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'dare_attempts'),
      where('user_id', '==', user.uid),
      orderBy('created_at', 'desc')
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const attemptsData = await Promise.all(snapshot.docs.map(async (attemptDoc) => {
        const data = attemptDoc.data();
        const dareRef = doc(db, 'dares', data.dare_id);
        const dareSnap = await getDoc(dareRef);
        return {
          id: attemptDoc.id,
          ...data,
          dare: dareSnap.exists() ? dareSnap.data() : undefined
        } as DareAttempt;
      }));
      setAttempts(attemptsData);
      setLoading(false);
    }, (error) => {
      console.error("Firestore Error: ", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const formatDate = (date: any) => {
    if (!date) return 'N/A';
    if (date.toDate) return date.toDate().toLocaleDateString();
    return new Date(date).toLocaleDateString();
  };

  if (!profile) return null;

  const stats = [
    { label: 'Completed', value: attempts.filter(a => a.status === 'completed').length, icon: CheckCircle, color: 'text-emerald-500' },
    { label: 'Active', value: attempts.filter(a => a.status === 'accepted').length, icon: Clock, color: 'text-amber-500' },
    { label: 'Points', value: profile.points, icon: Award, color: 'text-emerald-600' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white rounded-3xl p-8 shadow-xl border border-black/5 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-32 bg-emerald-600 opacity-10" />
        
        <div className="relative flex flex-col md:flex-row items-center md:items-end space-y-4 md:space-y-0 md:space-x-6">
          <div className="w-32 h-32 rounded-3xl bg-white p-1 shadow-lg">
            <div className="w-full h-full rounded-2xl bg-zinc-100 overflow-hidden">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.username} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-300 text-4xl font-bold">
                  {profile.username ? profile.username[0].toUpperCase() : '?'}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex-grow text-center md:text-left">
            <h1 className="text-4xl font-bold text-zinc-900 tracking-tight">{profile.username}</h1>
            <p className="text-zinc-500 mt-1">{profile.bio || 'No bio yet'}</p>
          </div>

          <Button variant="outline" size="sm" className="absolute top-4 right-4 md:relative md:top-0 md:right-0">
            <Settings size={18} className="mr-2" />
            Edit Profile
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-12">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-zinc-50 rounded-2xl p-4 text-center">
              <stat.icon className={cn("mx-auto mb-2", stat.color)} size={24} />
              <div className="text-2xl font-bold text-zinc-900">{stat.value}</div>
              <div className="text-xs font-medium text-zinc-400 uppercase tracking-wider">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-zinc-900 tracking-tight">Your Activity</h2>
        <div className="space-y-4">
          {loading ? (
            [1, 2].map(i => <div key={i} className="h-24 bg-white rounded-2xl animate-pulse border border-black/5" />)
          ) : attempts.length > 0 ? (
            attempts.map((attempt) => (
              <motion.div
                key={attempt.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl p-4 border border-black/5 flex items-center justify-between"
              >
                <div className="flex items-center space-x-4">
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center",
                    attempt.status === 'completed' ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                  )}>
                    {attempt.status === 'completed' ? <CheckCircle size={24} /> : <Clock size={24} />}
                  </div>
                  <div>
                    <h3 className="font-bold text-zinc-900">{attempt.dare?.title || 'Dare Attempt'}</h3>
                    <p className="text-xs text-zinc-400">{formatDate(attempt.created_at)}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                    attempt.status === 'completed' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                  )}>
                    {attempt.status}
                  </span>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-zinc-200">
              <p className="text-zinc-400">No activity yet. Go accept some dares!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
