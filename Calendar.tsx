'use client';

import React from 'react';
import styles from './Calendar.module.scss';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const BookingCalendar: React.FC = () => {
  // Simplified grid for visual demonstration
  const days = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <section className={styles.calendarContainer}>
      <div className={styles.header}>
        <h2>Schedule Appointment</h2>
        <div className={styles.nav}>
          <button><ChevronLeft size={20} /></button>
          <span>October 2024</span>
          <button><ChevronRight size={20} /></button>
        </div>
      </div>

      {isLoading && (
        <div className={styles.loader}>
          <Loader2 className="animate-spin" />
          <p>Syncing Ledger State...</p>
        </div>
      )}

      <div className={styles.grid}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
          <div key={d} style={{ textAlign: 'center', color: '#666', fontSize: '0.8rem' }}>{d}</div>
        ))}
        {days.map(day => (
          <div key={day} className={styles.day}>
            <span>{day}</span>
          </div>
        ))}
      </div>

      {error && <p className={styles.error}>{error}</p>}
    </section>
  );
};