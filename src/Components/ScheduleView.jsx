import React from 'react';
import Header from './Header';
import ScheduleItem from './ScheduleItem';
import TimerDisplay from './TimerDisplay';

const ScheduleView = ({
  schedule,
  currentSession,
  timeLeft,
  isRunning,
  isEditing,
  theme,
  handlers
}) => {
  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 md:p-8">
      <Header
        onAddNew={handlers.handleAddNew}
        onShowAnalytics={() => handlers.setPage('analytics')}
        onShowPomodoro={() => handlers.setPage('pomodoro')}
        onApplyTemplate={handlers.handleApplyTemplate}
        theme={theme}
        onToggleTheme={handlers.toggleTheme}
        // FIX: Correctly pass the notification props down from the handlers object
        notificationSettings={handlers.notificationSettings}
        onUpdateNotificationSettings={handlers.onUpdateNotificationSettings}
      />
      <main>
        <TimerDisplay
          session={currentSession}
          timeLeft={timeLeft}
          isRunning={isRunning}
          onToggle={handlers.toggleTimer}
          onStop={handlers.handleStopTimer}
        />
        <div className="space-y-4">
          {schedule.length > 0 ? (
            schedule.map(item => (
              <ScheduleItem
                key={item.id}
                item={item}
                onStart={handlers.handleStartSession}
                onEdit={handlers.handleEdit}
                onDelete={handlers.handleDelete}
                isCurrent={currentSession?.id === item.id}
                isEditingOther={!!isEditing}
                timeLeft={currentSession?.id === item.id ? timeLeft : null}
                // FIX: Pass the toggle and stop handlers down to the item as well
                onToggle={handlers.toggleTimer}
                onStop={handlers.handleStopTimer}
                isRunning={isRunning}
              />
            ))
          ) : (
            <div className="text-center py-16 px-6 bg-card rounded-xl border border-border">
                <h3 className="text-xl font-semibold text-card-foreground">Your schedule is empty!</h3>
                <p className="text-muted-foreground mt-2">Add a new activity or load a template to get started.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ScheduleView;