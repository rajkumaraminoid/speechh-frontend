import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmDialog({ title = 'Are you sure?', message, confirmLabel = 'Confirm', tone = 'danger', withComment, commentLabel = 'Comment', commentRequired, onConfirm, onCancel }) {
  const [comment, setComment] = useState('');
  const disabled = withComment && commentRequired && !comment.trim();
  const cls = tone === 'danger' ? 'btn-danger' : tone === 'success' ? 'btn-success' : 'btn-primary';
  return (
    <Modal open onClose={onCancel} title={title} size="sm"
      footer={<><button className="btn-secondary" onClick={onCancel}>Cancel</button><button className={cls} disabled={disabled} onClick={() => onConfirm(withComment ? comment.trim() : true)}>{confirmLabel}</button></>}>
      <div className="flex gap-3">
        <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${tone === 'danger' ? 'bg-rose-100 text-rose-600' : 'bg-brand-100 text-brand-600'}`}><AlertTriangle size={18} /></div>
        <div className="flex-1 text-sm text-slate-600 dark:text-slate-300">
          <p>{message}</p>
          {withComment && (<div className="mt-3"><label className="label">{commentLabel}{commentRequired ? ' *' : ''}</label><textarea className="input" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} autoFocus /></div>)}
        </div>
      </div>
    </Modal>
  );
}
