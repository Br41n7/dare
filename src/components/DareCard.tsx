import React from 'react';
import { motion } from 'motion/react';
import { Dare } from '../types';
import { Button } from './ui/Button';
import { Trophy, Clock, User, Flame } from 'lucide-react';
import { cn } from '../lib/utils';

interface DareCardProps {
  dare: Dare;
  onAccept?: (dareId: string) => void;
}

export const DareCard: React.FC<DareCardProps> = ({ dare, onAccept }) => {
  const difficultyColors = {
    easy: 'text-emerald-500 bg-emerald-50',
    medium: 'text-amber-500 bg-amber-50',
    hard: 'text-orange-500 bg-orange-50',
    legendary: 'text-red-500 bg-red-50',
  };

  const formatDate = (date: any) => {
    if (!date) return 'N/A';
    if (date.toDate) return date.toDate().toLocaleDateString();
    return new Date(date).toLocaleDateString();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl p-6 shadow-sm border border-black/5 hover:shadow-md transition-all flex flex-col h-full"
    >
      <div className="flex justify-between items-start mb-4">
        <span className={cn("px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider", difficultyColors[dare.difficulty])}>
          {dare.difficulty}
        </span>
        <div className="flex items-center text-emerald-600 font-bold">
          <Trophy size={16} className="mr-1" />
          {dare.reward_points}
        </div>
      </div>

      <h3 className="text-xl font-bold text-zinc-900 mb-2 leading-tight">{dare.title}</h3>
      <p className="text-zinc-500 text-sm mb-6 flex-grow line-clamp-3">{dare.description}</p>

      <div className="flex items-center justify-between mt-auto pt-4 border-t border-zinc-50">
        <div className="flex items-center text-zinc-400 text-xs">
          <User size={14} className="mr-1" />
          <span>{dare.creator?.username || 'Anonymous'}</span>
        </div>
        <div className="flex items-center text-zinc-400 text-xs">
          <Clock size={14} className="mr-1" />
          <span>{formatDate(dare.created_at)}</span>
        </div>
      </div>

      <Button 
        onClick={() => onAccept?.(dare.id)}
        className="mt-4 w-full"
        variant="secondary"
      >
        Accept Dare
      </Button>
    </motion.div>
  );
};
