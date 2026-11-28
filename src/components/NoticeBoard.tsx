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
    <div style={{ maxWidth: '820px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ margin: '0 0 6px', color: '#0f172a' }}>공지사항</h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>
          서비스 업데이트 및 주요 안내사항을 확인하세요.
        </p>
      </div>

      {errorMsg && (
        <div style={{ padding: '12px 16px', backgroundColor: '#fef2f2', color: '#dc2626', borderRadius: '8px', fontSize: '13px' }}>
          {errorMsg}
        </div>
      )}

      {/* 관리자 전용 공지 작성 폼 */}
      {isAdmin && (
        <form
          onSubmit={handleCreate}
          style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '12px',
            border: '1px solid #bfdbfe',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#1d4ed8' }}>
            새 공지사항 작성 (관리자 모드)
          </div>
          <input
            type="text"
            placeholder="공지 제목을 입력하세요"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px' }}
          />
          <textarea
            placeholder="공지 내용을 입력하세요"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={3}
            style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', resize: 'vertical' }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              style={{
                padding: '9px 18px',
                backgroundColor: '#2563eb',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              공지 등록하기
            </button>
          </div>
        </form>
      )}

      {/* 공지사항 목록 */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {loading ? (
          <p style={{ color: '#64748b', fontSize: '14px' }}>불러오는 중...</p>
        ) : notices.length === 0 ? (
          <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center', color: '#94a3b8', fontSize: '14px' }}>
            등록된 공지사항이 없습니다.
          </div>
        ) : (
          notices.map((notice) => (
            <article
              key={notice.id}
              style={{
                backgroundColor: 'white',
                padding: '20px 24px',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                <div>
                  <h3 style={{ margin: '0 0 6px', fontSize: '16px', color: '#0f172a' }}>{notice.title}</h3>
                  <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '12px' }}>
                    {notice.createdAt} · 작성자: {notice.authorEmail}
                  </div>
                </div>
                {isAdmin && (
                  <button
                    onClick={() => handleDelete(notice.id)}
                    style={{
                      padding: '4px 10px',
                      border: '1px solid #fecaca',
                      backgroundColor: '#fef2f2',
                      color: '#dc2626',
                      borderRadius: '6px',
                      fontSize: '12px',
                      cursor: 'pointer',
                    }}
                  >
                    삭제
                  </button>
                )}
              </div>
              <p style={{ margin: 0, fontSize: '14px', color: '#334155', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                {notice.content}
              </p>
            </article>
          ))
        )}
      </section>
    </div>
  );
}