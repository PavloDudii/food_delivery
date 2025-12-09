import React from 'react';
import { CheckCircle, XCircle, AlertCircle, Info } from 'lucide-react';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
}

const NotificationModal: React.FC<NotificationModalProps> = ({
  isOpen,
  onClose,
  title,
  message,
  type = 'info',
}) => {
  if (!isOpen) return null;

  const getConfig = () => {
    switch (type) {
      case 'success':
        return {
          icon: <CheckCircle className="w-6 h-6 text-green-600" />,
          iconBg: 'bg-green-100',
          titleColor: 'text-green-900',
          messageColor: 'text-green-700',
          buttonColor: 'bg-green-600 hover:bg-green-700',
        };
      case 'error':
        return {
          icon: <XCircle className="w-6 h-6 text-red-600" />,
          iconBg: 'bg-red-100',
          titleColor: 'text-red-900',
          messageColor: 'text-red-700',
          buttonColor: 'bg-red-600 hover:bg-red-700',
        };
      case 'warning':
        return {
          icon: <AlertCircle className="w-6 h-6 text-yellow-600" />,
          iconBg: 'bg-yellow-100',
          titleColor: 'text-yellow-900',
          messageColor: 'text-yellow-700',
          buttonColor: 'bg-yellow-600 hover:bg-yellow-700',
        };
      default:
        return {
          icon: <Info className="w-6 h-6 text-primary-600" />,
          iconBg: 'bg-primary-100',
          titleColor: 'text-primary-900',
          messageColor: 'text-primary-700',
          buttonColor: 'bg-primary-600 hover:bg-primary-700',
        };
    }
  };

  const config = getConfig();

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />

      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
          <div className="flex items-start gap-4 mb-6">
            <div className={`flex-shrink-0 w-12 h-12 rounded-full ${config.iconBg} flex items-center justify-center`}>
              {config.icon}
            </div>

            <div className="flex-1">
              <h3 className={`text-xl font-bold ${config.titleColor} mb-2`}>{title}</h3>
              <p className={`${config.messageColor}`}>{message}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`w-full ${config.buttonColor} text-white px-6 py-3 rounded-lg font-medium transition-colors`}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationModal;
