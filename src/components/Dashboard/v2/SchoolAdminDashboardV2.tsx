import ConnectedDashboard from '@/components/Academic/ConnectedDashboard';
export function SchoolAdminDashboardV2({userName}:{userName:string}) { return <ConnectedDashboard role="institution" userName={userName}/>; }
