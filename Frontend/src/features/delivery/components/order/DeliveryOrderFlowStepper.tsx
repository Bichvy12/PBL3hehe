interface DeliveryOrderFlowStepperProps {
  stage: 2 | 3 | 4;
}

const steps = [
  '1. Delivery Address & Time',
  '2. Customize Order',
  '3. Review Order',
  '4. Payment',
] as const;

export function DeliveryOrderFlowStepper({ stage }: DeliveryOrderFlowStepperProps) {
  return (
    <div className="delivery-stepper" aria-label="Delivery order flow">
      <span className="delivery-stepper__intro">Easy as 1-2-3-4</span>
      {steps.map((label, index) => {
        const current = index + 1 === stage;
        const active = index + 1 <= stage;
        return (
          <span
            key={label}
            className={`delivery-stepper__step${active ? ' delivery-stepper__step--active' : ''}${current ? ' delivery-stepper__step--current' : ''}`}
          >
            {label}
          </span>
        );
      })}
    </div>
  );
}
