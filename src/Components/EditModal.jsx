// src/components/EditModal.jsx
import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';

const EditModal = ({ item, onSave, onCancel }) => {
  const [editingItem, setEditingItem] = useState(item);

  useEffect(() => {
    setEditingItem(item);
  }, [item]);

  if (!item) return null;
  
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditingItem(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (type === 'number' ? parseInt(value) || 0 : value)
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="bg-card rounded-2xl p-6 sm:p-8 max-w-md w-full border border-border shadow-2xl">
        <h3 className="text-2xl font-bold text-card-foreground mb-6">Edit Activity</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-muted-foreground text-sm font-medium mb-1">Time Range</label>
            <input name="time" type="text" value={editingItem.time} onChange={handleChange} className="w-full bg-input rounded-lg px-4 py-2 text-foreground border border-border focus:ring-2 focus:ring-accent focus:outline-none" />
          </div>
          <div>
            <label className="block text-muted-foreground text-sm font-medium mb-1">Activity</label>
            <input name="activity" type="text" value={editingItem.activity} onChange={handleChange} className="w-full bg-input rounded-lg px-4 py-2 text-foreground border border-border focus:ring-2 focus:ring-accent focus:outline-none" />
          </div>
          <div>
            <label className="block text-muted-foreground text-sm font-medium mb-1">Duration (minutes)</label>
            <input name="duration" type="number" value={editingItem.duration} onChange={handleChange} className="w-full bg-input rounded-lg px-4 py-2 text-foreground border border-border focus:ring-2 focus:ring-accent focus:outline-none" />
          </div>
          <div>
            <label className="block text-muted-foreground text-sm font-medium mb-1">Category</label>
            <select name="category" value={editingItem.category} onChange={handleChange} className="w-full bg-input rounded-lg px-4 py-2 text-foreground border border-border focus:ring-2 focus:ring-accent focus:outline-none">
              <option value="learning">Learning</option>
              <option value="development">Development</option>
              <option value="planning">Planning</option>
              <option value="career">Career</option>
              <option value="personal-development">Personal Development</option>
              <option value="wellness">Wellness</option>
              <option value="break">Break</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-muted-foreground"><input name="isProductive" type="checkbox" checked={editingItem.isProductive} onChange={handleChange} className="rounded text-accent focus:ring-accent" /> Productive</label>
            <label className="flex items-center gap-2 text-muted-foreground"><input name="isDeepWork" type="checkbox" checked={editingItem.isDeepWork} onChange={handleChange} className="rounded text-accent focus:ring-accent" /> Deep Work</label>
          </div>
        </div>
        <div className="flex gap-4 mt-8">
          <button onClick={() => onSave(editingItem)} className="flex-1 px-4 py-2 bg-accent text-accent-foreground rounded-lg font-semibold hover:opacity-80 transition-opacity flex items-center justify-center gap-2"><Save size={16} />Save</button>
          
          {/* FIX: Changed text-primary-foreground to text-foreground */}
          <button onClick={onCancel} className="flex-1 px-4 py-2 bg-primary/20 text-foreground rounded-lg font-semibold hover:bg-primary/30 transition-colors">Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default EditModal;