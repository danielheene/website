'use client'

import { useCallback, useState } from 'react'
import {
  CheckboxInput,
  ConfirmationModal,
  PopupList,
  toast,
  useDocumentInfo,
  useModal,
  useSelection,
} from '@payloadcms/ui'

import {
  enqueueCollectionTasksAction,
  enqueueDocumentTaskAction,
} from '@/lib/actions/enqueueDocumentTasks'
import {
  DOCUMENT_TASK_DEFINITIONS,
  type DocumentTask,
  isRegenerateTask,
} from '@/lib/documentTasks/definitions'
import { extractErrorMessage } from '@/lib/extractErrorMessage'

import { useGroupSelection } from './groupSelection'

import './DocumentTasksMenu.styles.css'

type DocumentTasksMenuProps = {
  collection: string
  tasks: DocumentTask[]
  /** `document`: the edit view's menu, for the open document; `collection`: the list view's. */
  scope: 'document' | 'collection'
}

// Payload's `SelectAllStatus.AllAvailable`, an enum `@payloadcms/ui` doesn't export
const SELECT_ALL_AVAILABLE = 'allAvailable'

const allSteps = (task: DocumentTask): string[] =>
  DOCUMENT_TASK_DEFINITIONS[task].steps.map(({ name }) => name)

const toggleIn = (list: string[], value: string): string[] =>
  list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value]

const notifyQueued = (label: string, jobIds: string[]) =>
  toast.success(`${label}: queued`, {
    description: `${jobIds.length === 1 ? `Job ${jobIds[0]}` : `${jobIds.length} jobs`}. Progress and result are in Payload Jobs.`,
  })

/**
 * The documents a list-view task runs on: the checked rows (of the list, or of its groups when
 * grouped), or every document when none are checked or "select all" spans every page (whose ids
 * the client doesn't have).
 */
const useTaskTarget = () => {
  const { selectedIDs, selectAll } = useSelection()
  const groupIDs = useGroupSelection()

  const ids =
    String(selectAll) === SELECT_ALL_AVAILABLE
      ? []
      : [...new Set([...(selectedIDs ?? []).map((id) => String(id)), ...groupIDs])]

  return {
    ids,
    scopeText:
      ids.length > 0
        ? `Runs on the ${ids.length} selected ${ids.length === 1 ? 'document' : 'documents'}, one job each.`
        : 'Runs on every document of this collection, one job each. Select rows in the list to run on fewer.',
    suffix: ids.length > 0 ? ` (${ids.length} selected)` : ' (all)',
  }
}

type StepPickerProps = {
  idPrefix: string
  task: DocumentTask
  selected: string[]
  onToggle: (step: string) => void
}

const StepPicker = ({ idPrefix, task, selected, onToggle }: StepPickerProps) => (
  <div className="document-tasks-menu__steps">
    {DOCUMENT_TASK_DEFINITIONS[task].steps.map(({ name, label }) => (
      <CheckboxInput
        key={name}
        id={`${idPrefix}-${name}`}
        checked={selected.includes(name)}
        label={label}
        onToggle={() => onToggle(name)}
      />
    ))}
  </div>
)

/** One task for the open document, confirming with its steps (the edit view's menu). */
const DocumentTaskItem = ({
  collection,
  task,
  id,
}: {
  collection: string
  task: DocumentTask
  id: string | number
}) => {
  const { openModal } = useModal()
  const { label, description, steps } = DOCUMENT_TASK_DEFINITIONS[task]
  const [selected, setSelected] = useState<string[]>(() => allSteps(task))
  const modalSlug = `document-task-document-${task}`

  const enqueue = useCallback(async () => {
    if (steps.length > 0 && selected.length === 0) {
      toast.error('Pick at least one step.')

      return
    }

    try {
      const { jobId } = await enqueueDocumentTaskAction({
        task,
        collection,
        id: String(id),
        steps: selected,
      })

      notifyQueued(label, [jobId])
    } catch (error) {
      toast.error(extractErrorMessage(error))
    }
  }, [collection, id, label, selected, steps.length, task])

  return (
    <>
      <PopupList.Button onClick={() => openModal(modalSlug)}>{`${label}…`}</PopupList.Button>
      <ConfirmationModal
        modalSlug={modalSlug}
        heading={`${label}?`}
        body={
          <div className="document-tasks-menu__body">
            <p>{description}</p>
            {steps.length > 0 && (
              <StepPicker
                idPrefix={modalSlug}
                task={task}
                selected={selected}
                onToggle={(step) => setSelected((current) => toggleIn(current, step))}
              />
            )}
          </div>
        }
        confirmLabel="Run"
        cancelLabel="Cancel"
        onConfirm={enqueue}
      />
    </>
  )
}

/**
 * Every content-generating task of the collection in one dialog: a checkbox per task, and its
 * steps once picked. Runs on the selected rows, or on every document.
 */
