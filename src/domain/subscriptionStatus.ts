export interface SubscriptionStatus {
  readonly label: string;
  readonly isActive: boolean;
  readonly actionLabel: string;
  calculateMonthlyCost(amount: number): number;
  canEditDetails(): boolean;
  toggle(): SubscriptionStatus;
}

export class ActiveSubscriptionStatus implements SubscriptionStatus {
  public readonly label = '이용 중';
  public readonly isActive = true;
  public readonly actionLabel = '해지하기';

  public calculateMonthlyCost(amount: number): number {
    return amount;
  }

  public canEditDetails(): boolean {
    return true;
  }

  public toggle(): SubscriptionStatus {
    return new CanceledSubscriptionStatus();
  }
}

export class CanceledSubscriptionStatus implements SubscriptionStatus {
  public readonly label = '해지됨';
  public readonly isActive = false;
  public readonly actionLabel = '재구독';

  public calculateMonthlyCost(_amount: number): number {
    return 0;
  }

  public canEditDetails(): boolean {
    return false;
  }

  public toggle(): SubscriptionStatus {
    return new ActiveSubscriptionStatus();
  }
}

export function resolveSubscriptionStatus(isActive: boolean): SubscriptionStatus {
  return isActive
    ? new ActiveSubscriptionStatus()
    : new CanceledSubscriptionStatus();
}