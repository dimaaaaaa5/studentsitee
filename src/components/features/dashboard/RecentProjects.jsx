import { FolderKanban } from 'lucide-react'
import { EmptyState, SkeletonCard } from '@/components/ui'
import { ProjectCard } from '@/components/features/projects/ProjectCard'
import { SectionCard } from '@/components/widgets/SectionCard'
import { useActivity } from '@/hooks/useActivity'
import { useAsync } from '@/hooks/useAsync'
import { getRecentProjects } from '@/services/contentService'
import { cn } from '@/utils/cn'

export function RecentProjects() {
  const { data, loading } = useAsync(() => getRecentProjects(3))
  const { isProjectMember } = useActivity()

  return (
    <SectionCard title="Нові проєкти" to="/projects">
      {loading ? (
        <div className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @3xl:grid-cols-3">
          {[0, 1].map((i) => (
            <SkeletonCard key={i} className="[&>div:first-child]:h-2" />
          ))}
        </div>
      ) : data.length === 0 ? (
        <EmptyState compact icon={FolderKanban} title="Проєктів поки немає" />
      ) : (
        <ul className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @3xl:grid-cols-3">
          {data.map((p, i) => (
            // In the 2-column range the 3rd card would sit alone, so it's hidden there ("Усі" shows everything).
            <li key={p.id} className={cn(i === 2 && '@xl:hidden @3xl:block')}>
              <ProjectCard project={p} isMember={isProjectMember(p.id)} />
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  )
}
