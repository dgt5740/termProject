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

  const lastActionLabel = historyRef.current.peekLastDescription();

  return (
    <div style={{ maxWidth: '820px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: '0 0 6px', color: '#0f172a' }}>지출 내역 추가/수정</h2>
          <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>
            자주 쓰는 구독 서비스를 검색해 바로 추가하거나, 직접 지출 항목을 입력해 관리하세요.
          </p>
        </div>

        {/* Memento + Command 기반 실행 취소 버튼 */}
        <button
          type="button"
          onClick={handleUndo}
          disabled={!historyRef.current.canUndo() || isUndoing}
          style={{
            padding: '8px 14px',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            backgroundColor: historyRef.current.canUndo() ? '#ffffff' : '#f1f5f9',
            color: historyRef.current.canUndo() ? '#0f172a' : '#94a3b8',
            fontSize: '13px',
            fontWeight: 600,
            cursor: historyRef.current.canUndo() ? 'pointer' : 'not-allowed',
          }}
        >
          {isUndoing
            ? '되돌리는 중...'
            : lastActionLabel
              ? `↩ 실행 취소 (${lastActionLabel})`
              : '↩ 실행 취소'}
        </button>
      </div>

      {/* Chain of Responsibility 검증 오류 알림 */}
      {errorMessage && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px 16px',
            borderRadius: '8px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#dc2626',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontWeight: 700 }}
          >
            ✕
          </button>
        </div>
      )}

      {/* 섹션 1: 대표 구독 서비스 검색 및 원클릭 추가 */}
      <section style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', color: '#0f172a' }}>대표 서비스 빠른 추가</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#475569' }}>
            <label>추가 시 기본 결제일:</label>
            <select
              value={presetBillingDay}
              onChange={(e) => setPresetBillingDay(Number(e.target.value))}
              style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            >
              {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                <option key={day} value={day}>매월 {day}일</option>
              ))}
            </select>
          </div>
        </div>

        <input
          type="text"
          placeholder="서비스명 검색 (예: 유튜브, 넷플릭스, ChatGPT, 쿠팡...)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: '12px 14px',
            fontSize: '14px',
            border: '1px solid #cbd5e1',
            borderRadius: '8px',
            marginBottom: '16px',
          }}
        />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '10px', maxHeight: '240px', overflowY: 'auto' }}>
          {filteredPresets.map((preset) => (
            <div
              key={preset.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 12px',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                backgroundColor: '#f8fafc',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ServiceIcon iconKey={preset.iconKey} name={preset.name} size={32} />
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{preset.name}</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>{preset.defaultAmount.toLocaleString()}원</div>
                </div>
              </div>

              <button
                onClick={() => handleAddPreset(preset)}
                style={{
                  padding: '6px 10px',
                  backgroundColor: '#2563eb',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                + 추가
              </button>
            </div>
          ))}
        </div>

        {/* 직접 추가 토글 및 폼 */}
        <div style={{ marginTop: '16px', borderTop: '1px solid #f1f5f9', paddingTop: '14px' }}>
          <button
            type="button"
            onClick={() => setShowCustomForm(!showCustomForm)}
            style={{
              background: 'none',
              border: '1px dashed #94a3b8',
              color: '#334155',
              padding: '8px 14px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 600,
            }}
          >
            {showCustomForm ? '▲ 직접 입력 닫기' : '+ 목록에 없는 지출 직접(기타) 추가하기'}
          </button>

          {showCustomForm && (
            <form onSubmit={handleAddCustom} style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '12px', alignItems: 'center' }}>
              <input
                type="text"
                placeholder="지출 이름 (예: 월세, 실비보험)"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                required
                style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', flex: '1 1 160px' }}
              />
              <input
                type="number"
                placeholder="월 금액 (원)"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                required
                min={1}
                style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '130px' }}
              />
              <select
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value as ExpenseCategory)}
                style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <select
                value={customBillingDay}
                onChange={(e) => setCustomBillingDay(Number(e.target.value))}
                style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              >
                {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                  <option key={day} value={day}>매월 {day}일</option>
                ))}
              </select>
              <button
                type="submit"
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#0f172a',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                등록
              </button>
            </form>
          )}
        </div>
      </section>

      {/* 섹션 2: 내 고정지출 리스트 스택 */}
      <section style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
        <h3 style={{ margin: '0 0 16px', fontSize: '16px', color: '#0f172a' }}>
          내 고정지출 목록 ({expenses.length}건)
        </h3>

        {expenses.length === 0 ? (
          <p style={{ color: '#94a3b8', fontSize: '14px', textAlign: 'center', padding: '32px 0' }}>
            아직 등록된 고정지출이 없습니다. 위에서 서비스를 검색해 추가해 보세요!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {expenses.map((item) => {
              const status = resolveSubscriptionStatus(item.isActive);

              return (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '14px 16px',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    backgroundColor: status.isActive ? '#ffffff' : '#f8fafc',
                    opacity: status.isActive ? 1 : 0.65,
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <ServiceIcon iconKey={item.iconKey} name={item.name} size={36} />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '15px' }}>{item.name}</span>
                        <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '99px', backgroundColor: '#f1f5f9', color: '#475569' }}>
                          {item.category}
                        </span>
                        {!status.isActive && (
                          <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '99px', backgroundColor: '#fee2e2', color: '#dc2626', fontWeight: 600 }}>
                            {status.label}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '13px', color: '#64748b', marginTop: '2px' }}>
                        매월 {item.billingDay}일 결제
                      </div>
                    </div>
                  </div>

                  {/* 우측 금액 및 수정/해지/삭제 버튼 */}
                  {editingId === item.id ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <input
                        type="number"
                        value={editAmount}
                        onChange={(e) => setEditAmount(Number(e.target.value))}
                        style={{ width: '100px', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                      />
                      <select
                        value={editBillingDay}
                        onChange={(e) => setEditBillingDay(Number(e.target.value))}
                        style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                      >
                        {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                          <option key={d} value={d}>{d}일</option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleSaveEdit(item)}
                        style={{ padding: '6px 10px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}
                      >
                        저장
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        style={{ padding: '6px 10px', backgroundColor: '#e2e8f0', color: '#475569', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}
                      >
                        취소
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontWeight: 700, fontSize: '16px', color: '#0f172a', marginRight: '6px' }}>
                        {item.amount.toLocaleString()}원
                      </span>
                      {status.canEditDetails() && (
                        <button
                          onClick={() => {
                            setEditingId(item.id);
                            setEditAmount(item.amount);
                            setEditBillingDay(item.billingDay);
                          }}
                          style={{ padding: '5px 9px', border: '1px solid #cbd5e1', background: 'white', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}
                        >
                          수정
                        </button>
                      )}
                      <button
                        onClick={() => handleToggleActive(item)}
                        style={{ padding: '5px 9px', border: '1px solid #cbd5e1', background: 'white', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}
                      >
                        {status.actionLabel}
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        style={{ padding: '5px 9px', border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}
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