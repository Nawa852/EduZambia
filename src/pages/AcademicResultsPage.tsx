import { useSearchParams } from 'react-router-dom';
import { useProfile } from '@/hooks/useProfile';
import ResultsWorkspace from '@/components/Academic/ResultsWorkspace';
export default function AcademicResultsPage() {
 const {profile}=useProfile();const [params]=useSearchParams();
 return <div className="max-w-4xl mx-auto"><ResultsWorkspace mode={profile?.role==='teacher'?'teacher':profile?.role==='institution'?'school':'reader'} initialCertificates={params.get('view')==='certificates'}/></div>;
}
