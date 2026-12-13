import { ServiceIcon } from './ServiceIcon';
import { useRef, useState } from 'react';
import { PRESET_SERVICES } from '../presets';
import { PresetExpenseCreator, CustomExpenseCreator } from '../domain/expenseCreator';
import { createExpenseValidationPipeline } from '../domain/expenseValidator';
import { resolveSubscriptionStatus } from '../domain/subscriptionStatus';
import {
  AddExpenseAction,
  UpdateExpenseAction,
  ToggleStatusAction,
  type ExpenseAction,
} from '../domain/expenseAction';
import { ExpenseHistory } from '../domain/expenseHistory';
import { ExpenseStorage } from '../services/expenseStorage';
import type { ExpenseCategory, ExpenseItem, PresetService } from '../types';

interface ExpenseEditorProps {
  userId: string;
  expenses: ExpenseItem[];
  onExpensesChange: (updated: ExpenseItem[]) => void;
}

const CATEGORIES: ExpenseCategory[] = [
  'OTT/음악/도서',
  '통신비',
  '멤버십',
  'AI/생산성',
  '기타',
];

const presetCreator = new PresetExpenseCreator();
const customCreator = new CustomExpenseCreator();
const validationPipeline = createExpenseValidationPipeline();

export function ExpenseEditor({ userId, expenses, onExpensesChange }: ExpenseEditorProps) {
  const historyRef = useRef(new ExpenseHistory(10));
  const [, setHistoryTick] = useState(0);

  // 검증 에러 및 Undo 안내 상태
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isUndoing, setIsUndoing] = useState(false);

  // 1. 프리셋 검색 상태
  const [searchQuery, setSearchQuery] = useState('');
  const [presetBillingDay, setPresetBillingDay] = useState<number>(1);

  // 2. 직접(기타) 추가 폼 상태
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [customBillingDay, setCustomBillingDay] = useState<number>(1);
  const [customCategory, setCustomCategory] = useState<ExpenseCategory>('기타');

  // 3. 항목 수정 모드 상태
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState<number>(0);
  const [editBillingDay, setEditBillingDay] = useState<number>(1);

  // Command 실행 + Memento 스냅샷 기록 공통 헬퍼
  const runTrackedAction = async (action: ExpenseAction) => {
    const previousSnapshot = expenses.map((item) => ({ ...item }));
    const updatedList = await action.execute(expenses);
    historyRef.current.record(previousSnapshot, action);
    setHistoryTick((prev) => prev + 1);
    onExpensesChange(updatedList);
  };

  // Memento + Command 실행 취소(Undo)
  const handleUndo = async () => {
    if (!historyRef.current.canUndo() || isUndoing) return;
    setIsUndoing(true);
    try {
      const restored = await historyRef.current.undoLast();
      if (restored) {
        onExpensesChange(restored);
        setEditingId(null);
        setErrorMessage(null);
      }
    } finally {
      setIsUndoing(false);
      setHistoryTick((prev) => prev + 1);
    }
  };

  // 검색어로 프리셋 필터링
  const filteredPresets = PRESET_SERVICES.filter((preset) =>
    preset.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  // 프리셋 원클릭 추가 (Factory Method + Chain of Responsibility + Command/Memento)
  const handleAddPreset = async (preset: PresetService) => {
    const payload = presetCreator.create(userId, {
      name: preset.name,
      amount: preset.defaultAmount,
      billingDay: presetBillingDay,
      category: preset.category,
      iconKey: preset.iconKey,
    });

    const validationError = validationPipeline.validate(
      { name: payload.name, amount: payload.amount, billingDay: payload.billingDay },
      expenses
    );
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setErrorMessage(null);
    await runTrackedAction(new AddExpenseAction(payload));
  };

  // 직접 입력 추가 (Factory Method + Chain of Responsibility + Command/Memento)
  const handleAddCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = customCreator.create(userId, {
      name: customName,
      amount: Number(customAmount),
      billingDay: customBillingDay,
      category: customCategory,
    });

    const validationError = validationPipeline.validate(
      { name: payload.name, amount: payload.amount, billingDay: payload.billingDay },
      expenses
    );
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setErrorMessage(null);
    await runTrackedAction(new AddExpenseAction(payload));
    setCustomName('');
    setCustomAmount('');
    setShowCustomForm(false);
  };

  // 수정 저장 (Chain of Responsibility + Command/Memento)
  const handleSaveEdit = async (target: ExpenseItem) => {
    const validationError = validationPipeline.validate(
      {
        name: target.name,
        amount: editAmount,
        billingDay: editBillingDay,
        excludeId: target.id,
      },
      expenses
    );
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setErrorMessage(null);
    await runTrackedAction(
      new UpdateExpenseAction(target, {
        amount: editAmount,
        billingDay: editBillingDay,
      })
    );
    setEditingId(null);
  };

  // 이용 중 / 해지 토글 (State + Command/Memento)
  const handleToggleActive = async (item: ExpenseItem) => {
    const currentStatus = resolveSubscriptionStatus(item.isActive);
    const nextStatus = currentStatus.toggle();
    setErrorMessage(null);
    if (editingId === item.id) {
      setEditingId(null);
    }
    await runTrackedAction(new ToggleStatusAction(item, nextStatus.isActive));
  };

  // 영구 삭제 (Facade)
  const handleDelete = async (id: string) => {
    await ExpenseStorage.remove(id);
    onExpensesChange(expenses.filter((item) => item.id !== id));
  };

  return (
    <div className="sv-page">
      <header className="sv-page-header">
        <div>
          <div className="sv-eyebrow">
            <span className="sv-eyebrow-dot" />
            Expense Manager
          </div>
          <h2 className="sv-page-title">지출 내역 추가/수정</h2>
          <p className="sv-page-subtitle">
            자주 쓰는 구독 서비스를 검색해 바로 추가하거나, 직접 지출 항목을 입력해 관리하세요.
          </p>
        </div>

        {/* Memento + Command 기반 실행 취소 버튼 */}
        <button
          type="button"
          onClick={handleUndo}
          disabled={!historyRef.current.canUndo() || isUndoing}
          className="sv-btn sv-btn-secondary"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 7v6h6" />
            <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
          </svg>
          {isUndoing ? '되돌리는 중...' : '실행취소 (되돌리기)'}
        </button>
      </header>

      {/* Chain of Responsibility 검증 오류 알림 */}
      {errorMessage && (
        <div className="sv-alert-error" role="alert">
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="sv-alert-close"
            aria-label="오류 알림 닫기"
          >
            ✕
          </button>
        </div>
      )}

      {/* 섹션 1: 대표 구독 서비스 검색 및 원클릭 추가 */}
      <section className="sv-card">
        <div className="sv-card-header">
          <h3 className="sv-card-title">대표 서비스 빠른 추가</h3>
          <div className="sv-preset-billing">
            <label>추가 시 기본 결제일:</label>
            <select
              value={presetBillingDay}
              onChange={(e) => setPresetBillingDay(Number(e.target.value))}
              className="sv-select sv-select-sm"
            >
              {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                <option key={day} value={day}>매월 {day}일</option>
              ))}
            </select>
          </div>
        </div>

        <div className="sv-search-wrap">
          <span className="sv-search-icon" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="서비스명 검색 (예: 유튜브, 넷플릭스, ChatGPT, 쿠팡...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="sv-input sv-search-input"
          />
        </div>

        <div className="sv-preset-grid">
          {filteredPresets.map((preset) => (
            <div key={preset.id} className="sv-preset-card">
              <div className="sv-preset-info">
                <ServiceIcon iconKey={preset.iconKey} name={preset.name} size={32} />
                <div style={{ minWidth: 0 }}>
                  <div className="sv-preset-name">{preset.name}</div>
                  <div className="sv-preset-price">{preset.defaultAmount.toLocaleString()}원</div>
                </div>
              </div>

              <button
                onClick={() => handleAddPreset(preset)}
                className="sv-btn sv-btn-primary sv-btn-sm"
                style={{ flexShrink: 0 }}
              >
                + 추가
              </button>
            </div>
          ))}
        </div>

        {/* 직접 추가 토글 및 폼 */}
        <div className="sv-custom-section">
          <button
            type="button"
            onClick={() => setShowCustomForm(!showCustomForm)}
            className="sv-custom-toggle"
          >
            {showCustomForm ? '▲ 직접 입력 닫기' : '+ 직접 추가하기'}
          </button>

          {showCustomForm && (
            <form onSubmit={handleAddCustom} className="sv-custom-form">
              <input
                type="text"
                placeholder="지출 이름 (예: 월세, 실비보험)"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                required
                className="sv-input"
                style={{ flex: '1 1 180px' }}
              />
              <input
                type="number"
                placeholder="월 금액 (원)"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                required
                min={1}
                className="sv-input"
                style={{ width: '140px' }}
              />
              <select
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value as ExpenseCategory)}
                className="sv-select"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <select
                value={customBillingDay}
                onChange={(e) => setCustomBillingDay(Number(e.target.value))}
                className="sv-select"
              >
                {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                  <option key={day} value={day}>매월 {day}일</option>
                ))}
              </select>
              <button
                type="submit"
                className="sv-btn sv-btn-dark"
              >
                등록
              </button>
            </form>
          )}
        </div>
      </section>

      {/* 섹션 2: 내 고정지출 리스트 스택 */}
      <section className="sv-card">
        <div className="sv-card-header">
          <h3 className="sv-card-title">
            내 고정지출 목록 ({expenses.length}건)
          </h3>
        </div>

        {expenses.length === 0 ? (
          <p className="sv-page-subtitle" style={{ textAlign: 'center', padding: '32px 0', margin: 0 }}>
            아직 등록된 고정지출이 없습니다. 위에서 서비스를 검색해 추가해 보세요!
          </p>
        ) : (
          <div className="sv-expense-list">
            {expenses.map((item) => {
              const status = resolveSubscriptionStatus(item.isActive);

              return (
                <div
                  key={item.id}
                  className={`sv-expense-row${status.isActive ? '' : ' sv-expense-row--inactive'}`}
                >
                  <div className="sv-expense-meta">
                    <ServiceIcon iconKey={item.iconKey} name={item.name} size={36} />
                    <div>
                      <div className="sv-expense-title-row">
                        <span className="sv-expense-name">{item.name}</span>
                        <span className="sv-tag">{item.category}</span>
                        {!status.isActive && (
                          <span className="sv-tag sv-tag-danger">
                            {status.label}
                          </span>
                        )}
                      </div>
                      <div className="sv-expense-billing">
                        매월 {item.billingDay}일 결제
                      </div>
                    </div>
                  </div>

                  {/* 우측 금액 및 수정/해지/삭제 버튼 */}
                  {editingId === item.id ? (
                    <div className="sv-edit-inline">
                      <input
                        type="number"
                        value={editAmount}
                        onChange={(e) => setEditAmount(Number(e.target.value))}
                        className="sv-input"
                        style={{ width: '110px', padding: '6px 10px' }}
                      />
                      <select
                        value={editBillingDay}
                        onChange={(e) => setEditBillingDay(Number(e.target.value))}
                        className="sv-select sv-select-sm"
                      >
                        {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                          <option key={d} value={d}>{d}일</option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleSaveEdit(item)}
                        className="sv-btn sv-btn-primary sv-btn-sm"
                      >
                        저장
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="sv-btn sv-btn-soft sv-btn-sm"
                      >
                        취소
                      </button>
                    </div>
                  ) : (
                    <div className="sv-expense-actions">
                      <span className="sv-expense-amount">
                        {item.amount.toLocaleString()}원
                      </span>
                      {status.canEditDetails() && (
                        <button
                          onClick={() => {
                            setEditingId(item.id);
                            setEditAmount(item.amount);
                            setEditBillingDay(item.billingDay);
                          }}
                          className="sv-btn sv-btn-secondary sv-btn-sm"
                        >
                          수정
                        </button>
                      )}
                      <button
                        onClick={() => handleToggleActive(item)}
                        className="sv-btn sv-btn-secondary sv-btn-sm"
                      >
                        {status.actionLabel}
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="sv-btn sv-btn-danger-ghost sv-btn-sm"
                      >
                        삭제
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
