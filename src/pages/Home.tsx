import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot, doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { Dare } from '../types';
import { DareCard } from '../components/DareCard';
import { motion } from 'motion/react';
import { Flame, Sparkles } from 'lucide-react';

export const Home: React.FC = () => {
  const { user } = useAuth();
  const [dares, setDares] = useState<Dare[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'dares'),
      where('is_public', '==', true),
      orderBy('created_at', 'desc'),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const daresData = await Promise.all(snapshot.docs.map(async (dareDoc) => {
        const data = dareDoc.data();
        const creatorRef = doc(db, 'profiles', data.creator_id);
        const creatorSnap = await getDoc(creatorRef);
        return {
          id: dareDoc.id,
          ...data,
          creator: creatorSnap.exists() ? creatorSnap.data() : undefined
        } as Dare;
      }));
      setDares(daresData);
      setLoading(false);
    }, (error) => {
      console.error("Firestore Error: ", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleAccept = async (dareId: string) => {
    if (!user) return;
    try {
      const attemptId = `${user.uid}_${dareId}`;
      await setDoc(doc(db, 'dare_attempts', attemptId), {
        dare_id: dareId,
        user_id: user.uid,
        status: 'accepted',
        created_at: serverTimestamp()
      });
      alert('Dare accepted! Check your profile for active dares.');
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-zinc-900 tracking-tight">Your Feed</h1>
          <p className="text-zinc-500 mt-1">Latest dares from the community</p>
        </div>
        <div className="flex space-x-2">
          <div className="bg-white px-4 py-2 rounded-xl border border-black/5 flex items-center space-x-2 shadow-sm">
            <Flame className="text-orange-500" size={18} />
            <span className="font-bold text-zinc-900">12 Streak</span>
          </div>
        </div>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl h-64 animate-pulse border border-black/5" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dares.length > 0 ? (
            dares.map((dare) => (
              <DareCard key={dare.id} dare={dare} onAccept={handleAccept} />
            ))
          ) : (
            <div className="col-span-full py-20 text-center">
              <Sparkles className="mx-auto text-zinc-300 mb-4" size={48} />
              <h3 className="text-xl font-bold text-zinc-900">No dares yet</h3>
              <p className="text-zinc-500">Be the first to create a dare!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
