import { PageHeader } from '../components/PageHeader'
import { EmptyState } from '../components/States'

export function WorkspacePlaceholder({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string
  title: string
  description: string
}) {
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} subtitle={description} />
      <section className="panel" aria-label={`${title} placeholder`}>
        <EmptyState
          title="Prototype sedang disiapkan"
          description="Halaman ini akan diisi pada tahap implementasi front-end berikutnya."
          icon="folder"
        />
      </section>
    </>
  )
}
