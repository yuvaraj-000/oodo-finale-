import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import { useAuth } from '../../store/authStore';

export default function AccessDeniedPage() {
  const { role } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-lg lg:ml-[260px]">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-full bg-error-container text-error flex items-center justify-center mx-auto mb-lg">
          <Icon name="block" className="text-4xl" />
        </div>
        <h1 className="font-headline-md text-headline-md text-on-surface mb-2">Access Denied</h1>
        <p className="text-body-md text-on-surface-variant mb-lg">
          Your account ({role}) does not have permission to access this module or perform this action.
        </p>
        <Link to="/dashboard" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-on-primary rounded-lg font-label-md text-label-md hover:brightness-95 transition-all">
          <Icon name="arrow_back" className="text-[18px]" />
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
