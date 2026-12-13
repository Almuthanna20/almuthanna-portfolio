import React, { useState } from 'react';
import { Archive, Check, Mail, Trash2 } from 'lucide-react';
import { ContactMessage, MessageStatus } from '../../types';
import { useToast } from '../../context/ToastContext';
import { deleteMessage, updateMessageStatus } from '../../services/portfolioService';

interface MessagesTabProps {
  messages: ContactMessage[];
  onRefresh: () => Promise<void>;
}

export const MessagesTab: React.FC<MessagesTabProps> = ({ messages, onRefresh }) => {
  const { notify } = useToast();
  const [filter, setFilter] = useState<'all' | MessageStatus>('all');
  const [confirmDelete, setConfirmDelete] = useState<ContactMessage | null>(null);

  const visible = messages.filter((m) => (filter === 'all' ? true : m.status === filter));

  const setStatus = async (id: string, status: MessageStatus) => {
    await updateMessageStatus(id, status);
    await onRefresh();
    notify(`Message marked as ${status}.`, 'info');
  };

  return (
    <div>
      <div className="admin-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <h3 style={{ margin: 0 }}>Contact Messages ({messages.length})</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['all', 'unread', 'read', 'archived'] as const).map((f) => (
              <button
                key={f}
                type="button"
                className={`category-pill ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <p style={{ color: 'var(--color-muted)' }}>No messages in this view.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {visible.map((msg) => (
              <div
                key={msg.id}
                style={{
                  background: 'var(--color-background)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 18,
                  padding: 16
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <strong>{msg.subject}</strong>
                    <div style={{ fontSize: 13, color: 'var(--color-muted)' }}>
                      {msg.name} · <a href={`mailto:${msg.email}`}>{msg.email}</a>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span
                      className={`status-badge ${
                        msg.status === 'unread' ? 'orange' : msg.status === 'read' ? 'green' : ''
                      }`}
                    >
                      {msg.status}
                    </span>
                    <button
                      type="button"
                      className="icon-action-btn"
                      title={msg.status === 'unread' ? 'Mark Read' : 'Mark Unread'}
                      onClick={() => setStatus(msg.id, msg.status === 'unread' ? 'read' : 'unread')}
                    >
                      {msg.status === 'unread' ? <Check size={14} /> : <Mail size={14} />}
                    </button>
                    <button
                      type="button"
                      className="icon-action-btn"
                      title="Archive"
                      onClick={() => setStatus(msg.id, 'archived')}
                    >
                      <Archive size={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-action-btn"
                      title="Delete"
                      onClick={() => setConfirmDelete(msg)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p style={{ margin: '10px 0 0', fontSize: 14, whiteSpace: 'pre-wrap' }}>{msg.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {confirmDelete && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card" style={{ maxWidth: 400 }}>
            <h3 style={{ marginTop: 0 }}>Delete Message?</h3>
            <p style={{ color: 'var(--color-muted)' }}>
              Delete inquiry from <strong>{confirmDelete.name}</strong>?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn-secondary-outline" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn"
                style={{ background: '#ff4757', borderColor: '#ff4757', color: '#fff' }}
                onClick={async () => {
                  await deleteMessage(confirmDelete.id);
                  await onRefresh();
                  setConfirmDelete(null);
                  notify('Message deleted.', 'info');
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
