import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/Button';
import { motion } from 'motion/react';
import { Send, AlertCircle } from 'lucide-react';

export const CreateDare: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    difficulty: 'easy',
    category: 'funny',
    reward_points: 50,
    is_public: true
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    try {
      await addDoc(collection(db, 'dares'), {
        creator_id: user.uid,
        ...formData,
        created_at: serverTimestamp()
      });
      onComplete();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-2xl mx-auto bg-white rounded-3xl p-8 shadow-xl border border-black/5"
    >
      <h2 className="text-3xl font-bold text-zinc-900 mb-6 tracking-tight">Create a New Dare</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-zinc-700 mb-2">Title</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g., Run 5km in a costume"
            className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-zinc-700 mb-2">Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe the challenge in detail..."
            className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all min-h-[120px]"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-zinc-700 mb-2">Difficulty</label>
            <select
              value={formData.difficulty}
              onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all bg-white"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
              <option value="legendary">Legendary</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-zinc-700 mb-2">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all bg-white"
            >
              <option value="funny">Funny</option>
              <option value="social">Social</option>
              <option value="fitness">Fitness</option>
              <option value="skill">Skill</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-zinc-700 mb-2">Reward Points</label>
          <input
            type="number"
            value={formData.reward_points}
            onChange={(e) => setFormData({ ...formData, reward_points: parseInt(e.target.value) })}
            className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
            min="10"
            max="1000"
          />
        </div>

        <div className="flex items-center space-x-2 p-4 bg-zinc-50 rounded-xl">
          <AlertCircle className="text-zinc-400" size={20} />
          <p className="text-xs text-zinc-500">Dares are public by default. Ensure they are safe and legal.</p>
        </div>

        <Button
          type="submit"
          className="w-full py-4 text-lg font-bold"
          disabled={loading}
        >
          {loading ? 'Creating...' : 'Post Dare'}
          <Send size={20} className="ml-2" />
        </Button>
      </form>
    </motion.div>
  );
};
