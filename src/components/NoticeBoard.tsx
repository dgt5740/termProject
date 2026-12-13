import { useState, useEffect } from 'react';
import {
  fetchNotices,
  addNotice,
  deleteNotice,
} from '../services/noticeService';
import type { NoticeItem } from '../types';

interface NoticeBoardProps {
  userEmail: string;
}

// 관리자 이메일 지정 (기본값: 테스트 계정 test@test.com)
const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || 'test@test.com';

export function NoticeBoard({ userEmail }: NoticeBoardProps) {
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const isAdmin = userEmail === ADMIN_EMAIL;

  useEffect(() => {
    fetchNotices()
      .then((list) => setNotices(list))
      .catch(() => setErrorMsg('공지사항을 불러오는 중 오류가 발생했습니다.'))
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setErrorMsg('');

    try {
      const created = await addNotice({
        title: title.trim(),
        content: content.trim(),
        authorEmail: userEmail,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      setNotices([created, ...notices]);
      setTitle('');
      setContent('');
    } catch {
      setErrorMsg('공지사항 등록 권한이 없거나 오류가 발생했습니다.');
    }
  };

  const handleDelete = async (id: string) => {
    setErrorMsg('');
    try {
      await deleteNotice(id);
      setNotices(notices.filter((n) => n.id !== id));
    } catch {
      setErrorMsg('공지사항 삭제 권한이 없거나 오류가 발생했습니다.');
    }
  };

  return (
    <div className="sv-page">
      <header className="sv-page-header">
        <div>
          <div className="sv-eyebrow">
            <span className="sv-eyebrow-dot" />
            Release & Updates
          </div>
          <h2 className="sv-page-title">공지사항</h2>
          <p className="sv-page-subtitle">
            서비스 업데이트 및 주요 안내사항을 확인하세요.
          </p>
        </div>
      </header>

      {errorMsg && (
        <div className="sv-alert-error" role="alert">
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 관리자 전용 공지 작성 폼 */}
      {isAdmin && (
        <form onSubmit={handleCreate} className="sv-notice-composer">
          <div className="sv-notice-composer-badge">
            <span className="sv-eyebrow-dot" />
            새 공지사항 작성 (관리자 모드)
          </div>
          <input
            type="text"
            placeholder="공지 제목을 입력하세요"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="sv-input"
          />
          <textarea
            placeholder="공지 내용을 입력하세요"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={3}
            className="sv-textarea"
            style={{ resize: 'vertical' }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="sv-btn sv-btn-primary">
              공지 등록하기
            </button>
          </div>
        </form>
      )}

      {/* 공지사항 목록 */}
      <section className="sv-notice-list">
        {loading ? (
          <div className="sv-card" style={{ color: 'var(--sv-ink-muted)', fontSize: '14px' }}>
            불러오는 중...
          </div>
        ) : notices.length === 0 ? (
          <div className="sv-card" style={{ padding: '44px 24px', textAlign: 'center', color: 'var(--sv-ink-subtle)', fontSize: '14px' }}>
            등록된 공지사항이 없습니다.
          </div>
        ) : (
          notices.map((notice) => (
            <article key={notice.id} className="sv-notice-card">
              <div className="sv-notice-head">
                <div>
                  <h3 className="sv-notice-title">{notice.title}</h3>
                  <div className="sv-notice-meta">
                    <span>{notice.createdAt}</span>
                    <span>·</span>
                    <span>작성자: {notice.authorEmail}</span>
                  </div>
                </div>
                {isAdmin && (
                  <button
                    onClick={() => handleDelete(notice.id)}
                    className="sv-btn sv-btn-danger-ghost sv-btn-sm"
                  >
                    삭제
                  </button>
                )}
              </div>
              <p className="sv-notice-body">{notice.content}</p>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
