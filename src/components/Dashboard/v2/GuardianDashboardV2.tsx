import ConnectedDashboard from '@/components/Academic/ConnectedDashboard';
export function GuardianDashboardV2({userName}:{userName:string}) { return <ConnectedDashboard role="guardian" userName={userName}/>; }
