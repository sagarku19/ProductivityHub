import React, { useState } from 'react';
import { Plus, BarChart3, Clock, Moon, Sun, FileText, Bell } from 'lucide-react';
import { NOTIFICATION_SOUNDS } from '../constants/sounds';

const Header = ({
  onAddNew, onShowPomodoro, onShowAnalytics, onApplyTemplate,
  theme, onToggleTheme,
  notificationSettings, onUpdateNotificationSettings
}) => {
  const [showTemplates, setShowTemplates] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // A helper function to close menus when a template is clicked
  const handleTemplateClick = (templateName) => {
    onApplyTemplate(templateName);
    setShowTemplates(false);
  };

  return (
    <header className="mb-8">
      {/* ... top part of header ... */}
       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl sm:text-4xl font-bold text-foreground">Productivity Hub</h1>
        <div className="flex items-center gap-2">
          {/* Notification Settings Button & Dropdown */}

          
          <button onClick={onToggleTheme} className="p-2 rounded-full hover:bg-primary/20 transition-colors">
            {theme === 'dark' ? <Sun className="text-yellow-400" /> : <Moon />}
          </button>
          <button onClick={onShowAnalytics} className="p-2 sm:px-4 sm:py-2 rounded-lg font-medium hover:bg-primary/20 transition-colors flex items-center gap-2">
            <BarChart3 size={20} /><span className="hidden sm:inline">Analytics</span>
          </button>
          <button onClick={onShowPomodoro} className="p-2 sm:px-4 sm:py-2 rounded-lg font-medium hover:bg-primary/20 transition-colors flex items-center gap-2">
            <Clock size={20} /><span className="hidden sm:inline">Pomodoro</span>
          </button>
        </div>
      </div>
      
      {/* Action buttons */}
       <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <button
          onClick={onAddNew}
          className="w-full sm:w-auto px-4 py-2 bg-accent text-accent-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
        >
          <Plus size={20} /> Add New Activity
        </button>
        <div className="relative w-full sm:w-auto">
          <button
            onClick={() => setShowTemplates(!showTemplates)}
            className="w-full sm:w-auto px-4 py-2 bg-primary/20 text-foreground rounded-lg font-semibold hover:bg-primary/30 transition-colors flex items-center justify-center gap-2"
          >
            <FileText size={20} /> Load Template
          </button>
          {showTemplates && (
            <div className="absolute top-full left-0 mt-2 w-full sm:w-48 bg-card border border-border rounded-lg shadow-lg z-10 animate-fade-in">
              {/* FIX: Add the new "Full Day" template button */}
              <button onClick={() => handleTemplateClick('fullDay')} className="block w-full text-left px-4 py-2 hover:bg-primary/10 transition-colors rounded-t-lg">
                Full Day
              </button>
              <button onClick={() => handleTemplateClick('morningRoutine')} className="block w-full text-left px-4 py-2 hover:bg-primary/10 transition-colors">
                Morning Routine
              </button>
              <button onClick={() => handleTemplateClick('studyBlock')} className="block w-full text-left px-4 py-2 hover:bg-primary/10 transition-colors rounded-b-lg">
                Study Block
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;