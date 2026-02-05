
import React, { useEffect, useRef } from 'react';
import { format, isSameDay } from 'date-fns';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { Agenda } from './pages/Agenda';
import { Pacientes } from './pages/Pacientes';
import { CategoryDetail } from './pages/CategoryDetail';
import { Seguimiento } from './pages/Seguimiento';
import { useAppStore } from './store';

const NotificationSystem: React.FC = () => {
  const { tasks, dayNotifications, lastNotifiedDay, setLastNotifiedDay, lastNotifiedCustom, setLastNotifiedCustom, notifiedTaskIds, markTaskAsNotified } = useAppStore();
  const timerRef = useRef<number | null>(null);

  const sendLocalNotification = (title: string, body: string) => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(registration => {
        registration.active?.postMessage({
          type: 'SHOW_NOTIFICATION',
          payload: { title, body, icon: 'icon.png' }
        });
      });
    } else {
      new Notification(title, { body, icon: 'icon.png' });
    }
  };

  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }

    const checkAlarms = () => {
      const now = new Date();
      const currentDayKey = format(now, 'yyyy-MM-dd');
      const currentTimeStr = format(now, 'HH:mm');
      const todayTasks = tasks.filter(t => isSameDay(new Date(t.date), now));

      if (currentTimeStr === "10:00" && lastNotifiedDay !== currentDayKey) {
        if (todayTasks.length > 0) {
          sendLocalNotification("Dental Marcos", `Hoy tienes ${todayTasks.length} tareas en tu agenda.`);
        }
        setLastNotifiedDay(currentDayKey);
      }

      const customTime = dayNotifications[currentDayKey];
      if (customTime === currentTimeStr && lastNotifiedCustom !== `${currentDayKey}-${customTime}`) {
        sendLocalNotification("¡ALERTA!", "Tienes una alarma programada para ahora.");
        setLastNotifiedCustom(`${currentDayKey}-${customTime}`);
      }

      todayTasks.forEach(task => {
        if (task.reminderTime && task.reminderTime === currentTimeStr && !notifiedTaskIds.includes(task.id)) {
          sendLocalNotification("RECORDATORIO", task.text.toUpperCase());
          markTaskAsNotified(task.id);
        }
      });
    };

    checkAlarms();
    timerRef.current = window.setInterval(checkAlarms, 20000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [tasks, dayNotifications, lastNotifiedDay, lastNotifiedCustom, notifiedTaskIds]);

  return null;
};

const App: React.FC = () => {
  const { currentView } = useAppStore();

  const renderView = () => {
    switch (currentView) {
      case 'educativo': return <Home />;
      case 'pacientes': return <Pacientes />;
      case 'agenda': return <Agenda />;
      case 'seguimiento': return <Seguimiento />;
      case 'category-detail': return <CategoryDetail />;
      default: return <Home />;
    }
  };

  return (
    <div className="h-full bg-slate-900 flex justify-center selection:bg-indigo-100 selection:text-indigo-700 overflow-hidden">
      <div className="w-full max-w-[500px] bg-sky-100 h-full flex flex-col relative shadow-2xl overflow-hidden">
        <NotificationSystem />
        {currentView !== 'agenda' && <Header />}
        
        <main className="flex-1 overflow-y-auto no-scrollbar bg-sky-100">
          {renderView()}
        </main>
        
        <Footer />
      </div>
    </div>
  );
};

export default App;
