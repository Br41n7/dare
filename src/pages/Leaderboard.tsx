import React, { useEffect, useState } from 'react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Profile } from '../types';
import { motion } from 'motion/react';
import { Trophy, Medal } from 'lucide-react';
import { cn } from '../lib/utils';

export const Leaderboard: React.FC = () => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'profiles'),
      orderBy('points', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const profilesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Profile[];
      setProfiles(profilesData);
      setLoading(false);
    }, (error) => {
      console.error("Firestore Error: ", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="text-center">
        <h1 className="text-4xl font-bold text-zinc-900 tracking-tight">Leaderboard</h1>
        <p className="text-zinc-500 mt-2">The most daring users in the community</p>
      </header>

      <div className="bg-white rounded-3xl shadow-xl border border-black/5 overflow-hidden">
        <div className="grid grid-cols-12 bg-zinc-900 text-white p-4 font-bold text-sm uppercase tracking-wider">
          <div className="col-span-2 text-center">Rank</div>
          <div className="col-span-6">User</div>
          <div className="col-span-2 text-center">Level</div>
          <div className="col-span-2 text-center">Points</div>
        </div>

        {loading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 bg-zinc-100 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="divide-y divide-zinc-50">
            {profiles.map((profile, index) => (
              <motion.div
                key={profile.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={cn(
                  "grid grid-cols-12 p-4 items-center hover:bg-zinc-50 transition-colors",
                  index === 0 && "bg-emerald-50/30"
                )}
              >
                <div className="col-span-2 flex justify-center">
                  {index === 0 ? (
                    <Trophy className="text-yellow-500" size={24} />
                  ) : index === 1 ? (
                    <Medal className="text-zinc-400" size={24} />
                  ) : index === 2 ? (
                    <Medal className="text-amber-600" size={24} />
                  ) : (
                    <span className="text-zinc-400 font-bold">{index + 1}</span>
                  )}
                </div>
                <div className="col-span-6 flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-zinc-200 overflow-hidden border-2 border-white shadow-sm">
                    {profile.avatar_url ? (
                      <img src={profile.avatar_url} alt={profile.username} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-400 font-bold">
                        {profile.username ? profile.username[0].toUpperCase() : '?'}
                      </div>
                    )}
                  </div>
                  <span className="font-bold text-zinc-900">{profile.username}</span>
                </div>
                <div className="col-span-2 text-center">
                  <span className="px-2 py-1 bg-zinc-100 rounded-lg text-xs font-bold text-zinc-600">
                    LVL {profile.level}
                  </span>
                </div>
                <div className="col-span-2 text-center font-bold text-emerald-600">
                  {profile.points.toLocaleString()}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
