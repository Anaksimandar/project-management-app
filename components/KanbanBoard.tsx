'use client';

import { useState } from 'react';
import { Task } from '@/lib/types';
import { supabase } from '@/lib/supabase';

type TaskStatus = 'open' | 'in_process' | 'on_hold' | 'completed';

interface KanbanBoardProps {
  tasks: Task[];
  projectId: string;
}

const columns: { id: TaskStatus; title: string; color: string; bgColor: string }[] = [
  { id: 'open', title: 'Open', color: '#3b82f6', bgColor: 'bg-blue-500/10 text-blue-400' },
  { id: 'in_process', title: 'In Progress', color: '#f59e0b', bgColor: 'bg-amber-500/10 text-amber-400' },
  { id: 'on_hold', title: 'On Hold', color: '#8b5cf6', bgColor: 'bg-violet-500/10 text-violet-400' },
  { id: 'completed', title: 'Completed', color: '#10b981', bgColor: 'bg-emerald-500/10 text-emerald-400' },
];

export default function KanbanBoard({ tasks: initialTasks, projectId }: KanbanBoardProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);

  const getTasksByStatus = (status: TaskStatus) => {
    return tasks.filter(task => task.status === status);
  };

  const handleDragStart = (e: React.DragEvent, task: Task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e: React.DragEvent, newStatus: TaskStatus) => {
    e.preventDefault();
    
    if (!draggedTask || draggedTask.status === newStatus) {
      setDraggedTask(null);
      return;
    }

    // Optimistic update
    setTasks(prev => 
      prev.map(t => 
        t.id === draggedTask.id ? { ...t, status: newStatus } : t
      )
    );

    // Update in database
    const { error } = await supabase
      .from('tasks')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', draggedTask.id);

    if (error) {
      // Revert on error
      setTasks(prev => 
        prev.map(t => 
          t.id === draggedTask.id ? { ...t, status: draggedTask.status } : t
        )
      );
    }

    setDraggedTask(null);
  };

  return (
    <div className="grid grid-cols-4 gap-4">
      {columns.map(column => (
        <div
          key={column.id}
          className="bg-[#0f0f14] border border-[#1a1a24] rounded-lg p-3 min-h-[400px]"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, column.id)}
        >
          {/* Column Header */}
          <div className="flex items-center gap-2 mb-3">
            <div 
              className="w-2 h-2 rounded-full" 
              style={{ backgroundColor: column.color }}
            />
            <h3 className="text-sm font-medium text-zinc-300">{column.title}</h3>
            <span className="text-xs text-zinc-500 bg-[#1a1a24] px-1.5 py-0.5 rounded">
              {getTasksByStatus(column.id).length}
            </span>
          </div>

          {/* Task Cards */}
          <div className="space-y-2">
            {getTasksByStatus(column.id).map(task => {
              return (
                <div
                  key={task.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, task)}
                  className={`p-3 bg-[#14141a] border border-[#1a1a24] rounded-lg cursor-grab active:cursor-grabbing hover:border-[#252530] ${
                    draggedTask?.id === task.id ? 'opacity-50' : ''
                  }`}
                >
                  {/* Header: Title + Priority Tag (top right) */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white font-medium truncate">{task.name}</p>
                    </div>
                    {task.priority && (
                      <span className={`text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded shrink-0 ${
                        task.priority === 'high' ? 'bg-red-500/10 text-red-400' :
                        task.priority === 'medium' ? 'bg-amber-500/10 text-amber-400' :
                        'bg-emerald-500/10 text-emerald-400'
                      }`}>
                        {task.priority}
                      </span>
                    )}
                  </div>
                  
                  {/* Description */}
                  {task.description && (
                    <p className="text-xs text-zinc-500 mt-1.5 line-clamp-2">{task.description}</p>
                  )}
                  
                  {/* Start Date */}
                  {task.created_at && (
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-zinc-500">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {new Date(task.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
