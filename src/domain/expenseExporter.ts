import type { ExpenseItem } from '../types';

export abstract class ExpenseExporter {
  public export(items: ExpenseItem[]): string {
    const activeItems = this.filterTargets(items);
    const sections: string[] = [];

    const header = this.formatHeader();
    if (header) {
      sections.push(header);
    }

    const rows = activeItems.map((item, idx) => this.formatRow(item, idx));
    sections.push(...rows);

    const footer = this.formatFooter(activeItems);
    if (footer) {
      sections.push(footer);
    }

    return sections.join('\n');
  }

  protected filterTargets(items: ExpenseItem[]): ExpenseItem[] {
    return items.filter((item) => item.isActive);
  }

  protected abstract formatHeader(): string;
  protected abstract formatRow(item: ExpenseItem, index: number): string;
  protected abstract formatFooter(items: ExpenseItem[]): string;
}

export class CsvExpenseExporter extends ExpenseExporter {
  protected formatHeader(): string {
    return '서비스명,카테고리,월 결제금액(원),결제일';
  }

  protected formatRow(item: ExpenseItem): string {
    const safeName = `"${item.name.replace(/"/g, '""')}"`;
    return `${safeName},${item.category},${item.amount},매월 ${item.billingDay}일`;
  }

  protected formatFooter(items: ExpenseItem[]): string {
    const total = items.reduce((sum, item) => sum + item.amount, 0);
    return `합계,,${total},총 ${items.length}건`;
  }
}

export class SummaryTextExporter extends ExpenseExporter {
  protected formatHeader(): string {
    return '[SubViews 월간 구독 지출 요약]';
  }

  protected formatRow(item: ExpenseItem, index: number): string {
    return `${index + 1}. ${item.name} (${item.category}) - ${item.amount.toLocaleString()}원 / 매월 ${item.billingDay}일`;
  }

  protected formatFooter(items: ExpenseItem[]): string {
    const total = items.reduce((sum, item) => sum + item.amount, 0);
    return `---------------------------------\n총 ${items.length}건 이용 중 | 월 고정비 합계: ${total.toLocaleString()}원`;
  }
}