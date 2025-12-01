import React from 'react';
import { Check, Clock, AlertCircle } from 'lucide-react';

const StepProgress = ({ steps, currentStep, onStepClick }) => {
  const getStepIcon = (status) => {
    switch (status) {
      case 'completed':
        return <Check className="w-4 h-4" />;
      case 'current':
        return <Clock className="w-4 h-4" />;
      case 'pending':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getStepStyles = (status, isActive) => {
     if (isActive) {
      return 'bg-green-400 text-white border-blue-600 shadow-md';
    }
    
    switch (status) {
      case 'completed':
        return 'bg-green-500 text-white border-green-600 hover:shadow-md';
      case 'current':
        return 'bg-yellow-500 text-white border-yellow-600 hover:shadow-md';
      case 'pending':
        return 'bg-gray-300 text-gray-700 border-gray-400 hover:bg-gray-200 hover:shadow-md';
      default:
        return 'bg-gray-300 text-gray-700 border-gray-400 hover:bg-gray-200 hover:shadow-md';
    }
  };

  return (
    <div className="w-full bg-white rounded-lg p-6 shadow-md border border-gray-200">
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-2">
        {steps.map((step, index) => {
          const isActive = step.id === currentStep;
          const isClickable = step.status === 'completed' || step.status === 'current';
          
          return (
            <React.Fragment key={step.id}>
              <button
                onClick={() => isClickable && onStepClick(step.id)}
                disabled={!isClickable}
                className={`
                  flex items-center gap-3 p-4 rounded-lg border-2 transition-smooth
                  ${getStepStyles(step.status, isActive)}
                  ${isClickable ? 'cursor-pointer' : 'cursor-not-allowed opacity-75'}
                  flex-1 min-w-0
                `}
              >
                <div className="flex-shrink-0">
                  {getStepIcon(step.status)}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="font-medium text-sm lg:text-base truncate">
                    {step.title}
                  </p>
                  <p className="text-xs opacity-75 capitalize">
                    {step.status === 'completed' && 'Terminé'}
                    {step.status === 'current' && 'En cours'}
                    {step.status === 'pending' && 'En cours'}
                  </p>
                </div>
              </button>
              
              {index < steps.length - 1 && (
                <div className="hidden lg:flex items-center px-2">
                  <div className="w-8 h-0.5 bg-border"></div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default StepProgress;