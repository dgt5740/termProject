import type { ExpenseItem } from '../types';

export interface ExpenseValidationInput {
  name: string;
  amount: number;
  billingDay: number;
  excludeId?: string;
}

export abstract class ExpenseValidator {
  private nextValidator: ExpenseValidator | null = null;

  public setNext(validator: ExpenseValidator): ExpenseValidator {
    this.nextValidator = validator;
    return validator;
  }

  public validate(
    input: ExpenseValidationInput,
    existingItems: ExpenseItem[]
  ): string | null {
    if (this.nextValidator) {
      return this.nextValidator.validate(input, existingItems);
    }
    return null;
  }
}

export class RequiredFieldValidator extends ExpenseValidator {
  public validate(
    input: ExpenseValidationInput,
    existingItems: ExpenseItem[]
  ): string | null {
    if (!input.name || input.name.trim().length === 0) {
      return '구독 서비스 이름을 입력해 주세요.';
    }
    return super.validate(input, existingItems);
  }
}

export class NumericRangeValidator extends ExpenseValidator {
  public validate(
    input: ExpenseValidationInput,
    existingItems: ExpenseItem[]
  ): string | null {
    if (Number.isNaN(input.amount) || input.amount <= 0) {
      return '결제 금액은 1원 이상이어야 합니다.';
    }
    if (
      !Number.isInteger(input.billingDay) ||
      input.billingDay < 1 ||
      input.billingDay > 31
    ) {
      return '결제일은 1일부터 31일 사이의 숫자로 입력해 주세요.';
    }
    return super.validate(input, existingItems);
  }
}

export class DuplicateSubscriptionValidator extends ExpenseValidator {
  public validate(
    input: ExpenseValidationInput,
    existingItems: ExpenseItem[]
  ): string | null {
    const normalizedTarget = input.name.trim().toLowerCase();
    const duplicated = existingItems.some(
      (item) =>
        item.isActive &&
        item.id !== input.excludeId &&
        item.name.trim().toLowerCase() === normalizedTarget
    );

    if (duplicated) {
      return `'${input.name.trim()}'은(는) 이미 이용 중인 구독 항목입니다.`;
    }
    return super.validate(input, existingItems);
  }
}

export function createExpenseValidationPipeline(): ExpenseValidator {
  const required = new RequiredFieldValidator();
  const range = new NumericRangeValidator();
  const duplicate = new DuplicateSubscriptionValidator();

  required.setNext(range).setNext(duplicate);
  return required;
}