import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useTheme } from '../../lib/ThemeContext.jsx'
import { useERP } from '../../lib/ERPStore.jsx'

const NOTIFICATION_CONFIG = {
  info: { bg: 'rgba(37,99,235,0.12)', color: '#2563EB', border: 'rgba(37,99,235,0.3)', icon: 'info' },
  success: { bg: 'rgba(34,197,94,0.12)', color: '#22c55e', border: 'rgba(34,197,94,0.3)', icon: 'check_circle' },
  warning: { bg: 'rgba(249,115,22,0.12)', color: '#f97316', border: 'rgba(249,115,22,0.3)', icon: 'warning' },
  error: { bg: 'rgba(239,68,68,0.12)', color: '#ef4444', border: 'rgba(239,68,68,0.3)', icon: 'error' },
}

export default function NotificationCenter({ onClose }) {
  const { isDark } = useTheme()
  const { notifications, markNotificationAsRead, clearNotification } = useERP()
  const unreadCount = notifications.filter(n => !n.read).length

  function handleMarkRead(id) {
    markNotificationAsRead(id)
  }

  function handleClear(id) {
    clearNotification(id)
  }

  function handleMarkAllRead() {
    notifications.forEach(n => {
      if (!n.read) markNotificationAsRead(n.id)
    })
  }

  return (
    <div className="absolute right-0 top-full mt-2 w-96 max-h-[480px] rounded-2xl overflow-hidden shadow-2xl z-50" style={{ background: isDark ? '#0f172a' : '#ffffff', border: '1px solid var(--border)' }}>
      {/* Header */}
      <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border)', background: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' }}>
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined" style={{ color: 'var(--brand)', fontSize: '20px' }}>notifications</span>
          <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Notifications</h3>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-xs font-bold" style={{ background: 'var(--brand)', color: '#ffffff' }}>
              {unreadCount}
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllRead} style={{ fontSize: '13px', color: 'var(--brand)', fontWeight: '600' }}>
            Mark all read
          </button>
        )}
      </div>

      {/* List */}
      <div className="overflow-y-auto" style={{ maxHeight: '380px' }}>
        {notifications.length === 0 ? (
          <div className="p-8 text-center">
            <span className="material-symbols-outlined" style={{ fontSize: '48px', color: 'var(--text-muted)', opacity: 0.4 }}>notifications_none</span>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '12px' }}>No notifications</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {notifications.map((notification, idx) => {
              const config = NOTIFICATION_CONFIG[notification.type] || NOTIFICATION_CONFIG.info
              return (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: idx * 0.03 }}
                  className={`p-4 flex gap-3 cursor-pointer transition-colors ${!notification.read ? 'bg-surface-container' : ''}`}
                  style={{
                    background: !notification.read ? 'var(--surface-container)' : 'transparent',
                    borderBottom: idx < notifications.length - 1 ? '1px solid var(--border)' : 'none'
                  }}
                  onClick={() => handleMarkRead(notification.id)}
                >
                  <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: config.bg, border: `1px solid ${config.border}` }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '20px', color: config.color }}>{config.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>{notification.title}</p>
                      {!notification.read && (
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: 'var(--brand)', marginTop: '6px' }} />
                      )}
                    </div>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>{notification.message}</p>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      {new Date(notification.timestamp).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleClear(notification.id) }}
                    className="p-1 rounded-lg hover:bg-surface-container transition-colors"
                    style={{ color: 'var(--text-muted)' }}
                    title="Clear"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>close</span>
                  </button>
                </motion.div>
              )
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Footer */}
      <div className="px-5 py-3 flex justify-between items-center" style={{ borderTop: '1px solid var(--border)', background: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' }}>
        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          {unreadCount} unread of {notifications.length} total
        </span>
      </div>
    </div>
  )
}
