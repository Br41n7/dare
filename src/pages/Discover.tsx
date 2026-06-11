import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Dare } from '../types';
import { DareCard } from '../components/DareCard';
import { Search } from 'lucide-react';
import { cn } from '../lib/utils';

export const Discover: React.FC = () => {
  const [dares, setDares] = useState<Dare[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    setLoading(true);
    let q = query(
      collection(db, 'dares'),
      where('is_public', '==', true),
      orderBy('created_at', 'desc')
    );
    
    if (category !== 'all') {
      q = query(q, where('category', '==', category));
    }

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      let daresData = await Promise.all(snapshot.docs.map(async (dareDoc) => {
        const data = dareDoc.data();
        const creatorRef = doc(db, 'profiles', data.creator_id);
        const creatorSnap = await getDoc(creatorRef);
        return {
          id: dareDoc.id,
          ...data,
          creator: creatorSnap.exists() ? creatorSnap.data() : undefined
        } as Dare;
      }));

      if (search) {
        daresData = daresData.filter(d => 
          d.title.toLowerCase().includes(search.toLowerCase()) || 
          d.description.toLowerCase().includes(search.toLowerCase())
        );
      }

      setDares(daresData);
      setLoading(false);
    }, (error) => {
      console.error("Firestore Error: ", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [search, category]);

  return (
    <div className="space-y-8">
      <header className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-zinc-900 tracking-tight">Discover</h1>
          <p className="text-zinc-500 mt-1">Find your next challenge</p>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-grow">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
            <input
              type="text"
              placeholder="Search dares..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-2xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all bg-white shadow-sm"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
            {['all', 'funny', 'social', 'fitness', 'skill'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={cn(
                  "px-6 py-3 rounded-2xl text-sm font-bold capitalize whitespace-nowrap transition-all border",
                  category === cat 
                    ? "bg-zinc-900 text-white border-zinc-900 shadow-md" 
                    : "bg-white text-zinc-500 border-zinc-200 hover:border-zinc-300"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 bg-white rounded-2xl animate-pulse border border-black/5" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dares.map((dare) => (
            <DareCard key={dare.id} dare={dare} />
          ))}
        </div>
      )}
    </div>
  );
};