const RegenerateItem = ({ collection, tasks }: { collection: string; tasks: DocumentTask[] }) => {
  const { openModal } = useModal()
  const { ids, scopeText, suffix } = useTaskTarget()
  // nothing is picked up front: several tasks are billed (Claude, ElevenLabs)
  const [picked, setPicked] = useState<Partial<Record<DocumentTask, string[]>>>({})
  const modalSlug = `document-task-collection-regenerate`

  const toggleTask = (task: DocumentTask) =>
    setPicked((current) => {
      const { [task]: wasPicked, ...rest } = current

      return wasPicked ? rest : { ...current, [task]: allSteps(task) }
    })

  const toggleStep = (task: DocumentTask, step: string) =>
    setPicked((current) => ({ ...current, [task]: toggleIn(current[task] ?? [], step) }))

  const enqueue = useCallback(async () => {
    const chosen = tasks.filter((task) => picked[task])

    if (chosen.length === 0) {
      toast.error('Pick at least one task.')

      return
    }

    const withoutSteps = chosen.find(
      (task) => allSteps(task).length > 0 && (picked[task] ?? []).length === 0,
    )

    if (withoutSteps) {
      toast.error(`${DOCUMENT_TASK_DEFINITIONS[withoutSteps].label}: pick at least one step.`)

      return
    }

    try {
      const { jobIds } = await enqueueCollectionTasksAction({
        collection,
        tasks: chosen.map((task) => ({ task, steps: picked[task] ?? [] })),
        ids,
      })

      notifyQueued('Regenerate', jobIds)
    } catch (error) {
      toast.error(extractErrorMessage(error))
    }
  }, [collection, ids, picked, tasks])

  return (
    <>
      <PopupList.Button
        onClick={() => openModal(modalSlug)}
      >{`Regenerate${suffix}…`}</PopupList.Button>
      <ConfirmationModal
        modalSlug={modalSlug}
        heading="Regenerate"
        body={
          <div className="document-tasks-menu__body">
            <p>{scopeText}</p>
            <div className="document-tasks-menu__tasks">
              {tasks.map((task) => {
                const { label, description, steps } = DOCUMENT_TASK_DEFINITIONS[task]
                const selectedSteps = picked[task]

                return (
                  <div key={task} className="document-tasks-menu__task">
                    <CheckboxInput
                      id={`${modalSlug}-${task}`}
                      checked={Boolean(selectedSteps)}
                      label={label}
                      onToggle={() => toggleTask(task)}
                    />
                    <p className="document-tasks-menu__description">{description}</p>
                    {selectedSteps && steps.length > 0 && (
                      <StepPicker
                        idPrefix={`${modalSlug}-${task}`}
                        task={task}
                        selected={selectedSteps}
                        onToggle={(step) => toggleStep(task, step)}
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        }
        confirmLabel="Run"
        cancelLabel="Cancel"
        onConfirm={enqueue}
      />
    </>
  )
}

/** An upkeep task (references, cache) kept as its own list-menu entry; follows the selection too. */
const StandaloneItem = ({ collection, task }: { collection: string; task: DocumentTask }) => {
  const { openModal } = useModal()
  const { ids, scopeText, suffix } = useTaskTarget()
  const { label, description } = DOCUMENT_TASK_DEFINITIONS[task]
  const modalSlug = `document-task-collection-${task}`

  const enqueue = useCallback(async () => {
    try {
      const { jobIds } = await enqueueCollectionTasksAction({
        collection,
        tasks: [{ task, steps: [] }],
        ids,
      })

      notifyQueued(label, jobIds)
    } catch (error) {
      toast.error(extractErrorMessage(error))
    }
  }, [collection, ids, label, task])

  return (
    <>
      <PopupList.Button
        onClick={() => openModal(modalSlug)}
      >{`${label}${suffix}…`}</PopupList.Button>
      <ConfirmationModal
        modalSlug={modalSlug}
        heading={`${label}?`}
        body={
          <div className="document-tasks-menu__body">
            <p>{description}</p>
            <p>{scopeText}</p>
          </div>
        }
        confirmLabel="Run"
        cancelLabel="Cancel"
        onConfirm={enqueue}
      />
    </>
  )
}

const CollectionTasks = ({ collection, tasks }: Omit<DocumentTasksMenuProps, 'scope'>) => {
  const regenerateTasks = tasks.filter(isRegenerateTask)
  const standaloneTasks = tasks.filter((task) => !isRegenerateTask(task))

  return (
    <>
      {regenerateTasks.length > 0 && (
        <RegenerateItem collection={collection} tasks={regenerateTasks} />
      )}
      {standaloneTasks.map((task) => (
        <StandaloneItem key={task} collection={collection} task={task} />
      ))}
    </>
  )
}

const DocumentTasks = ({ collection, tasks }: Omit<DocumentTasksMenuProps, 'scope'>) => {
  const { id } = useDocumentInfo()

  // the edit view of a document that isn't saved yet has nothing to run on
  if (!id) return null

  return (
    <>
      {tasks.map((task) => (
        <DocumentTaskItem key={task} collection={collection} task={task} id={id} />
      ))}
    </>
  )
}

/**
 * The document tasks of a collection (`src/lib/documentTasks/`) as menu items. The edit view lists
 * each task for the open document; the list view combines the content tasks into one Regenerate
 * dialog and keeps the upkeep tasks apart, all running on the selected rows or on every document.
 * Mounted by `documentTasksPlugin`.
 */
export const DocumentTasksMenu = ({ collection, tasks, scope }: DocumentTasksMenuProps) =>
  scope === 'document' ? (
    <DocumentTasks collection={collection} tasks={tasks} />
  ) : (
    <CollectionTasks collection={collection} tasks={tasks} />
  )
