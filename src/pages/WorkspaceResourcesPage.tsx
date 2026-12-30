import { lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
const Archive = lazy(() => import('@/components/Workspace/PastPaperArchive'));
const Audiobooks = lazy(() => import('@/components/Workspace/Audiobooks'));
const Library = lazy(() => import('@/pages/SharedLibraryPage'));
const Repository = lazy(() => import('@/pages/ResourceRepositoryPage'));

export default function WorkspaceResourcesPage() {
  return <div className="max-w-5xl mx-auto space-y-8 py-4">
    <header><p className="text-xs text-muted-foreground mb-3">YOUR COLLECTION</p><h1 className="text-3xl font-semibold">Resources</h1></header>
    <Tabs defaultValue="files"><TabsList className="mb-6 max-w-full overflow-x-auto no-scrollbar justify-start"><TabsTrigger value="files">My files</TabsTrigger><TabsTrigger value="library">Shared library</TabsTrigger><TabsTrigger value="papers">Past papers</TabsTrigger><TabsTrigger value="audio">Audiobooks</TabsTrigger></TabsList>
      <Suspense fallback={<div className="py-10 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>}><TabsContent value="files"><Repository embedded /></TabsContent><TabsContent value="library"><Library /></TabsContent><TabsContent value="papers"><Archive /></TabsContent><TabsContent value="audio"><Audiobooks /></TabsContent></Suspense>
    </Tabs>
  </div>;
}