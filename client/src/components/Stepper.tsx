import React from 'react';

interface StepperProps {
  currentStep: number;
  steps: string[];
}

const Stepper: React.FC<StepperProps> = ({ currentStep, steps }) => {
  return (
    <div className="stepper">
      {steps.map((label, index) => {
        const isCompleted = index < currentStep;
        const isActive = index === currentStep;
        const className = `step-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`;

        return (
          <React.Fragment key={index}>
            {index > 0 && <div className="step-connector" />}
            <div className={className}>
              <span className="step-number">
                {isCompleted ? '✓' : index + 1}
              </span>
              {label}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default Stepper;
